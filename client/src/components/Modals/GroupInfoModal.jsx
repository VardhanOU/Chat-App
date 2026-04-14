import { useState, useEffect, useRef } from 'react';
import { getGroupMembers, updateGroupAvatar, updateGroup, removeMember, deleteGroup } from '../../services/groupService';
import { uploadFile } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../Common/Avatar';

const GroupInfoModal = ({ isOpen, onClose, group, onUpdateGroup, onDeleteGroup, onLeaveGroup }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [members, setMembers] = useState([]);
  const [admin, setAdmin] = useState(null);
  const [description, setDescription] = useState('');
  const [groupName, setGroupName] = useState('');
  const [groupAvatar, setGroupAvatar] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const fileInputRef = useRef(null);
  const isAdmin = user?.id === admin?._id;

  useEffect(() => {
    if (isOpen && group) {
      const fetchMembers = async () => {
        try {
          setLoading(true);
          const data = await getGroupMembers(group._id);
          setMembers(data.members);
          setAdmin(data.admin);
          setDescription(data.description);
          setGroupName(data.name);
          setGroupAvatar(data.avatar || '');
          setNameInput(data.name);
          setDescInput(data.description);
          setEditingName(false);
          setEditingDescription(false);
        } catch (err) {
          setError(err.response?.data?.message || 'Failed to fetch group members');
        } finally {
          setLoading(false);
        }
      };
      fetchMembers();
    }
  }, [isOpen, group]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    setError('');
    try {
      const { fileUrl } = await uploadFile(file);
      const updatedGroup = await updateGroupAvatar(group._id, fileUrl);
      setGroupAvatar(fileUrl);
      if (onUpdateGroup) {
        onUpdateGroup(updatedGroup);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload image');
    }
  };

  const handleRemoveAvatar = async () => {
    setError('');
    try {
      const updatedGroup = await updateGroupAvatar(group._id, '');
      setGroupAvatar('');
      if (onUpdateGroup) {
        onUpdateGroup(updatedGroup);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove avatar');
    }
  };

  const handleSaveName = async () => {
    if (!nameInput.trim()) return;
    setError('');
    try {
      const updatedGroup = await updateGroup(group._id, { name: nameInput.trim() });
      setGroupName(nameInput.trim());
      if (onUpdateGroup) onUpdateGroup(updatedGroup);
      setEditingName(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update group name');
    }
  };

  const handleSaveDescription = async () => {
    setError('');
    try {
      const updatedGroup = await updateGroup(group._id, { description: descInput.trim() });
      setDescription(descInput.trim());
      if (onUpdateGroup) onUpdateGroup(updatedGroup);
      setEditingDescription(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update description');
    }
  };

  const handleLeaveGroup = async () => {
    if (!confirm('Are you sure you want to leave this group?')) return;
    setError('');
    try {
      await removeMember(group._id, user.id);
      if (onLeaveGroup) onLeaveGroup(group._id);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to leave group');
    }
  };

  const handleDeleteGroup = async () => {
    if (!confirm('Are you sure you want to delete this group? This cannot be undone.')) return;
    setError('');
    try {
      await deleteGroup(group._id);
      if (onDeleteGroup) onDeleteGroup(group._id);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete group');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 modal-animate" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
      <div className="p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Group Info</h2>
          <button
            onClick={onClose}
            className="transition-colors"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => e.target.style.color = 'var(--text-primary)'}
            onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {error && (
          <div className="px-4 py-3 rounded-lg mb-4 text-sm" style={{ backgroundColor: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)', color: '#fca5a5' }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-8" style={{ color: 'var(--text-muted)' }}>
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p>Loading...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Group Avatar */}
            <div className="flex flex-col items-center">
              {groupAvatar ? (
                <div className="relative">
                  <img
                    src={groupAvatar}
                    alt={groupName}
                    className="w-24 h-24 rounded-full object-cover border-4"
                    style={{ borderColor: 'var(--accent)' }}
                  />
                  {isAdmin && (
                    <button
                      onClick={handleRemoveAvatar}
                      className="absolute -top-2 -right-2 w-6 h-6 text-white rounded-full flex items-center justify-center text-xs transition-colors"
                      style={{ backgroundColor: '#dc2626' }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#b91c1c'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = '#dc2626'}
                    >
                      ×
                    </button>
                  )}
                </div>
              ) : (
                <div className="w-24 h-24 rounded-full bg-emerald-500 flex items-center justify-center text-white text-3xl font-semibold border-4" style={{ borderColor: 'var(--border-color)' }}>
                  {groupName.charAt(0).toUpperCase()}
                </div>
              )}
              {isAdmin && (
                <div className="mt-3 flex gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                    id="group-avatar-upload"
                  />
                  <label
                    htmlFor="group-avatar-upload"
                    className="px-4 py-2 rounded-lg cursor-pointer transition-colors text-sm font-medium"
                    style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--bg-hover)'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--bg-tertiary)'}
                  >
                    {groupAvatar ? 'Change' : 'Upload'} Photo
                  </label>
                </div>
              )}
            </div>

            {/* Group Name */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Group Name
              </label>
              {isAdmin && editingName ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="flex-1 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition"
                    style={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                  />
                  <button
                    onClick={handleSaveName}
                    className="px-4 py-2 rounded-lg font-medium text-sm transition-colors"
                    style={{ backgroundColor: 'var(--accent)', color: 'white' }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--accent-hover)'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--accent)'}
                  >
                    Save
                  </button>
                  <button
                    onClick={() => { setEditingName(false); setNameInput(groupName); }}
                    className="px-4 py-2 rounded-lg font-medium text-sm transition-colors"
                    style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--bg-hover)'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--bg-tertiary)'}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between px-4 py-3 rounded-lg" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>
                  <span>{groupName}</span>
                  {isAdmin && (
                    <button
                      onClick={() => setEditingName(true)}
                      className="text-sm transition-colors"
                      style={{ color: 'var(--accent)' }}
                      onMouseEnter={(e) => e.target.style.color = 'var(--accent-hover)'}
                      onMouseLeave={(e) => e.target.style.color = 'var(--accent)'}
                    >
                      Edit
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                Description
              </label>
              {isAdmin && editingDescription ? (
                <div className="flex gap-2">
                  <textarea
                    value={descInput}
                    onChange={(e) => setDescInput(e.target.value)}
                    className="flex-1 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition resize-none"
                    style={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                    rows="2"
                  />
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={handleSaveDescription}
                      className="px-4 py-2 rounded-lg font-medium text-sm transition-colors"
                      style={{ backgroundColor: 'var(--accent)', color: 'white' }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--accent-hover)'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--accent)'}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => { setEditingDescription(false); setDescInput(description); }}
                      className="px-4 py-2 rounded-lg font-medium text-sm transition-colors"
                      style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--bg-hover)'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--bg-tertiary)'}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between px-4 py-3 rounded-lg min-h-[60px]" style={{ backgroundColor: 'var(--bg-tertiary)', color: description ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                  <span>{description || 'No description'}</span>
                  {isAdmin && (
                    <button
                      onClick={() => setEditingDescription(true)}
                      className="text-sm transition-colors flex-shrink-0 ml-2"
                      style={{ color: 'var(--accent)' }}
                      onMouseEnter={(e) => e.target.style.color = 'var(--accent-hover)'}
                      onMouseLeave={(e) => e.target.style.color = 'var(--accent)'}
                    >
                      Edit
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Members */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                Members ({members.length})
              </label>
              <div className="border rounded-lg max-h-64 overflow-y-auto" style={{ borderColor: 'var(--border-color)' }}>
                {members.map((member) => (
                  <div
                    key={member._id}
                    className="flex items-center gap-3 px-4 py-3 transition-colors"
                    style={{ borderBottom: '1px solid var(--border-color)' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Avatar src={member.avatar} name={member.name} size="md" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {member.name}
                      </p>
                      <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{member.email}</p>
                    </div>
                    {member._id === admin?._id && (
                      <span className="px-2 py-1 text-xs font-medium rounded" style={{ backgroundColor: 'var(--accent-light)', color: 'var(--accent)' }}>
                        Admin
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
              {!isAdmin ? (
                <button
                  onClick={handleLeaveGroup}
                  className="w-full py-3 rounded-lg font-medium transition-colors"
                  style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
                  onMouseEnter={(e) => { e.target.style.backgroundColor = 'var(--bg-hover)'; e.target.style.color = 'var(--text-primary)'; }}
                  onMouseLeave={(e) => { e.target.style.backgroundColor = 'var(--bg-tertiary)'; e.target.style.color = 'var(--text-secondary)'; }}
                >
                  Leave Group
                </button>
              ) : (
                <button
                  onClick={handleDeleteGroup}
                  className="w-full py-3 rounded-lg font-medium transition-colors"
                  style={{ backgroundColor: 'rgba(220,38,38,0.1)', color: '#f87171' }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(220,38,38,0.2)'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(220,38,38,0.1)'}
                >
                  Delete Group
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupInfoModal;
