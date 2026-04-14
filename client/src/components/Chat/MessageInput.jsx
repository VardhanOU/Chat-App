import { useState, useRef } from 'react';
import FileUploadButton from '../FileUpload/FileUploadButton';

const MessageInput = ({ onSendMessage, onTyping, userName }) => {
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleChange = (e) => {
    setMessage(e.target.value);
    onTyping(userName);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleFileUpload = async (fileUrl, fileType) => {
    onSendMessage('', fileUrl, fileType);
  };

  const handleUploadStart = () => {
    setUploading(true);
  };

  const handleUploadEnd = () => {
    setUploading(false);
  };

  return (
    <div className="px-4 py-3" style={{ backgroundColor: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)' }}>
      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        <FileUploadButton
          onFileUpload={handleFileUpload}
          onUploadStart={handleUploadStart}
          onUploadEnd={handleUploadEnd}
        />

        <input
          ref={inputRef}
          type="text"
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={uploading}
          placeholder={uploading ? 'Uploading file...' : 'Type a message...'}
          className="flex-1 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
          }}
        />

        <button
          type="submit"
          disabled={!message.trim() || uploading}
          className="p-3 rounded-full transition-colors duration-200 disabled:opacity-50"
          style={{
            backgroundColor: message.trim() && !uploading ? 'var(--accent)' : 'var(--bg-tertiary)',
            color: message.trim() && !uploading ? 'white' : 'var(--text-muted)',
          }}
          onMouseEnter={(e) => {
            if (message.trim() && !uploading) e.target.style.backgroundColor = 'var(--accent-hover)';
          }}
          onMouseLeave={(e) => {
            if (message.trim() && !uploading) e.target.style.backgroundColor = 'var(--accent)';
          }}
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
            />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default MessageInput;
