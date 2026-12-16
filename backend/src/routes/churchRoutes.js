const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const ContentPost = require('../models/ContentPost');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

// View all Church Events (including drafts)
router.get('/events', authorize('church.events.view', 'church'), async (req, res) => {
  const events = await Event.find({ departmentCode: 'church' }).sort({ eventDate: 1 });
  res.json(events);
});

// Add Church Event
router.post('/events', authorize('church.events.add', 'church'), async (req, res) => {
  const event = await Event.create({
    ...req.body,
    departmentCode: 'church',
    createdBy: req.user._id,
  });
  res.status(201).json(event);
});

// Edit or Publish Church Event
router.put('/events/:id', authorize('church.events.edit', 'church'), async (req, res) => {
  if (req.body.isPublished !== undefined && req.user.role !== 'SUPER_ADMIN') {
    if (!req.user.permissions.includes('church.events.publish')) {
      return res.status(403).json({ message: 'Missing permission: church.events.publish' });
    }
  }
  const event = await Event.findOneAndUpdate(
    { _id: req.params.id, departmentCode: 'church' },
    req.body,
    { new: true }
  );
  if (!event) return res.status(404).json({ message: 'Church event not found' });
  res.json(event);
});

// Delete Church Event
router.delete('/events/:id', authorize('church.events.delete', 'church'), async (req, res) => {
  const event = await Event.findOneAndDelete({ _id: req.params.id, departmentCode: 'church' });
  if (!event) return res.status(404).json({ message: 'Church event not found' });
  res.json({ message: 'Church event deleted' });
});

// Manage Sermons & Blogs
router.post('/posts', authorize('church.sermons.add', 'church'), async (req, res) => {
  const post = await ContentPost.create({
    ...req.body,
    departmentCode: 'church',
    createdBy: req.user._id,
  });
  res.status(201).json(post);
});

module.exports = router;