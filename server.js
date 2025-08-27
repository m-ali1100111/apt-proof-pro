const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB error:', err));

app.get('/', (req, res) => {
  res.json({ message: 'Pro Service API running!' });
});

const bookingRoutes = require('./routes/bookings');
const waitlistRoutes = require('./routes/waitlist');

app.use('/api/bookings', bookingRoutes);
app.use('/api/waitlist', waitlistRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server on port ${PORT}`);
});