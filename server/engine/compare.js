// server/engine/compare.js
function compare(fpA, fpB) {
  const setA = new Set(fpA.map((f) => f.hash));
  const setB = new Set(fpB.map((f) => f.hash));

  let common = 0;
  for (const h of setA) if (setB.has(h)) common++;

  const union = setA.size + setB.size - common;
  const similarity = union === 0 ? 0 : (common / union) * 100;

  // lines that matched (for highlighting)
  const linesA = new Set();
  const linesB = new Set();
  const linesOf = (f) => (f.lines && f.lines.length ? f.lines : [f.line]);

  fpA.forEach((f) => {
    if (setB.has(f.hash)) linesOf(f).forEach((l) => linesA.add(l));
  });
  fpB.forEach((f) => {
    if (setA.has(f.hash)) linesOf(f).forEach((l) => linesB.add(l));
  });

  return {
    similarity: Number(similarity.toFixed(2)),
    matchedLinesA: [...linesA].sort((a, b) => a - b),
    matchedLinesB: [...linesB].sort((a, b) => a - b),
  };
}

module.exports = { compare };