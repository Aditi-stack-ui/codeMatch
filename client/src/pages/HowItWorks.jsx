import useThresholds from '../hooks/useThresholds';

const makeSteps = ({ k, w, flagAt, reviewAt }) => [
  {
    title: 'Tokenize and normalize',
    text: 'Comments are removed. Variable names become ID, numbers become NUM, strings become STR. Renaming variables changes nothing.',
    code: 'total = total + nums[j];\n→ ID = ID + ID [ ID ] ;',
  },
  {
    title: `Build k-grams (k = ${k})`,
    text: `Slide a window of ${k} tokens across the file. Every window is one k-gram. Small k gives noise, large k misses edited copies.`,
    code: `k-gram 1: tokens 1..${k}\nk-gram 2: tokens 2..${k + 1}`,
  },
  {
    title: 'Hash each k-gram',
    text: 'Each k-gram becomes a number, so two files can be compared quickly without storing the text.',
    code: 'hash("for ( int ID = NUM ; ...") → 2819463',
  },
  {
    title: `Winnowing (w = ${w})`,
    text: `In every window of ${w} hashes, keep only the smallest one. These are the fingerprints. Far fewer to store, and the same code always picks the same ones.`,
    code: `any ${w} neighbouring hashes → keep the smallest`,
  },
  {
    title: 'Compare fingerprints',
    text: 'Similarity = shared fingerprints divided by all different fingerprints (Jaccard). Lines holding shared fingerprints are highlighted.',
    code: 'sim = common / (A + B − common) × 100',
  },
  {
    title: 'Rank and review',
    text: `${flagAt}% or more is very likely copied, ${reviewAt} to ${flagAt} needs a manual look, below ${reviewAt} is likely original.`,
    code: 'n files → n(n−1)/2 pairs',
  },
];

export default function HowItWorks() {
  const cfg = useThresholds();
  const steps = makeSteps(cfg);

  return (
    <div>
      <h2 className="page-title">How CodeMatch works</h2>
      <p className="lead">Compares the structure of the code, not the text, so cosmetic changes cannot hide copying.</p>

      <div className="pipeline">
        {steps.map((s, i) => (
          <div className="card p-card" key={s.title} style={{ animationDelay: `${i * 0.08}s` }}>
            <div className="p-num">{i + 1}</div>
            <h3>{s.title}</h3>
            <p className="muted">{s.text}</p>
            <div className="snippet">{s.code}</div>
          </div>
        ))}
      </div>

      <div className="facts">
        <div className="card fact">
          <div className="stat-num">{cfg.w + cfg.k - 1}</div>
          <div className="stat-label">Guarantee: any copied block of at least w + k − 1 tokens is always detected</div>
        </div>
        <div className="card fact">
          <div className="stat-num">k={cfg.k}, w={cfg.w}</div>
          <div className="stat-label">Chosen from our experiments: best gap between copies and unrelated code</div>
        </div>
      </div>
    </div>
  );
}