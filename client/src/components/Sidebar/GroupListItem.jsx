import Avatar from '../Common/Avatar';

const GroupListItem = ({ group, isSelected, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors"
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
      <Avatar src={group.avatar} name={group.name} size="lg" />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h3 className="font-medium truncate" style={{ color: 'var(--text-primary)' }}>{group.name}</h3>
        </div>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Group &middot; {group.members?.length || 0} members
        </p>
      </div>
    </div>
  );
};

export default GroupListItem;
