import { useEffect, useState } from 'react';

const useSocket = (socket) => {
  const [lastMessage, setLastMessage] = useState(null);

  useEffect(() => {
    if (!socket) return;

    socket.on('receiveMessage', (message) => {
      setLastMessage(message);
    });

    return () => {
      socket.off('receiveMessage');
    };
  }, [socket]);

  return { lastMessage };
};

export default useSocket;
