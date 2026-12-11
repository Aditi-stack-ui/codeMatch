// server/engine/tokenizer.js
const KEYWORDS = new Set([
  'if','else','for','while','do','switch','case','break','continue','return',
  'class','public','private','static','void','int','float','double','char',
  'long','boolean','String','new','try','catch','import','def','function',
  'const','let','var','struct','include','using','namespace','true','false','null'
]);

function tokenize(code) {
  const tokens = [];
  const re = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\d+(?:\.\d+)?|[A-Za-z_]\w*|==|!=|<=|>=|&&|\|\||\+\+|--|[^\s\w]|\n/g;
  let line = 1, m;
  while ((m = re.exec(code)) !== null) {
    const t = m[0];
    if (t === '\n') { line++; continue; }
    if (t.startsWith('//') || t.startsWith('/*') || t.startsWith('#')) {
      line += (t.match(/\n/g) || []).length;   // comment: skip, keep line count
      continue;
    }
    let value;
    if (t[0] === '"' || t[0] === "'") value = 'STR';
    else if (/^\d/.test(t)) value = 'NUM';
    else if (/^[A-Za-z_]/.test(t)) value = KEYWORDS.has(t) ? t : 'ID';
    else value = t;
    tokens.push({ value, line });
  }
  return tokens;
}
module.exports = { tokenize };