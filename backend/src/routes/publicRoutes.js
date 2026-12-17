const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const ContentPost = require('../models/ContentPost');
const Admission = require('../models/Admission');
const PrayerRequest = require('../models/PrayerRequest');
const SiteInfo = require('../models/SiteInfo');

router.get('/events', async (req, res) => {
  const filter = { isPublished: true };
  if (req.query.dept) filter.departmentCode = req.query.dept.toLowerCase();
  res.json(await Event.find(filter).sort({ eventDate: 1 }));
});

router.get('/posts', async (req, res) => {
  const filter = { isPublished: true, membersOnly: false };
  if (req.query.category) filter.category = req.query.category.toUpperCase();
  if (req.query.dept) filter.departmentCode = req.query.dept.toLowerCase();
  res.json(await ContentPost.find(filter).sort({ createdAt: -1 }));
});

router.get('/info', async (req, res) => {
  const filter = {};
  if (req.query.dept) filter.departmentCode = req.query.dept.toLowerCase();
  res.json(await SiteInfo.find(filter));
});

router.post('/preschool-inquiry', async (req, res) => {
  try {
    const inquiry = await Admission.create({ ...req.body, status: 'INQUIRY' });
    res.status(201).json({ message: 'Preschool inquiry submitted', id: inquiry._id });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/prayer-request', async (req, res) => {
  try {
    const prayer = await PrayerRequest.create(req.body);
    res.status(201).json({ message: 'Prayer request submitted', id: prayer._id });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;

const FormSubmission = require('../models/FormSubmission');

// GET /api/public/page/:sectionKey (Fetches any single page: Time & Location, Lutheran Beliefs, Tuition & Fees, etc.)
router.get('/page/:sectionKey', async (req, res) => {
  const page = await SiteInfo.findOne({ sectionKey: req.params.sectionKey.toLowerCase() });
  if (!page) return res.status(404).json({ message: 'Page content not found' });
  res.json(page);
});

// GET /api/public/search?q=baptism (Powers the top-nav Search feature across all published pages, posts & events)
router.get('/search', async (req, res) => {
  const q = req.query.q || '';
  if (!q.trim()) return res.json({ pages: [], posts: [], events: [] });
  const regex = new RegExp(q, 'i');

  const [pages, posts, events] = await Promise.all([
    SiteInfo.find({ $or: [{ title: regex }, { content: regex }] }),
    ContentPost.find({ isPublished: true, membersOnly: false, $or: [{ title: regex }, { body: regex }] }),
    Event.find({ isPublished: true, $or: [{ title: regex }, { description: regex }] }),
  ]);

  res.json({ pages, posts, events });
});

// POST /api/public/forms/:formType (Powers Request Baptism, Connect, ESL Volunteers, Now Hiring)
router.post('/forms/:formType', async (req, res) => {
  try {
    const submission = await FormSubmission.create({
      formType: req.params.formType.toUpperCase(),
      departmentCode: req.body.departmentCode || 'church',
      applicantName: req.body.applicantName,
      email: req.body.email,
      phone: req.body.phone,
      details: req.body.details || {},
    });
    res.status(201).json({ message: 'Form submitted successfully', id: submission._id });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});