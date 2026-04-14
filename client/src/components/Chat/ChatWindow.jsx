import { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../context/SocketContext';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import Avatar from '../Common/Avatar';
import { getMessages, markMessagesAsRead } from '../../services/messageService';
import { formatDate } from '../../utils/formatTime';

const ChatWindow = ({ selectedUser, currentUser }) => {
  const { socket, onlineUsers } = useSocket();
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);
  const messagesEndRef = useRef(null);
  const isTypingRef = useRef(false);

  const roomId = [currentUser.id, selectedUser._id].sort().join('_');

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const conversation = await getMessages(selectedUser._id);
        setMessages(conversation);
        await markMessagesAsRead(selectedUser._id);
      } catch (error) {
        console.error('Failed to fetch messages:', error);
      }
    };

    fetchMessages();
  }, [selectedUser._id]);

  useEffect(() => {
    if (socket) {
      socket.emit('joinRoom', roomId);

      socket.on('receiveMessage', (message) => {
        setMessages((prev) => [...prev, message]);
        if (message.sender._id === selectedUser._id) {
          markMessagesAsRead(selectedUser._id);
        }
      });

      socket.on('typing', ({ userName }) => {
        setTyping(true);
      });

      socket.on('stopTyping', () => {
        setTyping(false);
      });

      return () => {
        socket.off('receiveMessage');
        socket.off('typing');
        socket.off('stopTyping');
      };
    }
  }, [socket, roomId, selectedUser._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (content, fileUrl, fileType) => {
    if (!content && !fileUrl) return;

    const messageData = {
      roomId,
      sender: currentUser.id,
      receiver: selectedUser._id,
      content: content || '',
      fileUrl: fileUrl || null,
      fileType: fileType || null,
    };

    socket.emit('sendMessage', messageData);
  };

  const handleTyping = (userName) => {
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.emit('typing', { roomId, userName });
    }

    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }

    const timeout = setTimeout(() => {
      isTypingRef.current = false;
      socket.emit('stopTyping', { roomId });
    }, 2000);

    setTypingTimeout(timeout);
  };

  const isOnline = onlineUsers.has(selectedUser._id);

  return (
    <div className="flex-1 flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="px-6 py-4 flex items-center gap-3" style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
        <Avatar src={selectedUser.avatar} name={selectedUser.name} size="md" showOnline isOnline={isOnline} />
        <div>
          <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{selectedUser.name}</h3>
          <p className="text-xs" style={{ color: isOnline ? 'var(--accent)' : 'var(--text-muted)' }}>
            {isOnline ? 'Online' : 'Offline'}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4" style={{ backgroundColor: 'var(--bg-primary)' }}>
        {messages.length === 0 ? (
          <div className="text-center mt-12" style={{ color: 'var(--text-muted)' }}>
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          <>
            {messages.map((message, index) => {
              const showDate =
                index === 0 ||
                formatDate(message.createdAt) !==
                  formatDate(messages[index - 1].createdAt);

              return (
                <div key={message._id || index}>
                  {showDate && (
                    <div className="flex justify-center my-4">
                      <span className="text-xs px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
                        {formatDate(message.createdAt)}
                      </span>
                    </div>
                  )}
                  <MessageBubble
                    message={message}
                    isOwnMessage={message.sender._id === currentUser.id}
                  />
                </div>
              );
            })}
            {typing && <TypingIndicator userName={selectedUser.name} />}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      <MessageInput
        onSendMessage={handleSendMessage}
        onTyping={handleTyping}
        userName={currentUser.name}
      />
    </div>
  );
};

export default ChatWindow;
