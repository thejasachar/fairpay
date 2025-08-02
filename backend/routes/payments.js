const express = require('express');
const router = express.Router();

// GET /api/payments
router.get('/', (req, res) => {
  res.json({ success: true, message: 'Payments routes working' });
});

module.exports = router; 