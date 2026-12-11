const fs = require('fs');
const { tokenize } = require('./engine/tokenizer');
const t = (f) => tokenize(fs.readFileSync('./samples/' + f, 'utf8')).map((x) => x.value);

const x = t('c.java'), y = t('e.java');
console.log('token counts:', x.length, y.length);
for (let i = 0; i < Math.max(x.length, y.length); i++) {
  if (x[i] !== y[i]) {
    console.log('first difference at token', i, '->', x[i], 'vs', y[i]);
    break;
  }
}