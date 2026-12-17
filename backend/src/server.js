require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');

connectDB();

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/public', require('./routes/publicRoutes'));
app.use('/api/church', require('./routes/churchRoutes'));
app.use('/api/preschool', require('./routes/preschoolRoutes'));
app.use('/api/member', require('./routes/memberRoutes'));
app.use('/api/pages', require('./routes/pageRoutes'));

app.get('/', (req, res) => res.send('SJLC MERN API Running'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));