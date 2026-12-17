const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const ContentPost = require('../models/ContentPost');
const Admission = require('../models/Admission');
const SiteInfo = require('../models/SiteInfo');
const PERMISSIONS = require('../config/permissions');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/events', authorize(PERMISSIONS.PRESCHOOL_EVENTS_VIEW, 'preschool'), async (req, res) => {
  res.json(await Event.find({ departmentCode: 'preschool' }).sort({ eventDate: 1 }));
});

router.post('/events', authorize(PERMISSIONS.PRESCHOOL_EVENTS_ADD, 'preschool'), async (req, res) => {
  const event = await Event.create({ ...req.body, departmentCode: 'preschool', createdBy: req.user._id });
  res.status(201).json(event);
});

router.put('/events/:id', authorize(PERMISSIONS.PRESCHOOL_EVENTS_EDIT, 'preschool'), async (req, res) => {
  if (req.body.isPublished !== undefined && req.user.role !== 'SUPER_ADMIN') {
    if (!req.user.permissions.includes(PERMISSIONS.PRESCHOOL_EVENTS_PUBLISH)) {
      return res.status(403).json({ message: 'Missing permission: preschool.events.publish' });
    }
  }
  const event = await Event.findOneAndUpdate({ _id: req.params.id, departmentCode: 'preschool' }, req.body, { new: true });
  if (!event) return res.status(404).json({ message: 'Preschool event not found' });
  res.json(event);
});

router.delete('/events/:id', authorize(PERMISSIONS.PRESCHOOL_EVENTS_DELETE, 'preschool'), async (req, res) => {
  const event = await Event.findOneAndDelete({ _id: req.params.id, departmentCode: 'preschool' });
  if (!event) return res.status(404).json({ message: 'Preschool event not found' });
  res.json({ message: 'Preschool event deleted' });
});

router.get('/posts', authorize(PERMISSIONS.PRESCHOOL_NEWSLETTERS_VIEW, 'preschool'), async (req, res) => {
  res.json(await ContentPost.find({ departmentCode: 'preschool' }).sort({ createdAt: -1 }));
});

router.post('/posts', authorize(PERMISSIONS.PRESCHOOL_NEWSLETTERS_ADD, 'preschool'), async (req, res) => {
  const post = await ContentPost.create({ ...req.body, departmentCode: 'preschool', createdBy: req.user._id });
  res.status(201).json(post);
});

router.get('/admissions', authorize(PERMISSIONS.PRESCHOOL_ADMISSIONS_VIEW, 'preschool'), async (req, res) => {
  res.json(await Admission.find().sort({ createdAt: -1 }));
});

router.put('/admissions/:id', authorize(PERMISSIONS.PRESCHOOL_ADMISSIONS_MANAGE, 'preschool'), async (req, res) => {
  res.json(await Admission.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});

router.put('/info/:sectionKey', authorize(PERMISSIONS.PRESCHOOL_INFO_EDIT, 'preschool'), async (req, res) => {
  const info = await SiteInfo.findOneAndUpdate(
    { sectionKey: req.params.sectionKey, departmentCode: 'preschool' },
    { ...req.body, departmentCode: 'preschool', updatedBy: req.user._id },
    { new: true, upsert: true }
  );
  res.json(info);
});

module.exports = router;