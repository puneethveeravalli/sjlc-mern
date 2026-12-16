const express = require('express');
const router = express.Router();
const User = require('../models/User');
const ContentPost = require('../models/ContentPost');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

// GET /api/member/profile (Strictly uses req.user._id from JWT)
router.get('/profile', (req, res) => {
  res.json({
    id: req.user._id,
    fullName: req.user.fullName,
    email: req.user.email,
    phone: req.user.phone,
    role: req.user.role,
  });
});

// PUT /api/member/profile (Member can only update their own name/phone)
router.put('/profile', async (req, res) => {
  const { fullName, phone } = req.body;
  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { fullName, phone },
    { new: true }
  );
  res.json(updated);
});

// GET /api/member/announcements (Published member announcements)
router.get('/announcements', async (req, res) => {
  const items = await ContentPost.find({ isPublished: true, membersOnly: true }).sort({ createdAt: -1 });
  res.json(items);
});

module.exports = router;