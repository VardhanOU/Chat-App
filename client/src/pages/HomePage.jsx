import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Sidebar from '../components/Sidebar/Sidebar';
import ChatWindow from '../components/Chat/ChatWindow';
import GroupChatWindow from '../components/Chat/GroupChatWindow';
import NotificationToast from '../components/Notifications/NotificationToast';
import CreateGroupModal from '../components/Modals/CreateGroupModal';
import ProfileEditModal from '../components/Modals/ProfileEditModal';
import GroupInfoModal from '../components/Modals/GroupInfoModal';
import useNotification from '../hooks/useNotification';
import { getUsers, setUser } from '../services/authService';
import { getGroups } from '../services/groupService';

const HomePage = () => {
  const { user, logout } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [currentUser, setCurrentUser] = useState(user);
  const { notifications, dismissNotification } = useNotification(socket);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userList, groupList] = await Promise.all([
          getUsers(),
          getGroups(),
        ]);
        setUsers(userList);
        setGroups(groupList);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    setCurrentUser(user);
  }, [user]);

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setSelectedGroup(null);
  };

  const handleSelectGroup = (group) => {
    setSelectedGroup(group);
    setSelectedUser(null);
  };

  const handleCreateGroup = (group) => {
    setGroups((prev) => [...prev, group]);
    setSelectedGroup(group);
    setSelectedUser(null);
  };

  const handleUpdateProfile = (updatedUser) => {
    setCurrentUser(updatedUser);
  };

  const handleUpdateGroup = (updatedGroup) => {
    setGroups((prev) =>
      prev.map((g) => (g._id === updatedGroup._id ? updatedGroup : g))
    );
    setSelectedGroup(updatedGroup);
  };

  const handleDeleteGroup = (groupId) => {
    setGroups((prev) => prev.filter((g) => g._id !== groupId));
    setSelectedGroup(null);
  };

  const handleLeaveGroup = (groupId) => {
    setGroups((prev) => prev.filter((g) => g._id !== groupId));
    setSelectedGroup(null);
  };

  return (
    <div className="flex h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <Sidebar
        users={users}
        onlineUsers={onlineUsers}
        onSelectUser={handleSelectUser}
        selectedUser={selectedUser}
        currentUser={currentUser}
        groups={groups}
        onSelectGroup={handleSelectGroup}
        selectedGroup={selectedGroup}
        onCreateGroupClick={() => setShowCreateGroup(true)}
        onEditProfile={() => setShowProfileEdit(true)}
      />

      {selectedUser ? (
        <ChatWindow selectedUser={selectedUser} currentUser={currentUser} />
      ) : selectedGroup ? (
        <GroupChatWindow
          selectedGroup={selectedGroup}
          currentUser={currentUser}
          onShowInfo={() => setShowGroupInfo(true)}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <div className="text-center" style={{ color: 'var(--text-secondary)' }}>
            <svg
              className="mx-auto h-24 w-24 mb-4"
              style={{ color: 'var(--text-muted)' }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            <h2 className="text-2xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Welcome to QuickChat</h2>
            <p style={{ color: 'var(--text-muted)' }}>Select a conversation or group to start messaging</p>
          </div>
        </div>
      )}

      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={logout}
          className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          style={{ backgroundColor: '#dc2626', color: 'white' }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#b91c1c'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#dc2626'}
        >
          Logout
        </button>
      </div>

      <NotificationToast
        notifications={notifications}
        onDismiss={dismissNotification}
      />

      <CreateGroupModal
        isOpen={showCreateGroup}
        onClose={() => setShowCreateGroup(false)}
        onCreateGroup={handleCreateGroup}
      />

      <ProfileEditModal
        isOpen={showProfileEdit}
        onClose={() => setShowProfileEdit(false)}
        onUpdate={handleUpdateProfile}
      />

      <GroupInfoModal
        isOpen={showGroupInfo}
        onClose={() => setShowGroupInfo(false)}
        group={selectedGroup}
        onUpdateGroup={handleUpdateGroup}
        onDeleteGroup={handleDeleteGroup}
        onLeaveGroup={handleLeaveGroup}
      />
    </div>
  );
};

export default HomePage;
