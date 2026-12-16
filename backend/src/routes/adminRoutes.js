const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Department = require('../models/Department');
const { protect, superAdminOnly } = require('../middleware/authMiddleware');

// All routes below require Super Admin
router.use(protect, superAdminOnly);

// --- DEPARTMENTS ---
router.get('/departments', async (req, res) => {
  const departments = await Department.find().sort({ name: 1 });
  res.json(departments);
});

router.post('/departments', async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    res.status(201).json(dept);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// --- USERS & PERMISSIONS ---
router.get('/users', async (req, res) => {
  const users = await User.find().populate('department').sort({ createdAt: -1 });
  res.json(users);
});

router.post('/users', async (req, res) => {
  try {
    const { fullName, email, phone, password, role, department, permissions, assignedModules, isActive } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({
      fullName,
      email,
      phone,
      password,
      role,
      department: department || null,
      permissions: role === 'SUPER_ADMIN' ? ['*'] : permissions || [],
      assignedModules: role === 'SUPER_ADMIN' ? ['*'] : assignedModules || [],
      isActive: isActive !== undefined ? isActive : true,
    });

    const populated = await user.populate('department');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { fullName, email, phone, role, department, permissions, assignedModules, isActive, newPassword } = req.body;

    if (fullName) user.fullName = fullName;
    if (email) user.email = email;
    if (phone !== undefined) user.phone = phone;
    if (role) user.role = role;
    if (department !== undefined) user.department = department || null;
    if (permissions) user.permissions = role === 'SUPER_ADMIN' ? ['*'] : permissions;
    if (assignedModules) user.assignedModules = role === 'SUPER_ADMIN' ? ['*'] : assignedModules;
    if (isActive !== undefined) user.isActive = isActive;
    if (newPassword) user.password = newPassword;

    await user.save();
    const updated = await user.populate('department');
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;