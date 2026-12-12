const AdmZip = require('adm-zip');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Result = require('../models/Result');

const { tokenize, langFromName } = require('../engine/tokenizer');
const { fingerprint } = require('../engine/winnow');
const { compare } = require('../engine/compare');
const { templateLineSet, stripTemplate } = require('../engine/template');
const { ALLOWED_FILES: ALLOWED, FLAG_AT } = require('../config');

const wrap = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ message: 'Not found' });
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};

function filesFromZip(buffer) {
  const zip = new AdmZip(buffer);
  const items = [];
  zip.getEntries().forEach((e) => {
    if (e.isDirectory || e.entryName.includes('__MACOSX') || !ALLOWED.test(e.entryName)) return;
    const parts = e.entryName.split('/');
    const file = parts.pop();
    items.push({
      file,
      folder: parts.length ? parts[parts.length - 1] : '',
      base: file.replace(/\.[^.]+$/, ''),
      buffer: e.getData(),
    });
  });

  const count = {};
  items.forEach((i) => { count[i.base] = (count[i.base] || 0) + 1; });
  const used = new Set();
  return items.map((i) => {
    const name = count[i.base] > 1 && i.folder ? `${i.folder}_${i.base}` : i.base;
    let n = name;
    let k = 2;
    while (used.has(n)) n = `${name}_${k++}`;
    used.add(n);
    return { originalname: i.file, studentName: n, buffer: i.buffer };
  });
}

// Upload + analyze
exports.create = wrap(async (req, res) => {
  const uploaded = (req.files && req.files.files) || [];
  const zipFile = req.files && req.files.zip && req.files.zip[0];
  const templateFile = req.files && req.files.template && req.files.template[0];
  const files = [...uploaded, ...(zipFile ? filesFromZip(zipFile.buffer) : [])];

  if (files.length < 2) {
    return res.status(400).json({ message: 'Need at least 2 code files' });
  }

  let tplLines = null;
  if (templateFile) {
    tplLines = templateLineSet(
      tokenize(templateFile.buffer.toString('utf8'), langFromName(templateFile.originalname))
    );
  }

  const assignment = await Assignment.create({
    owner: req.userId,
    title: req.body.title || 'Untitled',
    templateName: templateFile ? templateFile.originalname : undefined,
  });

  const subs = [];
  for (const f of files) {
    const code = f.buffer.toString('utf8');
    let toks = tokenize(code, langFromName(f.originalname));
    if (tplLines) toks = stripTemplate(toks, tplLines);
    subs.push(
      await Submission.create({
        assignmentId: assignment._id,
        studentName: f.studentName || f.originalname.replace(/\.[^.]+$/, ''),
        fileName: f.originalname,
        code,
        fingerprints: fingerprint(toks),
      })
    );
  }

  const results = [];
  for (let i = 0; i < subs.length; i++) {
    for (let j = i + 1; j < subs.length; j++) {
      const r = compare(subs[i].fingerprints, subs[j].fingerprints);
      results.push({ assignmentId: assignment._id, a: subs[i]._id, b: subs[j]._id, ...r });
    }
  }
  await Result.insertMany(results);

  res.json({ assignmentId: assignment._id, files: subs.length, pairs: results.length });
});

// Dashboard list
exports.list = wrap(async (req, res) => {
  const list = await Assignment.find({ owner: req.userId }).sort({ createdAt: -1 }).lean();
  for (const a of list) {
    a.files = await Submission.countDocuments({ assignmentId: a._id });
    const top = await Result.findOne({ assignmentId: a._id }).sort({ similarity: -1 }).select('similarity');
    a.maxSimilarity = top ? top.similarity : 0;
    a.flagged = await Result.countDocuments({ assignmentId: a._id, similarity: { $gte: FLAG_AT } });
  }
  res.json(list);
});

// Flagged pairs across all my assignments
exports.flagged = wrap(async (req, res) => {
  const mine = await Assignment.find({ owner: req.userId }).select('_id');
  const list = await Result.find({
    assignmentId: { $in: mine.map((a) => a._id) },
    similarity: { $gte: FLAG_AT },
  })
    .sort({ similarity: -1 })
    .limit(100)
    .populate('a b', 'studentName')
    .populate('assignmentId', 'title');
  res.json(list);
});

exports.results = wrap(async (req, res) => {
  const results = await Result.find({ assignmentId: req.params.id })
    .sort({ similarity: -1 })
    .populate('a b', 'studentName fileName');
  res.json(results);
});

exports.matrix = wrap(async (req, res) => {
  const students = await Submission.find({ assignmentId: req.params.id }).select('studentName');
  const results = await Result.find({ assignmentId: req.params.id }).select('a b similarity');
  res.json({ students, results });
});

exports.pair = wrap(async (req, res) => {
  const r = await Result.findById(req.params.resultId).populate('a b', 'studentName code');
  if (!r) return res.status(404).json({ message: 'Not found' });
  const ok = await Assignment.exists({ _id: r.assignmentId, owner: req.userId });
  if (!ok) return res.status(404).json({ message: 'Not found' });
  res.json(r);
});

exports.setStatus = wrap(async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'confirmed', 'cleared'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  const r = await Result.findById(req.params.resultId);
  if (!r) return res.status(404).json({ message: 'Not found' });
  const ok = await Assignment.exists({ _id: r.assignmentId, owner: req.userId });
  if (!ok) return res.status(404).json({ message: 'Not found' });
  r.status = status;
  await r.save();
  res.json({ status });
});

exports.exportCsv = wrap(async (req, res) => {
  const results = await Result.find({ assignmentId: req.params.id })
    .sort({ similarity: -1 })
    .populate('a b', 'studentName');
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = ['Rank,Student A,Student B,Similarity %,Status'];
  results.forEach((r, i) => {
    rows.push([i + 1, esc(r.a.studentName), esc(r.b.studentName), r.similarity, r.status].join(','));
  });
  res.setHeader('Content-Type', 'text/csv');
  res.send(rows.join('\n'));
});

// Copy groups (union-find over flagged pairs)
exports.clusters = wrap(async (req, res) => {
  const subs = await Submission.find({ assignmentId: req.params.id }).select('studentName');
  const flagged = await Result.find({
    assignmentId: req.params.id,
    similarity: { $gte: FLAG_AT },
  }).select('a b similarity');

  const name = {};
  const root = {};
  subs.forEach((s) => {
    name[String(s._id)] = s.studentName;
    root[String(s._id)] = String(s._id);
  });

  const find = (x) => {
    while (root[x] !== x) {
      root[x] = root[root[x]];
      x = root[x];
    }
    return x;
  };
  flagged.forEach((r) => {
    const ra = find(String(r.a));
    const rb = find(String(r.b));
    if (ra !== rb) root[ra] = rb;
  });

  const groups = {};
  subs.forEach((s) => {
    const g = find(String(s._id));
    (groups[g] = groups[g] || { members: [], pairs: [] }).members.push({
      _id: String(s._id),
      studentName: s.studentName,
    });
  });
  flagged.forEach((r) => {
    groups[find(String(r.a))].pairs.push({
      resultId: String(r._id),
      a: String(r.a),
      b: String(r.b),
      aName: name[String(r.a)],
      bName: name[String(r.b)],
      similarity: r.similarity,
    });
  });

  const clusters = Object.values(groups)
    .filter((g) => g.members.length >= 2)
    .map((g) => {
      const sims = g.pairs.map((p) => p.similarity);
      return {
        members: g.members,
        pairs: g.pairs,
        avg: Number((sims.reduce((x, y) => x + y, 0) / sims.length).toFixed(1)),
        max: Math.max(...sims),
      };
    })
    .sort((x, y) => y.members.length - x.members.length || y.max - x.max);

  res.json({ threshold: FLAG_AT, clusters });
});

exports.remove = wrap(async (req, res) => {
  await Result.deleteMany({ assignmentId: req.params.id });
  await Submission.deleteMany({ assignmentId: req.params.id });
  await Assignment.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});