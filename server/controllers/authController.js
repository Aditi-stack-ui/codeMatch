const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const sign = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = (u) => ({ name: u.name, email: u.email, avatar: u.avatar || '' });

const wrap = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.register = wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ message: 'Fill all fields (password: minimum 6 characters)' });
  }
  const mail = email.toLowerCase().trim();
  if (await User.findOne({ email: mail })) {
    return res.status(400).json({ message: 'This email is already registered' });
  }
  const user = await User.create({
    name: name.trim(),
    email: mail,
    password: await bcrypt.hash(password, 10),
  });
  res.json({ token: sign(user), user: publicUser(user) });
});

exports.login = wrap(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(password || '', user.password))) {
    return res.status(400).json({ message: 'Wrong email or password' });
  }
  res.json({ token: sign(user), user: publicUser(user) });
});

exports.me = wrap(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ message: 'Login required' });
  res.json({ user: publicUser(user) });
});

exports.updateProfile = wrap(async (req, res) => {
  const { name, avatar } = req.body;
  const update = {};
  if (name && name.trim()) update.name = name.trim();
  if (typeof avatar === 'string') {
    if (avatar.length > 200000) return res.status(400).json({ message: 'Image is too large' });
    if (avatar && !avatar.startsWith('data:image/')) {
      return res.status(400).json({ message: 'Invalid image' });
    }
    update.avatar = avatar;
  }
  const user = await User.findByIdAndUpdate(req.userId, update, { new: true });
  res.json({ user: publicUser(user) });
});