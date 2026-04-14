import { useState, useEffect } from 'react';
import UserListItem from './UserListItem';
import GroupListItem from './GroupListItem';
import Avatar from '../Common/Avatar';

const Sidebar = ({
  users,
  onlineUsers,
  onSelectUser,
  selectedUser,
  currentUser,
  groups,
  onSelectGroup,
  selectedGroup,
  onCreateGroupClick,
  onEditProfile,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredUsers, setFilteredUsers] = useState(users);
  const [filteredGroups, setFilteredGroups] = useState(groups);
  const [activeTab, setActiveTab] = useState('chats');

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users);
      setFilteredGroups(groups);
      return;
    }

    const timer = setTimeout(() => {
      const lower = searchTerm.toLowerCase();
      const filtered = users.filter(
        (u) =>
          u.name.toLowerCase().includes(lower) ||
          u.email.toLowerCase().includes(lower)
      );
      const filteredGrps = groups.filter((g) =>
        g.name.toLowerCase().includes(lower)
      );
      setFilteredUsers(filtered);
      setFilteredGroups(filteredGrps);
    }, 200);

    return () => clearTimeout(timer);
  }, [searchTerm, users, groups]);

  return (
    <div className="w-80 flex flex-col" style={{ backgroundColor: 'var(--bg-secondary)', borderRight: '1px solid var(--border-color)' }}>
      <div className="p-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>QuickChat</h2>
        </div>

        {/* User Profile Section */}
        <div
          className="flex items-center gap-3 mb-3 p-2 rounded-lg cursor-pointer transition-colors"
          style={{ backgroundColor: 'var(--bg-tertiary)' }}
          onClick={onEditProfile}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
        >
          <Avatar src={currentUser?.avatar} name={currentUser?.name} size="md" showOnline isOnline />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{currentUser?.name}</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Click to edit profile</p>
          </div>
        </div>

        <div className="relative mb-3">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search chats or groups"
            className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
        <div className="flex items-center gap-2 mb-2">
          <button
            onClick={() => setActiveTab('chats')}
            className="flex-1 py-1.5 text-sm font-medium rounded-lg transition-colors"
            style={{
              backgroundColor: activeTab === 'chats' ? 'var(--accent)' : 'var(--bg-tertiary)',
              color: activeTab === 'chats' ? 'white' : 'var(--text-secondary)',
            }}
            onMouseEnter={(e) => {
              if (activeTab !== 'chats') e.target.style.backgroundColor = 'var(--bg-hover)';
            }}
            onMouseLeave={(e) => {
              if (activeTab !== 'chats') e.target.style.backgroundColor = 'var(--bg-tertiary)';
            }}
          >
            Chats
          </button>
          <button
            onClick={() => setActiveTab('groups')}
            className="flex-1 py-1.5 text-sm font-medium rounded-lg transition-colors"
            style={{
              backgroundColor: activeTab === 'groups' ? 'var(--accent)' : 'var(--bg-tertiary)',
              color: activeTab === 'groups' ? 'white' : 'var(--text-secondary)',
            }}
            onMouseEnter={(e) => {
              if (activeTab !== 'groups') e.target.style.backgroundColor = 'var(--bg-hover)';
            }}
            onMouseLeave={(e) => {
              if (activeTab !== 'groups') e.target.style.backgroundColor = 'var(--bg-tertiary)';
            }}
          >
            Groups
          </button>
          {activeTab === 'groups' && (
            <button
              onClick={onCreateGroupClick}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--accent)' }}
              onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--accent-light)'}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
              title="Create Group"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === 'chats' ? (
          filteredUsers.length === 0 ? (
            <div className="p-4 text-center" style={{ color: 'var(--text-muted)' }}>
              <p>No users found</p>
            </div>
          ) : (
            filteredUsers.map((user) => (
              <UserListItem
                key={user._id}
                user={user}
                isOnline={onlineUsers.has(user._id)}
                isSelected={selectedUser?._id === user._id}
                onClick={() => onSelectUser(user)}
              />
            ))
          )
        ) : filteredGroups.length === 0 ? (
          <div className="p-4 text-center" style={{ color: 'var(--text-muted)' }}>
            <p>No groups yet</p>
            <button
              onClick={onCreateGroupClick}
              className="mt-2 text-sm font-medium transition-colors"
              style={{ color: 'var(--accent)' }}
              onMouseEnter={(e) => e.target.style.color = 'var(--accent-hover)'}
              onMouseLeave={(e) => e.target.style.color = 'var(--accent)'}
            >
              Create a group
            </button>
          </div>
        ) : (
          filteredGroups.map((group) => (
            <GroupListItem
              key={group._id}
              group={group}
              isSelected={selectedGroup?._id === group._id}
              onClick={() => onSelectGroup(group)}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default Sidebar;
