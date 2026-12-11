const router = require('express').Router();
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
const { templateLineSet, stripTemplate } = require('../engine/template');

const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Result = require('../models/Result');

const { tokenize } = require('../engine/tokenizer');

const { compare } = require('../engine/compare');

router.post(
  '/',
  upload.fields([{ name: 'files' }, { name: 'template', maxCount: 1 }]),
  async (req, res) => {
    try {
      const files = (req.files && req.files.files) || [];
      const templateFile = req.files && req.files.template && req.files.template[0];

      if (files.length < 2) {
        return res.status(400).json({ message: 'Upload at least 2 files' });
      }

      // hashes to ignore (from the teacher's skeleton code)
      let tplLines = null;
if (templateFile) {
  tplLines = templateLineSet(tokenize(templateFile.buffer.toString('utf8')));
}

      const assignment = await Assignment.create({
        title: req.body.title || 'Untitled',
        templateName: templateFile ? templateFile.originalname : undefined,
      });

      const subs = [];
      for (const f of files) {
        const code = f.buffer.toString('utf8');
        let toks = tokenize(code);
if (tplLines) toks = stripTemplate(toks, tplLines);
const fps = fingerprint(toks);
        subs.push(
          await Submission.create({
            assignmentId: assignment._id,
            studentName: f.originalname.replace(/\.[^.]+$/, ''),
            fileName: f.originalname,
            code,
            fingerprints: fps,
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
    } catch (err) {
      console.log(err);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// 2. List all assignments (for dashboard)
router.get('/', async (req, res) => {
  const list = await Assignment.find().sort({ createdAt: -1 }).lean();
  for (const a of list) {
    a.files = await Submission.countDocuments({ assignmentId: a._id });
    const top = await Result.findOne({ assignmentId: a._id })
      .sort({ similarity: -1 })
      .select('similarity');
    a.maxSimilarity = top ? top.similarity : 0;
  }
  res.json(list);
});

// 3. Ranked list of suspicious pairs
router.get('/:id/results', async (req, res) => {
  const results = await Result.find({ assignmentId: req.params.id })
    .sort({ similarity: -1 })
    .populate('a b', 'studentName fileName');
  res.json(results);
});

// 4. Matrix data (students + all pair scores)
router.get('/:id/matrix', async (req, res) => {
  const students = await Submission.find({ assignmentId: req.params.id }).select('studentName');
  const results = await Result.find({ assignmentId: req.params.id }).select('a b similarity');
  res.json({ students, results });
});

// 5. One pair for side-by-side view
router.get('/pair/:resultId', async (req, res) => {
  const r = await Result.findById(req.params.resultId).populate('a b', 'studentName code');
  res.json(r);
});

router.delete('/:id', async (req, res) => {
  await Result.deleteMany({ assignmentId: req.params.id });
  await Submission.deleteMany({ assignmentId: req.params.id });
  await Assignment.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;