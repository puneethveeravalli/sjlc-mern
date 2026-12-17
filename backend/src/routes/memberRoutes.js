const express = require('express');
const router = express.Router();
const User = require('../models/User');
const ContentPost = require('../models/ContentPost');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/profile', (req, res) => {
  res.json({
    id: req.user._id,
    fullName: req.user.fullName,
    email: req.user.email,
    phone: req.user.phone,
    role: req.user.role,
  });
});

router.put('/profile', async (req, res) => {
  const { fullName, phone } = req.body;
  const updated = await User.findByIdAndUpdate(req.user._id, { fullName, phone }, { new: true });
  res.json(updated);
});

router.get('/announcements', async (req, res) => {
  res.json(await ContentPost.find({ isPublished: true, membersOnly: true }).sort({ createdAt: -1 }));
});

module.exports = router;