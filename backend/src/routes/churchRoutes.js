const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const ContentPost = require('../models/ContentPost');
const PrayerRequest = require('../models/PrayerRequest');
const SiteInfo = require('../models/SiteInfo');
const PERMISSIONS = require('../config/permissions');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/events', authorize(PERMISSIONS.CHURCH_EVENTS_VIEW, 'church'), async (req, res) => {
  res.json(await Event.find({ departmentCode: 'church' }).sort({ eventDate: 1 }));
});

router.post('/events', authorize(PERMISSIONS.CHURCH_EVENTS_ADD, 'church'), async (req, res) => {
  const event = await Event.create({ ...req.body, departmentCode: 'church', createdBy: req.user._id });
  res.status(201).json(event);
});

router.put('/events/:id', authorize(PERMISSIONS.CHURCH_EVENTS_EDIT, 'church'), async (req, res) => {
  if (req.body.isPublished !== undefined && req.user.role !== 'SUPER_ADMIN') {
    if (!req.user.permissions.includes(PERMISSIONS.CHURCH_EVENTS_PUBLISH)) {
      return res.status(403).json({ message: 'Missing permission: church.events.publish' });
    }
  }
  const event = await Event.findOneAndUpdate({ _id: req.params.id, departmentCode: 'church' }, req.body, { new: true });
  if (!event) return res.status(404).json({ message: 'Church event not found' });
  res.json(event);
});

router.delete('/events/:id', authorize(PERMISSIONS.CHURCH_EVENTS_DELETE, 'church'), async (req, res) => {
  const event = await Event.findOneAndDelete({ _id: req.params.id, departmentCode: 'church' });
  if (!event) return res.status(404).json({ message: 'Church event not found' });
  res.json({ message: 'Church event deleted' });
});

router.get('/posts', authorize(PERMISSIONS.CHURCH_SERMONS_VIEW, 'church'), async (req, res) => {
  res.json(await ContentPost.find({ departmentCode: 'church' }).sort({ createdAt: -1 }));
});

router.post('/posts', authorize(PERMISSIONS.CHURCH_SERMONS_ADD, 'church'), async (req, res) => {
  const post = await ContentPost.create({ ...req.body, departmentCode: 'church', createdBy: req.user._id });
  res.status(201).json(post);
});

router.get('/prayers', authorize(PERMISSIONS.CHURCH_PRAYERS_VIEW, 'church'), async (req, res) => {
  res.json(await PrayerRequest.find().sort({ createdAt: -1 }));
});

router.put('/prayers/:id', authorize(PERMISSIONS.CHURCH_PRAYERS_MANAGE, 'church'), async (req, res) => {
  res.json(await PrayerRequest.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});

router.put('/info/:sectionKey', authorize(PERMISSIONS.CHURCH_INFO_EDIT, 'church'), async (req, res) => {
  const info = await SiteInfo.findOneAndUpdate(
    { sectionKey: req.params.sectionKey, departmentCode: 'church' },
    { ...req.body, departmentCode: 'church', updatedBy: req.user._id },
    { new: true, upsert: true }
  );
  res.json(info);
});

module.exports = router;