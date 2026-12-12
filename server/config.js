// Single place for all tunable settings (.env can override them)
module.exports = {
  K: Number(process.env.K) || 8,
  W: Number(process.env.W) || 4,
  FLAG_AT: Number(process.env.FLAG_AT) || 60,
  REVIEW_AT: Number(process.env.REVIEW_AT) || 20,
  PORT: Number(process.env.PORT) || 5000,
  ALLOWED_FILES: /\.(java|py|c|cpp|cc|h|hpp|js)$/i,
  MAX_FILE_MB: Number(process.env.MAX_FILE_MB) || 20,
};