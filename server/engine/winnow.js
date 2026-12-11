// server/engine/winnow.js
function hashStr(s) {                 // simple djb2 hash
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h;
}

function kgramHashes(tokens, k) {
  const out = [];
  for (let i = 0; i + k <= tokens.length; i++) {
    const gram = tokens.slice(i, i + k).map(t => t.value).join(' ');
    out.push({
  hash: hashStr(gram),
  line: tokens[i].line,
  endLine: tokens[i + k - 1].line,   // NEW
});
  }
  return out;
}

function winnow(hashes, w) {
  const fps = [];
  let last = -1;
  for (let i = 0; i + w <= hashes.length; i++) {
    let min = i;
    for (let j = i; j < i + w; j++) {
      if (hashes[j].hash <= hashes[min].hash) min = j;   // rightmost min
    }
    if (min !== last) {
      fps.push(hashes[min]);
      last = min;
    }
  }
  return fps;
}

function fingerprint(tokens, k = 8, w = 4) {
  return winnow(kgramHashes(tokens, k), w);
}
module.exports = { fingerprint };