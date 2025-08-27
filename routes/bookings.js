const express = require('express');
const Stripe = require('stripe');
const Booking = require('../models/Booking');
const router = express.Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Create booking
router.post('/create', async (req, res) => {
  try {
    const {
      firstName, lastName, email, phone,
      address, unit, zip, bedrooms, bathrooms,
      date, time
    } = req.body;
    
    // Calculate price
    const basePrice = 69;
    const bedroomPrice = bedrooms === 0 ? -10 : bedrooms * 10;
    const bathroomPrice = bathrooms * 10;
    const totalPrice = basePrice + bedroomPrice + bathroomPrice;
    
    // Create booking
    const booking = new Booking({
      customer: { firstName, lastName, email, phone },
      property: { address, unit, zip, bedrooms, bathrooms },
      scheduling: { date, time },
      payment: { amount: totalPrice }
    });
    
    await booking.save();
    
    // Create Stripe session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'RentDoc Pro Service',
            description: `${bedrooms} bed / ${bathrooms} bath documentation`
          },
          unit_amount: totalPrice * 100
        },
        quantity: 1
      }],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/success.html`,
      cancel_url: `${process.env.FRONTEND_URL}/cancel.html`,
      metadata: {
        bookingId: booking._id.toString()
      }
    });
    
    booking.payment.stripeSessionId = session.id;
    await booking.save();
    
    res.json({ sessionUrl: session.url });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check availability
router.get('/availability', async (req, res) => {
  try {
    const { date } = req.query;
    const bookings = await Booking.find({
      'scheduling.date': date,
      status: { $ne: 'cancelled' }
    });
    
    const bookedTimes = bookings.map(b => b.scheduling.time);
    res.json({ bookedTimes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;