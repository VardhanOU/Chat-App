import { useRef } from 'react';
import { uploadFile } from '../../services/messageService';

const FileUploadButton = ({ onFileUpload, onUploadStart, onUploadEnd }) => {
  const fileInputRef = useRef(null);

  const handleClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      if (onUploadStart) onUploadStart();
      const { fileUrl, fileType } = await uploadFile(file);
      onFileUpload(fileUrl, fileType);
      if (onUploadEnd) onUploadEnd();
    } catch (error) {
      console.error('File upload failed:', error);
      if (onUploadEnd) onUploadEnd();
    }

    e.target.value = null;
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="p-2 rounded-full transition-colors"
        style={{ color: 'var(--text-secondary)' }}
        onMouseEnter={(e) => {
          e.target.style.color = 'var(--accent)';
          e.target.style.backgroundColor = 'var(--accent-light)';
        }}
        onMouseLeave={(e) => {
          e.target.style.color = 'var(--text-secondary)';
          e.target.style.backgroundColor = 'transparent';
        }}
        title="Attach file"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
          />
        </svg>
      </button>
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileChange}
        className="hidden"
        accept="image/*,.pdf,.doc,.docx,.txt,.zip,.rar"
      />
    </>
  );
};

export default FileUploadButton;
