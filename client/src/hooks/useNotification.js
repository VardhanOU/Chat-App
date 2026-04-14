import { useState, useEffect, useCallback } from 'react';

const useNotification = (socket) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!socket) return;

    const requestPermission = async () => {
      if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
      }
    };

    requestPermission();

    const handleNotification = ({ from, message, roomId }) => {
      setNotifications((prev) => [
        ...prev,
        { id: Date.now(), from, message, roomId },
      ]);

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`QuickChat - ${from}`, {
          body: message,
          icon: '/vite.svg',
        });
      }

      setTimeout(() => {
        setNotifications((prev) => prev.slice(1));
      }, 5000);
    };

    socket.on('notification', handleNotification);

    return () => {
      socket.off('notification', handleNotification);
    };
  }, [socket]);

  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return { notifications, dismissNotification };
};

export default useNotification;
