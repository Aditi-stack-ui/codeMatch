const Assignment = require('../models/Assignment');

module.exports = async (req, res, next) => {
  try {
    const ok = await Assignment.exists({ _id: req.params.id, owner: req.userId });
    if (!ok) return res.status(404).json({ message: 'Not found' });
    next();
  } catch (err) {
    res.status(404).json({ message: 'Not found' });
  }
};