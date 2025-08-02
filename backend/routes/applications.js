const express = require('express');
const router = express.Router();

// GET /api/applications
router.get('/', (req, res) => {
  res.json({ success: true, message: 'Applications routes working' });
});

module.exports = router; 