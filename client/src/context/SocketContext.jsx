import { createContext, useState, useEffect, useContext } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  useEffect(() => {
    if (user && token) {
      const socketIo = io(import.meta.env.VITE_SOCKET_URL, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });

      socketIo.on('connect', () => {
        console.log('Socket connected');
        socketIo.emit('register', user.id);
      });

      socketIo.on('onlineUsersList', ({ users }) => {
        setOnlineUsers(new Set(users));
      });

      socketIo.on('userOnline', ({ userId }) => {
        setOnlineUsers((prev) => new Set([...prev, userId]));
      });

      socketIo.on('userOffline', ({ userId }) => {
        setOnlineUsers((prev) => {
          const updated = new Set(prev);
          updated.delete(userId);
          return updated;
        });
      });

      setSocket(socketIo);

      return () => {
        socketIo.disconnect();
        setSocket(null);
      };
    }
  }, [user, token]);

  const value = {
    socket,
    onlineUsers,
  };

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};
