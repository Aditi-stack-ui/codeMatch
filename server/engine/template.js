function groupByLine(tokens) {
  const m = new Map();
  tokens.forEach((t) => {
    if (!m.has(t.line)) m.set(t.line, []);
    m.get(t.line).push(t.value);
  });
  return m;
}

// normalized lines of the template (ignore tiny lines like "}" or "{")
function templateLineSet(templateTokens, minTokens = 3) {
  const set = new Set();
  groupByLine(templateTokens).forEach((vals) => {
    if (vals.length >= minTokens) set.add(vals.join(' '));
  });
  return set;
}

// remove student tokens that sit on a line found in the template
function stripTemplate(tokens, lineSet, minTokens = 3) {
  const lines = groupByLine(tokens);
  return tokens.filter((t) => {
    const vals = lines.get(t.line);
    return !(vals.length >= minTokens && lineSet.has(vals.join(' ')));
  });
}

module.exports = { templateLineSet, stripTemplate };