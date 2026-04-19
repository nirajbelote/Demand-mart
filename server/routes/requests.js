const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Request = require('../models/Request');

// Create Request
router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'buyer') return res.status(403).json({ msg: 'Only buyers can post requests' });
  const { title, description, budget, category } = req.body;
  try {
    const newRequest = new Request({
      buyer: req.user.id,
      title,
      description,
      budget,
      category
    });
    const request = await newRequest.save();
    res.json(request);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Get all requests (for sellers)
router.get('/', auth, async (req, res) => {
  try {
    const requests = await Request.find({ status: 'open' }).populate('buyer', 'name').sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Get my requests (for buyers)
router.get('/my', auth, async (req, res) => {
  try {
    const requests = await Request.find({ buyer: req.user.id }).sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;
