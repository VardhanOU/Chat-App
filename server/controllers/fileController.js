const { PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const s3 = require('../config/s3');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileExtension = req.file.originalname.split('.').pop();
    const fileName = `${uuidv4()}.${fileExtension}`;

    let fileUrl;

    // Check if S3 is configured properly
    const isS3Configured = process.env.AWS_ACCESS_KEY_ID !== 'your_aws_access_key_id' 
      && process.env.AWS_BUCKET_NAME !== 'your_s3_bucket_name';

    if (isS3Configured) {
      // Upload to S3
      const params = {
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: fileName,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
      };

      await s3.send(new PutObjectCommand(params));
      fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
    } else {
      // Fallback to local storage for development
      const uploadDir = path.join(__dirname, '..', 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const filePath = path.join(uploadDir, fileName);
      fs.writeFileSync(filePath, req.file.buffer);
      
      // Use the server URL to serve the file
      fileUrl = `/uploads/${fileName}`;
    }

    res.json({
      fileUrl,
      fileType: req.file.mimetype,
    });
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({ message: 'Server error uploading file' });
  }
};

module.exports = { uploadFile };
