const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const ContentPost = require('../models/ContentPost');
const Admission = require('../models/Admission');

// GET /api/public/events?dept=church (or preschool, or omitted for all)
router.get('/events', async (req, res) => {
  const filter = { isPublished: true };
  if (req.query.dept) filter.departmentCode = req.query.dept.toLowerCase();
  const events = await Event.find(filter).sort({ eventDate: 1 });
  res.json(events);
});

// GET /api/public/posts?category=SERMON
router.get('/posts', async (req, res) => {
  const filter = { isPublished: true, membersOnly: false };
  if (req.query.category) filter.category = req.query.category.toUpperCase();
  if (req.query.dept) filter.departmentCode = req.query.dept.toLowerCase();
  const posts = await ContentPost.find(filter).sort({ createdAt: -1 });
  res.json(posts);
});

// POST /api/public/preschool-inquiry (Public Preschool Admissions/Waitlist Form)
router.post('/preschool-inquiry', async (req, res) => {
  try {
    const inquiry = await Admission.create({ ...req.body, status: 'INQUIRY' });
    res.status(201).json({ message: 'Application submitted successfully', id: inquiry._id });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;