const fs = require('fs');
const { tokenize } = require('./engine/tokenizer');
const { fingerprint } = require('./engine/winnow');
const { compare } = require('./engine/compare');

const read = (f) => fs.readFileSync('./samples/' + f, 'utf8');
const cache = {};
const tokens = (f) => {
  if (!cache[f]) cache[f] = tokenize(read(f));
  return cache[f];
};

// label, file A, file B, expected result
const cases = [
  ['Renamed variables + comments',    'a.java', 'b.java', 'HIGH'],
  ['for changed to while',            'a.java', 'd.java', 'MEDIUM/HIGH'],
  ['Methods reordered',               'a.java', 'h.java', 'HIGH'],
  ['Renamed copy (prime)',            'c.java', 'e.java', 'HIGH'],
  ['Same task, written independently','a.java', 'g.java', 'LOW/MEDIUM'],
  ['Unrelated (sum vs prime)',        'a.java', 'c.java', 'LOW'],
  ['Unrelated (sum vs factorial)',    'a.java', 'f.java', 'LOW'],
  ['Unrelated (prime vs factorial)',  'c.java', 'f.java', 'LOW'],
];

// [k, w] settings to try
const settings = [[3, 3], [5, 4], [8, 4], [10, 4], [8, 8]];

const rows = cases.map(([label, x, y, expected]) => {
  const row = { Case: label, Expected: expected };
  settings.forEach(([k, w]) => {
    const A = fingerprint(tokens(x), k, w);
    const B = fingerprint(tokens(y), k, w);
    row[`k=${k},w=${w}`] = compare(A, B).similarity;
  });
  return row;
});

console.table(rows);

// save as CSV for the report
const header = Object.keys(rows[0]).join(',');
const body = rows.map((r) => Object.values(r).map((v) => `"${v}"`).join(',')).join('\n');
fs.writeFileSync('./experiment-results.csv', header + '\n' + body);
console.log('Saved experiment-results.csv (open it in Excel)');