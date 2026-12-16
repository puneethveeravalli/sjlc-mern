const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Admission = require('../models/Admission');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

// Preschool Events
router.get('/events', authorize('preschool.events.view', 'preschool'), async (req, res) => {
  const events = await Event.find({ departmentCode: 'preschool' }).sort({ eventDate: 1 });
  res.json(events);
});

router.post('/events', authorize('preschool.events.add', 'preschool'), async (req, res) => {
  const event = await Event.create({
    ...req.body,
    departmentCode: 'preschool',
    createdBy: req.user._id,
  });
  res.status(201).json(event);
});

router.delete('/events/:id', authorize('preschool.events.delete', 'preschool'), async (req, res) => {
  const event = await Event.findOneAndDelete({ _id: req.params.id, departmentCode: 'preschool' });
  if (!event) return res.status(404).json({ message: 'Preschool event not found' });
  res.json({ message: 'Preschool event deleted' });
});

// Sensitive Child & Parent Admissions/Waitlist (Requires preschool.admissions.view)
router.get('/admissions', authorize('preschool.admissions.view', 'preschool'), async (req, res) => {
  const records = await Admission.find().sort({ createdAt: -1 });
  res.json(records);
});

router.put('/admissions/:id', authorize('preschool.admissions.manage', 'preschool'), async (req, res) => {
  const updated = await Admission.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});

module.exports = router;