const Group = require('../models/Group');
const User = require('../models/User');

const createGroup = async (req, res) => {
  try {
    const { name, description, members } = req.body;

    if (!name || !members || !Array.isArray(members) || members.length === 0) {
      return res.status(400).json({ message: 'Please provide name and at least one member' });
    }

    if (!members.includes(req.user._id.toString())) {
      members.push(req.user._id.toString());
    }

    const group = await Group.create({
      name,
      description: description || '',
      members,
      admin: req.user._id,
    });

    const populatedGroup = await Group.findById(group._id)
      .populate('members', 'name email avatar')
      .populate('admin', 'name');

    res.status(201).json(populatedGroup);
  } catch (error) {
    console.error('Create group error:', error);
    res.status(500).json({ message: 'Server error creating group' });
  }
};

const getGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id })
      .populate('members', 'name email avatar')
      .populate('admin', 'name')
      .sort({ updatedAt: -1 });

    res.json(groups);
  } catch (error) {
    console.error('Get groups error:', error);
    res.status(500).json({ message: 'Server error fetching groups' });
  }
};

const getGroupById = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('members', 'name email avatar')
      .populate('admin', 'name');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const isMember = group.members.some(
      (m) => m._id.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({ message: 'Not a member of this group' });
    }

    res.json(group);
  } catch (error) {
    console.error('Get group error:', error);
    res.status(500).json({ message: 'Server error fetching group' });
  }
};

const updateGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (group.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only admin can update group' });
    }

    const { name, description } = req.body;
    if (name) group.name = name;
    if (description !== undefined) group.description = description;

    await group.save();

    const updatedGroup = await Group.findById(group._id)
      .populate('members', 'name email avatar')
      .populate('admin', 'name');

    res.json(updatedGroup);
  } catch (error) {
    console.error('Update group error:', error);
    res.status(500).json({ message: 'Server error updating group' });
  }
};

const addMember = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const { userId } = req.body;

    if (group.members.includes(userId)) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    group.members.push(userId);
    await group.save();

    const updatedGroup = await Group.findById(group._id)
      .populate('members', 'name email avatar')
      .populate('admin', 'name');

    res.json(updatedGroup);
  } catch (error) {
    console.error('Add member error:', error);
    res.status(500).json({ message: 'Server error adding member' });
  }
};

const removeMember = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const isAdmin = group.admin.toString() === req.user._id.toString();
    const isSelf = req.params.userId === req.user._id.toString();

    if (!isAdmin && !isSelf) {
      return res.status(403).json({ message: 'Not authorized to remove this member' });
    }

    group.members = group.members.filter(
      (m) => m.toString() !== req.params.userId
    );

    if (group.members.length === 0) {
      await Group.findByIdAndDelete(group._id);
      return res.json({ message: 'Group deleted (no members left)' });
    }

    await group.save();

    const updatedGroup = await Group.findById(group._id)
      .populate('members', 'name email avatar')
      .populate('admin', 'name');

    res.json(updatedGroup);
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({ message: 'Server error removing member' });
  }
};

const updateGroupAvatar = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const isAdmin = group.admin.toString() === req.user._id.toString();
    if (!isAdmin) {
      return res.status(403).json({ message: 'Only admin can update group avatar' });
    }

    const { avatarUrl } = req.body;
    group.avatar = avatarUrl;
    await group.save();

    const updatedGroup = await Group.findById(group._id)
      .populate('members', 'name email avatar')
      .populate('admin', 'name');

    res.json(updatedGroup);
  } catch (error) {
    console.error('Update group avatar error:', error);
    res.status(500).json({ message: 'Server error updating group avatar' });
  }
};

const getGroupMembers = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('members', 'name email avatar')
      .populate('admin', 'name');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const isMember = group.members.some(
      (m) => m._id.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({ message: 'Not a member of this group' });
    }

    res.json({
      members: group.members,
      admin: group.admin,
      description: group.description,
      name: group.name,
      avatar: group.avatar,
    });
  } catch (error) {
    console.error('Get group members error:', error);
    res.status(500).json({ message: 'Server error fetching group members' });
  }
};

const deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (group.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the admin can delete this group' });
    }

    await Group.findByIdAndDelete(req.params.groupId);
    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    console.error('Delete group error:', error);
    res.status(500).json({ message: 'Server error deleting group' });
  }
};

module.exports = {
  createGroup,
  getGroups,
  getGroupById,
  updateGroup,
  addMember,
  removeMember,
  updateGroupAvatar,
  getGroupMembers,
  deleteGroup,
};
