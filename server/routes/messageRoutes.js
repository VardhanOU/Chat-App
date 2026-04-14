const express = require('express');
const router = express.Router();
const { getMessages, getGroupMessages, markMessagesAsRead } = require('../controllers/messageController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/:userId', getMessages);
router.get('/group/:groupId', getGroupMessages);
router.put('/:userId/read', markMessagesAsRead);

module.exports = router;
