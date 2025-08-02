const express = require('express');
const router = express.Router();

// GET /api/profile
router.get('/', (req, res) => {
  res.json({ success: true, message: 'Profile routes working' });
});

module.exports = router; 