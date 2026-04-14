import { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../context/SocketContext';
import MessageBubble from '../Chat/MessageBubble';
import MessageInput from '../Chat/MessageInput';
import TypingIndicator from '../Chat/TypingIndicator';
import Avatar from '../Common/Avatar';
import { getGroupMessages } from '../../services/groupService';

const GroupChatWindow = ({ selectedGroup, currentUser, onShowInfo }) => {
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState({});
  const [typingTimeout, setTypingTimeout] = useState(null);
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const isTypingRef = useRef(false);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const conversation = await getGroupMessages(selectedGroup._id);
        setMessages(conversation);
      } catch (error) {
        console.error('Failed to fetch group messages:', error);
      }
    };

    fetchMessages();
  }, [selectedGroup._id]);

  useEffect(() => {
    if (socket) {
      socket.emit('joinGroupRoom', selectedGroup._id);

      socket.on('receiveGroupMessage', (message) => {
        setMessages((prev) => [...prev, message]);
      });

      socket.on('receiveGroupTyping', ({ userName }) => {
        setTypingUsers((prev) => {
          if (prev.includes(userName)) return prev;
          return [...prev, userName];
        });
        setTyping(true);
      });

      socket.on('receiveGroupStopTyping', ({ userName }) => {
        setTypingUsers((prev) => prev.filter((u) => u !== userName));
      });

      return () => {
        socket.off('receiveGroupMessage');
        socket.off('receiveGroupTyping');
        socket.off('receiveGroupStopTyping');
      };
    }
  }, [socket, selectedGroup._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (content, fileUrl, fileType) => {
    if (!content && !fileUrl) return;

    const messageData = {
      groupId: selectedGroup._id,
      sender: currentUser.id,
      content: content || '',
      fileUrl: fileUrl || null,
      fileType: fileType || null,
    };

    socket.emit('sendGroupMessage', messageData);
  };

  const handleTyping = (userName) => {
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.emit('groupTyping', { groupId: selectedGroup._id, userName });
    }

    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }

    const timeout = setTimeout(() => {
      isTypingRef.current = false;
      socket.emit('groupStopTyping', { groupId: selectedGroup._id });
    }, 2000);

    setTypingTimeout(timeout);
  };

  return (
    <div className="flex-1 flex flex-col relative" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="px-6 py-4 flex items-center gap-3" style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="flex items-center gap-3 flex-1 cursor-pointer" onClick={onShowInfo}>
          <Avatar src={selectedGroup.avatar} name={selectedGroup.name} size="md" />
          <div className="flex-1">
            <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{selectedGroup.name}</h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Group &middot; {selectedGroup.members?.length || 0} members
            </p>
          </div>
        </div>
        <button
          onClick={onShowInfo}
          className="p-2 rounded-lg transition-colors"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = 'var(--bg-hover)';
            e.target.style.color = 'var(--text-primary)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
            e.target.style.color = 'var(--text-secondary)';
          }}
          title="View Group Info"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4" style={{ backgroundColor: 'var(--bg-primary)' }}>
        {messages.length === 0 ? (
          <div className="text-center mt-12" style={{ color: 'var(--text-muted)' }}>
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <MessageBubble
                key={message._id || index}
                message={message}
                isOwnMessage={message.sender._id === currentUser.id}
                isGroup
              />
            ))}
            {typingUsers.length > 0 && (
              <TypingIndicator userName={typingUsers.join(', ')} />
            )}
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

export default GroupChatWindow;
