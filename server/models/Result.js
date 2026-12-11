const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment' },
  a: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission' },
  b: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission' },
  similarity: Number,
  matchedLinesA: [Number],
  matchedLinesB: [Number],
});

module.exports = mongoose.model('Result', resultSchema);