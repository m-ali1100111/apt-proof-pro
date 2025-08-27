const express = require('express');
const Waitlist = require('../models/Waitlist');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { email } = req.body;
    
    const existing = await Waitlist.findOne({ email });
    if (existing) {
      return res.json({ message: 'Already on waitlist' });
    }
    
    const entry = new Waitlist({ email });
    await entry.save();
    
    res.json({ message: 'Added to waitlist' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;