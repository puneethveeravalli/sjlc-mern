require('dotenv').config();
const connectDB = require('./config/db');
const Page = require('./models/Page');
const User = require('./models/User');

const pages = [
  // 1. HOME
  { title: 'Home', slug: 'home', sectionGroup: 'HOME', departmentCode: 'church', content: 'Welcome to St. John Lutheran Church & Preschool.' },

  // 2. PLAN YOUR VISIT
  { title: "Pastor's Welcome", slug: 'pastors-welcome', sectionGroup: 'PLAN_YOUR_VISIT', departmentCode: 'church', content: "Welcome message from our pastor." },
  { title: 'Time and Location', slug: 'time-and-location', sectionGroup: 'PLAN_YOUR_VISIT', departmentCode: 'church', content: 'Sunday Worship: 8:30 AM Traditional & 11:00 AM Contemporary.' },
  { title: 'What to Expect', slug: 'what-to-expect', sectionGroup: 'PLAN_YOUR_VISIT', departmentCode: 'church', content: 'Friendly welcome, scripture-based worship, and fellowship.' },
  { title: 'Our Team', slug: 'our-team', sectionGroup: 'PLAN_YOUR_VISIT', departmentCode: 'church', content: 'Meet our church staff and leadership.' },
  { title: 'Now Hiring', slug: 'now-hiring', sectionGroup: 'PLAN_YOUR_VISIT', departmentCode: 'church', content: 'Open positions at St. John Lutheran Church & Preschool.' },
  { title: 'Lead Teacher', slug: 'lead-teacher', sectionGroup: 'PLAN_YOUR_VISIT', departmentCode: 'preschool', content: 'Lead Teacher position details and application info.' },
  { title: 'Lutheran Beliefs', slug: 'lutheran-beliefs', sectionGroup: 'PLAN_YOUR_VISIT', departmentCode: 'church', content: 'Grace alone, Faith alone, Scripture alone.' },
  { title: 'Prayer Requests', slug: 'prayer-requests', sectionGroup: 'PLAN_YOUR_VISIT', departmentCode: 'church', content: 'Submit a prayer request to our prayer team.' },

  // 3. SERMONS / BLOGS
  { title: 'Sermons', slug: 'sermons', sectionGroup: 'SERMONS_BLOGS', departmentCode: 'church', content: 'Listen to or watch recent Sunday sermons.' },
  { title: 'Blogs', slug: 'blogs', sectionGroup: 'SERMONS_BLOGS', departmentCode: 'church', content: 'Devotionals, reflections, and church articles.' },

  // 4. CONNECTIONS
  { title: 'Church Events', slug: 'church-events', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Upcoming church events and gatherings.' },
  { title: 'Community Meal', slug: 'community-meal', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Join us for our monthly community meal.' },
  { title: 'Give', slug: 'give', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Support the mission and ministries of St. John.' },
  { title: 'Endowment Fund', slug: 'endowment-fund', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Building a lasting legacy of faith and service.' },
  { title: "Children's Ministry", slug: 'childrens-ministry', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Faith-building programs for kids and families.' },
  { title: "Music at St. John's", slug: 'music-at-st-johns', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Choir, handbells, and worship music opportunities.' },
  { title: 'Connect with Others', slug: 'connect-with-others', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Small groups, Bible studies, and fellowship.' },
  { title: 'Forms You Might Need', slug: 'forms-you-might-need', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Downloadable church and ministry forms.' },
  { title: 'Newsletters', slug: 'newsletters', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Monthly church newsletters.' },
  { title: 'Archived Midweek Updates', slug: 'archived-midweek-updates', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Past midweek email updates and announcements.' },
  { title: 'Join Scouts', slug: 'join-scouts', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Scouting programs hosted at St. John.' },
  { title: 'Join Summer Camps', slug: 'join-summer-camps', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Summer camp schedules and registration.' },
  { title: 'Request Baptism', slug: 'request-baptism', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Information and request form for Holy Baptism.' },
  { title: 'Worship Online', slug: 'worship-online', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Join our worship service online from anywhere.' },
  { title: 'Joining Jesus on His Mission', slug: 'joining-jesus-on-his-mission', sectionGroup: 'CONNECTIONS', departmentCode: 'church', content: 'Local and global outreach initiatives.' },

  // 5. ENGLISH CLASSES
  { title: 'English Class Information', slug: 'english-class-information', sectionGroup: 'ENGLISH_CLASSES', departmentCode: 'church', content: 'Free community English classes schedule and details.' },
  { title: 'Clases de Inglés', slug: 'clases-de-ingles', sectionGroup: 'ENGLISH_CLASSES', departmentCode: 'church', content: 'Información sobre clases de inglés gratuitas.' },
  { title: 'ESL Volunteers', slug: 'esl-volunteers', sectionGroup: 'ENGLISH_CLASSES', departmentCode: 'church', content: 'Volunteer to help teach or assist in ESL classes.' },

  // 6. SCHOOL (ECEC)
  { title: 'Curriculum', slug: 'curriculum', sectionGroup: 'SCHOOL_ECEC', departmentCode: 'preschool', content: 'Our Christ-centered early childhood curriculum.' },
  { title: 'ECEC Newsletters', slug: 'ecec-newsletters', sectionGroup: 'SCHOOL_ECEC', departmentCode: 'preschool', content: 'Monthly preschool newsletters for families.' },
  { title: 'ECEC Staff', slug: 'ecec-staff', sectionGroup: 'SCHOOL_ECEC', departmentCode: 'preschool', content: 'Meet our dedicated preschool teachers and staff.' },
  { title: 'Mission Statement', slug: 'mission-statement', sectionGroup: 'SCHOOL_ECEC', departmentCode: 'preschool', content: 'Nurturing young hearts and minds in Christ.' },
  { title: 'Parent Corner', slug: 'parent-corner', sectionGroup: 'SCHOOL_ECEC', departmentCode: 'preschool', content: 'Handbooks, calendars, and resources for parents.' },
  { title: 'Registration Information', slug: 'registration-information', sectionGroup: 'SCHOOL_ECEC', departmentCode: 'preschool', content: 'How to enroll your child in our preschool.' },
  { title: 'Tuition and Fees', slug: 'tuition-and-fees', sectionGroup: 'SCHOOL_ECEC', departmentCode: 'preschool', content: 'Current tuition rates and fee schedule.' },

  // 7. OTHER LINKS
  { title: 'Amharic Worship', slug: 'amharic-worship', sectionGroup: 'OTHER', departmentCode: 'church', content: 'Amharic worship service times and community info.' },
  { title: 'Live Streaming', slug: 'live-streaming', sectionGroup: 'OTHER', departmentCode: 'church', content: 'Watch Sunday worship live.' },
];

const seedPages = async () => {
  await connectDB();
  const admin = await User.findOne({ role: 'SUPER_ADMIN' });

  for (const p of pages) {
    await Page.findOneAndUpdate(
      { slug: p.slug },
      { ...p, isPublished: true, membersOnly: false, createdBy: admin?._id, updatedBy: admin?._id },
      { upsert: true, new: true }
    );
  }

  console.log(`Seeded ${pages.length} dynamic pages successfully!`);
  process.exit();
};

seedPages();