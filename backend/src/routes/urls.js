const express = require('express');
const router = express.Router();
const {
  createUrl,
  getUrls,
  getUrlAnalytics,
  deleteUrl,
  updateUrl,
  getDashboardStats,
} = require('../controllers/urlController');
const { protect } = require('../middleware/auth');
const { validateUrl } = require('../middleware/validate');
const { body } = require('express-validator');

// All routes require authentication
router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/', getUrls);
router.post('/', validateUrl, createUrl);
router.get('/:id/analytics', getUrlAnalytics);
router.put('/:id', [
  body('originalUrl').optional().isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Invalid URL'),
], updateUrl);
router.delete('/:id', deleteUrl);

module.exports = router;
