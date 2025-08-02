const express = require('express');
const router = express.Router();

// GET /api/grievances
router.get('/', (req, res) => {
  res.json({ success: true, message: 'Grievances routes working' });
});

module.exports = router; 