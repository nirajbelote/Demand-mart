const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Offer = require('../models/Offer');
const Request = require('../models/Request');

// Submit Offer
router.post('/:requestId', auth, async (req, res) => {
  if (req.user.role !== 'seller') return res.status(403).json({ msg: 'Only sellers can submit offers' });
  const { price, message } = req.body;
  try {
    const newOffer = new Offer({
      request: req.params.requestId,
      seller: req.user.id,
      price,
      message
    });
    const offer = await newOffer.save();
    
    // Increment request offers count
    await Request.findByIdAndUpdate(req.params.requestId, { $inc: { offersCount: 1 } });
    
    res.json(offer);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Get offers for a request (buyer side)
router.get('/request/:requestId', auth, async (req, res) => {
  try {
    const offers = await Offer.find({ request: req.params.requestId }).populate('seller', 'name').sort({ price: 1 });
    res.json(offers);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Update offer status (accept/reject)
router.patch('/:offerId', auth, async (req, res) => {
  const { status } = req.body;
  try {
    const offer = await Offer.findById(req.params.offerId).populate('request');
    if (offer.request.buyer.toString() !== req.user.id) return res.status(403).json({ msg: 'Unauthorized' });

    offer.status = status;
    await offer.save();
    res.json(offer);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;
