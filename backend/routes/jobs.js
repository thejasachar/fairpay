const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  searchJobs,
  getJobsByLocation,
  uploadJobVoice
} = require('../controllers/jobController');

const router = express.Router();

// Public routes
router.get('/', getJobs);
router.get('/search', searchJobs);
router.get('/location', getJobsByLocation);
router.get('/:id', getJobById);

// Protected routes
router.post('/', authenticateToken, createJob);
router.put('/:id', authenticateToken, updateJob);
router.delete('/:id', authenticateToken, deleteJob);
router.post('/:jobId/voice', authenticateToken, uploadJobVoice);

module.exports = router; 