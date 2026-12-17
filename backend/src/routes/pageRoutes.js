const express = require('express');
const router = express.Router();
const Page = require('../models/Page');
const AuditLog = require('../models/AuditLog');
const { protect } = require('../middleware/authMiddleware');

// Helper: Super Admin OR user with explicit permission granted by Admin
const canManagePages = (permission) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Not authorized' });
  if (req.user.role === 'SUPER_ADMIN') return next();

  if (Array.isArray(req.user.permissions) && (req.user.permissions.includes('*') || req.user.permissions.includes(permission))) {
    return next();
  }
  return res.status(403).json({ message: `Access denied. Requires Admin or '${permission}' permission.` });
};

// =====================================
// PUBLIC ROUTES (Visitors - Read Only)
// =====================================

// GET all published public pages (optional filter: ?group=SCHOOL_ECEC or ?dept=preschool)
router.get('/public', async (req, res) => {
  const filter = { isPublished: true, membersOnly: false };
  if (req.query.group) filter.sectionGroup = req.query.group.toUpperCase();
  if (req.query.dept) filter.departmentCode = req.query.dept.toLowerCase();

  const pages = await Page.find(filter).sort({ title: 1 });
  res.json(pages);
});

// GET a single public page by slug (e.g., /api/pages/public/pastors-welcome)
router.get('/public/:slug', async (req, res) => {
  const page = await Page.findOne({
    slug: req.params.slug.toLowerCase(),
    isPublished: true,
    membersOnly: false,
  });
  if (!page) return res.status(404).json({ message: 'Page not found' });
  res.json(page);
});

// =====================================
// PROTECTED ROUTES (Admin + Delegated)
// =====================================

router.use(protect);

// GET ALL pages (including drafts & members-only) - Admin or 'pages.view'
router.get('/', canManagePages('pages.view'), async (req, res) => {
  const filter = {};
  if (req.query.group) filter.sectionGroup = req.query.group.toUpperCase();
  if (req.query.dept) filter.departmentCode = req.query.dept.toLowerCase();

  const pages = await Page.find(filter).sort({ sectionGroup: 1, title: 1 });
  res.json(pages);
});

// CREATE a new page - Admin or 'pages.create'
router.post('/', canManagePages('pages.create'), async (req, res) => {
  try {
    const { title, slug, sectionGroup, departmentCode, content, mediaUrl, isPublished, membersOnly } = req.body;
    const normalizedSlug = (slug || title).toLowerCase().trim().replace(/\s+/g, '-');

    const exists = await Page.findOne({ slug: normalizedSlug });
    if (exists) return res.status(400).json({ message: `Page with slug '${normalizedSlug}' already exists` });

    const page = await Page.create({
      title,
      slug: normalizedSlug,
      sectionGroup: sectionGroup || 'OTHER',
      departmentCode: departmentCode || 'church',
      content,
      mediaUrl,
      isPublished: isPublished !== undefined ? isPublished : true,
      membersOnly: membersOnly || false,
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });

    await AuditLog.create({
      performedBy: req.user._id,
      action: 'CREATE_PAGE',
      targetResource: page.slug,
      details: `Created page: ${page.title}`,
    });

    res.status(201).json(page);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// UPDATE / EDIT any page by ID or slug - Admin or 'pages.edit'
router.put('/:id', canManagePages('pages.edit'), async (req, res) => {
  try {
    const page = await Page.findById(req.params.id);
    if (!page) return res.status(404).json({ message: 'Page not found' });

    const { title, slug, sectionGroup, departmentCode, content, mediaUrl, isPublished, membersOnly } = req.body;

    if (title !== undefined) page.title = title;
    if (slug !== undefined) page.slug = slug.toLowerCase().trim().replace(/\s+/g, '-');
    if (sectionGroup !== undefined) page.sectionGroup = sectionGroup;
    if (departmentCode !== undefined) page.departmentCode = departmentCode.toLowerCase();
    if (content !== undefined) page.content = content;
    if (mediaUrl !== undefined) page.mediaUrl = mediaUrl;
    if (isPublished !== undefined) page.isPublished = isPublished;
    if (membersOnly !== undefined) page.membersOnly = membersOnly;
    page.updatedBy = req.user._id;

    await page.save();

    await AuditLog.create({
      performedBy: req.user._id,
      action: 'UPDATE_PAGE',
      targetResource: page.slug,
      details: `Updated page: ${page.title}`,
    });

    res.json(page);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE any page by ID - Admin or 'pages.delete'
router.delete('/:id', canManagePages('pages.delete'), async (req, res) => {
  try {
    const page = await Page.findByIdAndDelete(req.params.id);
    if (!page) return res.status(404).json({ message: 'Page not found' });

    await AuditLog.create({
      performedBy: req.user._id,
      action: 'DELETE_PAGE',
      targetResource: page.slug,
      details: `Deleted page: ${page.title}`,
    });

    res.json({ message: `Page '${page.title}' deleted successfully` });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;