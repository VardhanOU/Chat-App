const express = require('express');
const router = express.Router();
const {
  createGroup,
  getGroups,
  getGroupById,
  updateGroup,
  addMember,
  removeMember,
  updateGroupAvatar,
  getGroupMembers,
  deleteGroup,
} = require('../controllers/groupController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/', createGroup);
router.get('/', getGroups);
router.get('/:groupId', getGroupById);
router.get('/:groupId/members', getGroupMembers);
router.put('/:groupId', updateGroup);
router.put('/:groupId/avatar', updateGroupAvatar);
router.put('/:groupId/members', addMember);
router.delete('/:groupId', deleteGroup);
router.delete('/:groupId/members/:userId', removeMember);

module.exports = router;
