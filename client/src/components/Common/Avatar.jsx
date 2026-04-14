import { useState } from 'react';
import { getAvatarUrl } from '../../utils/urlHelper';

const Avatar = ({ src, name, size = 'md', showOnline = false, isOnline = false }) => {
  const [imageError, setImageError] = useState(false);

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-sm',
    xl: 'w-24 h-24 text-3xl',
  };

  const dotSizes = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-4 h-4',
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const colorIndex = name ? name.charCodeAt(0) % 6 : 0;
  const avatarColors = [
    'bg-purple-500',
    'bg-indigo-500',
    'bg-blue-500',
    'bg-teal-500',
    'bg-pink-500',
    'bg-emerald-500',
  ];

  const showImage = src && !imageError;

  return (
    <div className="relative inline-block">
      {showImage ? (
        <img
          src={getAvatarUrl(src)}
          alt={name || 'Avatar'}
          className={`${sizeClasses[size]} rounded-full object-cover`}
          onError={() => setImageError(true)}
        />
      ) : (
        <div
          className={`${sizeClasses[size]} rounded-full ${avatarColors[colorIndex]} flex items-center justify-center text-white font-semibold`}
        >
          {getInitials(name)}
        </div>
      )}
      {showOnline && isOnline && (
        <div className={`absolute bottom-0 right-0 bg-green-500 rounded-full border-2 ${dotSizes[size]}`}
          style={{ borderColor: 'var(--bg-secondary)' }}
        />
      )}
    </div>
  );
};

export default Avatar;
