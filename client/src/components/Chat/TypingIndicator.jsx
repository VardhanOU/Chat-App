const TypingIndicator = ({ userName }) => {
  return (
    <div className="flex justify-start mb-3">
      <div
        className="px-4 py-3 rounded-2xl rounded-bl-md"
        style={{ backgroundColor: 'var(--bg-tertiary)' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>{userName}</strong> is typing
          </span>
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-gray-500 typing-dot" style={{ backgroundColor: 'var(--text-muted)' }} />
            <div className="w-2 h-2 rounded-full bg-gray-500 typing-dot" style={{ backgroundColor: 'var(--text-muted)' }} />
            <div className="w-2 h-2 rounded-full bg-gray-500 typing-dot" style={{ backgroundColor: 'var(--text-muted)' }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
