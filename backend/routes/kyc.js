const express = require('express');
const router = express.Router();

// GET /api/kyc
router.get('/', (req, res) => {
  res.json({ success: true, message: 'KYC routes working' });
});

module.exports = router; 