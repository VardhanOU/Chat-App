const Message = require('../models/Message');
const User = require('../models/User');
const Group = require('../models/Group');

const onlineUsers = new Map();

const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('register', async (userId) => {
      onlineUsers.set(userId, socket.id);
      socket.userId = userId;

      const user = await User.findById(userId);
      if (user) {
        // Notify everyone that this user is online
        io.emit('userOnline', { userId, userName: user.name });

        // Send the newly connected user the list of currently online users
        const currentOnlineUsers = Array.from(onlineUsers.keys());
        socket.emit('onlineUsersList', { users: currentOnlineUsers });
      }
    });

    socket.on('joinRoom', (roomId) => {
      socket.join(roomId);
      console.log(`User ${socket.userId} joined room: ${roomId}`);
    });

    socket.on('joinGroupRoom', (groupId) => {
      socket.join(`group_${groupId}`);
      console.log(`User ${socket.userId} joined group room: ${groupId}`);
    });

    socket.on('sendGroupMessage', async (data) => {
      try {
        const { groupId, sender, content, fileUrl, fileType } = data;

        const group = await Group.findById(groupId);
        if (!group) {
          return socket.emit('messageError', { error: 'Group not found' });
        }

        const message = await Message.create({
          sender,
          group: groupId,
          content,
          fileUrl: fileUrl || null,
          fileType: fileType || null,
        });

        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'name email avatar')
          .populate('group', 'name');

        io.to(`group_${groupId}`).emit('receiveGroupMessage', populatedMessage);

        // Notify members who are not in the room
        const senderUser = await User.findById(sender);
        const messagePreview = content
          ? content.substring(0, 50) + (content.length > 50 ? '...' : '')
          : 'Sent a file';

        group.members.forEach((memberId) => {
          const memberSocketId = onlineUsers.get(memberId.toString());
          if (memberSocketId && memberSocketId !== socket.id) {
            io.to(memberSocketId).emit('notification', {
              from: group.name,
              message: `${senderUser?.name || 'Someone'}: ${messagePreview}`,
              groupId,
            });
          }
        });
      } catch (error) {
        console.error('Error sending group message:', error);
        socket.emit('messageError', { error: 'Failed to send group message' });
      }
    });

    socket.on('groupTyping', ({ groupId, userName }) => {
      socket.to(`group_${groupId}`).emit('receiveGroupTyping', { userName });
    });

    socket.on('groupStopTyping', ({ groupId }) => {
      socket.to(`group_${groupId}`).emit('receiveGroupStopTyping', {});
    });

    socket.on('sendMessage', async (data) => {
      try {
        const { roomId, sender, receiver, content, fileUrl, fileType } = data;

        const message = await Message.create({
          sender,
          receiver,
          content,
          fileUrl: fileUrl || null,
          fileType: fileType || null,
        });

        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'name email avatar')
          .populate('receiver', 'name email avatar');

        io.to(roomId).emit('receiveMessage', populatedMessage);

        const receiverSocketId = onlineUsers.get(receiver);
        if (receiverSocketId) {
          const senderUser = await User.findById(sender);
          const messagePreview = content
            ? content.substring(0, 50) + (content.length > 50 ? '...' : '')
            : 'Sent a file';

          io.to(receiverSocketId).emit('notification', {
            from: senderUser.name,
            message: messagePreview,
            roomId,
          });
        }
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('messageError', { error: 'Failed to send message' });
      }
    });

    socket.on('typing', ({ roomId, userName }) => {
      socket.to(roomId).emit('typing', { userName });
    });

    socket.on('stopTyping', ({ roomId }) => {
      socket.to(roomId).emit('stopTyping', {});
    });

    socket.on('disconnect', () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);

        User.findById(socket.userId).then((user) => {
          if (user) {
            io.emit('userOffline', { userId: socket.userId, userName: user.name });
          }
        });
      }
      console.log(`User disconnected: ${socket.id}`);
    });
  });

  return onlineUsers;
};

module.exports = socketHandler;
