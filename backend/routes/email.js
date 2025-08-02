const express = require('express');
const router = express.Router();

// GET /api/email
router.get('/', (req, res) => {
  res.json({ success: true, message: 'Email routes working' });
});

module.exports = router; 