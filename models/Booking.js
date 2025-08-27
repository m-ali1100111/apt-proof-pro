const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customer: {
    firstName: String,
    lastName: String,
    email: String,
    phone: String
  },
  property: {
    address: String,
    unit: String,
    zip: String,
    bedrooms: Number,
    bathrooms: Number
  },
  scheduling: {
    date: Date,
    time: String
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed'],
    default: 'pending'
  },
  payment: {
    stripeSessionId: String,
    amount: Number,
    paid: { type: Boolean, default: false }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Booking', bookingSchema);