import Avatar from '../Common/Avatar';

const UserListItem = ({ user, isOnline, isSelected, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="flex items-center gap-3 p-4 cursor-pointer transition-colors"
      style={{
        backgroundColor: isSelected ? 'var(--accent-light)' : 'transparent',
        borderLeft: isSelected ? '3px solid var(--accent)' : '3px solid transparent',
      }}
      onMouseEnter={(e) => {
        if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
      }}
      onMouseLeave={(e) => {
        if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      <Avatar src={user.avatar} name={user.name} size="lg" showOnline isOnline={isOnline} />

      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-baseline">
          <h3 className="font-medium truncate" style={{ color: 'var(--text-primary)' }}>{user.name}</h3>
        </div>
        <p className="text-sm" style={{ color: isOnline ? 'var(--accent)' : 'var(--text-muted)' }}>
          {isOnline ? 'Online' : 'Offline'}
        </p>
      </div>
    </div>
  );
};

export default UserListItem;
