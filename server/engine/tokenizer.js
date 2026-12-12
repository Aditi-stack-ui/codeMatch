// ---- keyword sets (everything else becomes ID) ----
const BASE = new Set([
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'return',
  'class', 'public', 'private', 'static', 'void', 'int', 'float', 'double', 'char',
  'long', 'boolean', 'String', 'new', 'try', 'catch', 'import', 'def', 'function',
  'const', 'let', 'var', 'struct', 'include', 'using', 'namespace', 'true', 'false', 'null',
]);

const C_EXTRA = [
  'unsigned', 'signed', 'short', 'auto', 'extern', 'register', 'typedef', 'enum', 'union',
  'template', 'typename', 'virtual', 'override', 'goto', 'sizeof', 'delete', 'this',
  'nullptr', 'printf', 'scanf', 'malloc', 'free', 'cout', 'cin', 'endl', 'bool', 'size_t',
];

const JS_EXTRA = [
  'async', 'await', 'typeof', 'instanceof', 'of', 'in', 'this', 'default', 'throw',
  'finally', 'extends', 'super', 'export', 'from', 'yield', 'delete', 'undefined', 'console',
];

const PY = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class',
  'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global',
  'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return',
  'try', 'while', 'with', 'yield',
  // common built-ins keep their name
  'print', 'len', 'range', 'input', 'int', 'str', 'float', 'list', 'dict', 'set', 'tuple',
  'sum', 'min', 'max', 'abs', 'sorted', 'enumerate', 'zip', 'map', 'open',
]);

const SETS = {
  java: BASE,
  c: new Set([...BASE, ...C_EXTRA]),
  cpp: new Set([...BASE, ...C_EXTRA]),
  js: new Set([...BASE, ...JS_EXTRA]),
  python: PY,
};

function langFromName(name = '') {
  const ext = String(name).toLowerCase().split('.').pop();
  if (ext === 'py') return 'python';
  if (ext === 'c') return 'c';
  if (['cpp', 'cc', 'cxx', 'h', 'hpp'].includes(ext)) return 'cpp';
  if (['js', 'jsx', 'ts'].includes(ext)) return 'js';
  return 'java';
}

// ---- C-like languages: Java, C, C++, JS ----
const C_RE = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\d+(?:\.\d+)?|[A-Za-z_]\w*|==|!=|<=|>=|&&|\|\||\+\+|--|[^\s\w]|\n/g;

function tokenizeCLike(code, keywords) {
  const tokens = [];
  const re = new RegExp(C_RE.source, 'g');
  let line = 1;
  let m;
  while ((m = re.exec(code)) !== null) {
    const t = m[0];
    if (t === '\n') { line++; continue; }
    const isComment = t.startsWith('//') || t.startsWith('/*') || t[0] === '#';
    if (!isComment) {
      let value;
      if (t[0] === '"' || t[0] === "'" || t[0] === '`') value = 'STR';
      else if (/^\d/.test(t)) value = 'NUM';
      else if (/^[A-Za-z_]/.test(t)) value = keywords.has(t) ? t : 'ID';
      else value = t;
      tokens.push({ value, line });
    }
    line += (t.match(/\n/g) || []).length;
  }
  return tokens;
}

// ---- Python: '#' comments, '//' is an operator, indentation = structure ----
const PY_RE = /"""[\s\S]*?"""|'''[\s\S]*?'''|#[^\n]*|(?:[fFrRbBuU]{1,2})?(?:"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\d+(?:\.\d+)?|[A-Za-z_]\w*|\/\/|\*\*|==|!=|<=|>=|->|:=|[^\s\w]|\n/g;

function tokenizePython(code) {
  const tokens = [];
  const re = new RegExp(PY_RE.source, 'g');
  const stack = [0];
  let line = 1;
  let depth = 0;
  let atStart = true;
  let m;

  while ((m = re.exec(code)) !== null) {
    const t = m[0];
    if (t === '\n') {
      line++;
      if (depth === 0) atStart = true;
      continue;
    }
    const isComment = t[0] === '#' || t.startsWith('"""') || t.startsWith("'''");
    if (!isComment) {
      // first real token on a line: compare indentation
      if (atStart && depth === 0) {
        const lineStart = code.lastIndexOf('\n', m.index - 1) + 1;
        const indent = code.slice(lineStart, m.index).replace(/\t/g, '    ').length;
        if (indent > stack[stack.length - 1]) {
          stack.push(indent);
          tokens.push({ value: 'INDENT', line });
        }
        while (indent < stack[stack.length - 1]) {
          stack.pop();
          tokens.push({ value: 'DEDENT', line });
        }
        atStart = false;
      }

      let value;
      if (/^[fFrRbBuU]{0,2}["']/.test(t)) value = 'STR';
      else if (/^\d/.test(t)) value = 'NUM';
      else if (/^[A-Za-z_]/.test(t)) value = PY.has(t) ? t : 'ID';
      else value = t;
      tokens.push({ value, line });

      if (t.length === 1 && '([{'.includes(t)) depth++;
      else if (t.length === 1 && ')]}'.includes(t)) depth = Math.max(0, depth - 1);
    }
    line += (t.match(/\n/g) || []).length;
  }

  while (stack.length > 1) {
    stack.pop();
    tokens.push({ value: 'DEDENT', line });
  }
  return tokens;
}

function tokenize(code, lang = 'java') {
  if (lang === 'python') return tokenizePython(code);
  return tokenizeCLike(code, SETS[lang] || SETS.java);
}

module.exports = { tokenize, langFromName };