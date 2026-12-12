const fs = require('fs');
const { tokenize, langFromName } = require('./engine/tokenizer');
const { fingerprint } = require('./engine/winnow');
const { compare } = require('./engine/compare');

const fp = (f) =>
  fingerprint(tokenize(fs.readFileSync('./samples/' + f, 'utf8'), langFromName(f)));

const pairs = [
  ['Python renamed copy', 'p1.py', 'p2.py'],
  ['Python unrelated', 'p1.py', 'p3.py'],
  ['C++ renamed copy', 'q1.cpp', 'q2.cpp'],
  ['C++ unrelated', 'q1.cpp', 'q3.cpp'],
];
console.table(pairs.map(([Case, x, y]) => ({ Case, 'Similarity %': compare(fp(x), fp(y)).similarity })));

const t = tokenize('x = a // b + 1  # comment', 'python').map((k) => k.value).join(' ');
console.log('Python tokens:', t);