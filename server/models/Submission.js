const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment' },
  studentName: String,
  fileName: String,
  code: String,
  fingerprints: [{ hash: Number, line: Number, endLine: Number, lines: [Number] }],
});

module.exports = mongoose.model('Submission', submissionSchema);