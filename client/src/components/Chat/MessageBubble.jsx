import { useState } from 'react';
import { formatTime } from '../../utils/formatTime';
import { getAvatarUrl, getFileUrl } from '../../utils/urlHelper';

const MessageBubble = ({ message, isOwnMessage, isGroup = false }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const isImage = message.fileType && message.fileType.startsWith('image/');

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const getFileIcon = (fileType) => {
    if (fileType.includes('pdf')) return '📄';
    if (fileType.includes('word') || fileType.includes('document')) return '📝';
    if (fileType.includes('zip') || fileType.includes('rar')) return '📦';
    if (fileType.includes('image')) return '🖼️';
    if (fileType.includes('video')) return '🎬';
    if (fileType.includes('audio')) return '🎵';
    return '📎';
  };

  const getFileName = (url) => {
    if (!url) return 'file';
    const parts = url.split('/');
    return parts[parts.length - 1] || 'file';
  };

  const avatarColors = [
    'bg-purple-500',
    'bg-indigo-500',
    'bg-blue-500',
    'bg-teal-500',
    'bg-pink-500',
    'bg-emerald-500',
  ];

  const colorIndex = message.sender?.name
    ? message.sender.name.charCodeAt(0) % avatarColors.length
    : 0;

  const fileUrl = getFileUrl(message.fileUrl);

  return (
    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-3`}>
      {!isOwnMessage && isGroup && (
        <div className="flex-shrink-0 mr-2 mt-1">
          {message.sender?.avatar ? (
            <img
              src={getAvatarUrl(message.sender.avatar)}
              alt={message.sender.name}
              className="w-8 h-8 rounded-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div
              className={`w-8 h-8 rounded-full ${avatarColors[colorIndex]} flex items-center justify-center text-white text-xs font-semibold`}
            >
              {getInitials(message.sender?.name || '?')}
            </div>
          )}
        </div>
      )}
      <div
        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
          isOwnMessage
            ? 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white rounded-br-md'
            : 'bg-gray-800 text-gray-100 rounded-bl-md shadow-lg shadow-black/10'
        }`}
      >
        {isGroup && !isOwnMessage && message.sender && (
          <p className="text-xs font-semibold text-emerald-400 mb-1">
            {message.sender.name}
          </p>
        )}

        {message.content && (
          <p className="text-sm break-words">{message.content}</p>
        )}

        {message.fileUrl && (
          <div className="mt-2">
            {isImage ? (
              <div className="relative">
                {!imageLoaded && (
                  <div className="w-full h-48 bg-gray-700 rounded-lg flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
                <img
                  src={fileUrl}
                  alt="Shared file"
                  className={`rounded-lg max-w-full h-auto max-h-64 object-contain cursor-pointer hover:opacity-90 transition-opacity ${
                    imageLoaded ? 'block' : 'hidden'
                  }`}
                  onLoad={() => setImageLoaded(true)}
                  onClick={() => window.open(fileUrl, '_blank')}
                />
              </div>
            ) : (
              <div className={`rounded-xl p-3 ${
                isOwnMessage
                  ? 'bg-emerald-800/50'
                  : 'bg-gray-700/50'
              }`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getFileIcon(message.fileType)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{getFileName(fileUrl)}</p>
                    <p className={`text-xs ${isOwnMessage ? 'text-emerald-200' : 'text-gray-400'}`}>
                      {message.fileType?.split('/')[1]?.toUpperCase() || 'File'}
                    </p>
                  </div>
                  <a
                    href={fileUrl}
                    download={getFileName(fileUrl)}
                    className={`p-2 rounded-lg transition-colors ${
                      isOwnMessage
                        ? 'hover:bg-emerald-700 text-emerald-100'
                        : 'hover:bg-gray-600 text-gray-300'
                    }`}
                    title="Download file"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        <p
          className={`text-xs mt-1 ${
            isOwnMessage ? 'text-emerald-200' : 'text-gray-500'
          } text-right`}
        >
          {formatTime(message.createdAt)}
          {isOwnMessage && message.isRead && ' ✓✓'}
        </p>
      </div>
    </div>
  );
};

export default MessageBubble;
