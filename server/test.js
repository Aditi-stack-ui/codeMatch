const fs = require('fs');
const { tokenize } = require('./engine/tokenizer');
const { fingerprint } = require('./engine/winnow');
const { compare } = require('./engine/compare');

const read = (f) => fs.readFileSync('./samples/' + f, 'utf8');

const A = fingerprint(tokenize(read('a.java')));
const B = fingerprint(tokenize(read('b.java')));
const C = fingerprint(tokenize(read('c.java')));

console.log('A vs B (copy):', compare(A, B).similarity);
console.log('A vs C (different):', compare(A, C).similarity);