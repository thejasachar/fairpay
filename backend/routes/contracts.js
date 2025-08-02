const express = require('express');
const router = express.Router();

// GET /api/contracts
router.get('/', (req, res) => {
  res.json({ success: true, message: 'Contracts routes working' });
});

module.exports = router; 