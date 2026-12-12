const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment' },
  a: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission' },
  b: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission' },
  similarity: Number,
  matchedLinesA: [Number],
  matchedLinesB: [Number],
  status: { type: String, enum: ['pending', 'confirmed', 'cleared'], default: 'pending' },
});

module.exports = mongoose.model('Result', resultSchema);