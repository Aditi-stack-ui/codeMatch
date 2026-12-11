const mongoose = require('mongoose');



const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  templateName: String,
  createdAt: { type: Date, default: Date.now },
});
module.exports = mongoose.model('Assignment', assignmentSchema);