require('dotenv').config();
const connectDB = require('./config/db');
const Department = require('./models/Department');
const User = require('./models/User');

const seedData = async () => {
  await connectDB();

  await Department.deleteMany();
  await User.deleteMany();

  const departments = await Department.insertMany([
    { name: 'Church Department', code: 'church', description: 'Worship, Ministries & Church Operations' },
    { name: 'Preschool Department', code: 'preschool', description: 'Early Childhood Education & Admissions' },
    { name: 'Administration', code: 'admin', description: 'Global System Administration' },
  ]);

  const adminDept = departments.find((d) => d.code === 'admin');

  await User.create({
    fullName: 'SJLC Super Admin',
    email: 'admin@sjlc.com',
    phone: '555-0100',
    password: 'AdminPassword123!',
    role: 'SUPER_ADMIN',
    department: adminDept._id,
    permissions: ['*'],
    assignedModules: ['*'],
    isActive: true,
  });

  console.log('Seed Complete: Initial Super Admin & Departments ready.');
  process.exit();
};

seedData();