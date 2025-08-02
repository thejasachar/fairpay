const express = require('express');
const router = express.Router();

// GET /api/wallet
router.get('/', (req, res) => {
  res.json({ success: true, message: 'Wallet routes working' });
});

module.exports = router; 