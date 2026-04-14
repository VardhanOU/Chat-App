# QuickChat - Real-Time Messaging Application

A full-stack real-time chat application built with React, Socket.io, Express, and MongoDB. Features include user authentication, instant messaging, typing indicators, online status tracking, file sharing via AWS S3, and browser notifications.

![QuickChat](https://img.shields.io/badge/version-1.0.0-emerald)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- **User Authentication** - Secure signup/login with JWT tokens and bcrypt password hashing
- **Real-Time Messaging** - Instant message delivery using Socket.io WebSockets
- **Online Status** - See which users are currently online in real-time
- **Typing Indicators** - Animated "user is typing..." notifications
- **File Sharing** - Upload and share images/documents via AWS S3
- **Browser Notifications** - Desktop notifications for new messages
- **Modern UI** - Clean WhatsApp Web-inspired design with Tailwind CSS
- **Private Rooms** - One-on-one conversations with sorted room IDs

## Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router v6** - Client-side routing
- **Socket.io Client** - WebSocket communication
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first styling

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **Socket.io** - Real-time bidirectional communication
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - JSON Web Token authentication
- **Bcrypt** - Password hashing
- **Multer** - File upload handling
- **AWS SDK** - S3 file storage

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** - Package manager
- **MongoDB** - [Download](https://www.mongodb.com/try/download/community) (local) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (cloud)
- **AWS Account** (optional) - For file upload feature via S3

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd chat-app
```

### 2. Server Setup

Navigate to the server directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the `server/` directory with the following variables:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/quickchat
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_REGION=us-east-1
AWS_BUCKET_NAME=your_s3_bucket_name
```

**Environment Variables Explained:**

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port number (default: 5000) | No |
| `MONGO_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret key for signing JWT tokens | Yes |
| `JWT_EXPIRES_IN` | Token expiration time (e.g., 7d, 24h) | No |
| `AWS_ACCESS_KEY_ID` | AWS access key for S3 | For file uploads |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key for S3 | For file uploads |
| `AWS_REGION` | AWS S3 bucket region | For file uploads |
| `AWS_BUCKET_NAME` | Name of your S3 bucket | For file uploads |

### 3. Client Setup

Navigate to the client directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the `client/` directory with the following variables:

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

**Environment Variables Explained:**

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL |
| `VITE_SOCKET_URL` | Socket.io server URL |

## Running in Development

### Start the Server

Open a terminal in the `server/` directory:

```bash
npm run dev
```

The server will start on `http://localhost:5000` with nodemon for auto-reload.

### Start the Client

Open another terminal in the `client/` directory:

```bash
npm run dev
```

The Vite dev server will start on `http://localhost:5173` with hot module replacement.

### Access the Application

Open your browser and navigate to:

```
http://localhost:5173
```

## Running in Production

### Build the Client

In the `client/` directory:

```bash
npm run build
```

This creates an optimized production build in the `client/dist/` folder.

### Serve with Express

You can serve the client build from Express by modifying `server/server.js`:

```javascript
const path = require('path');

// After your API routes
app.use(express.static(path.join(__dirname, '../client/dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});
```

### Start the Server

```bash
npm start
```

### Alternative: Deploy Separately

- **Client**: Deploy the `client/dist` folder to Vercel, Netlify, or any static host
- **Server**: Deploy the `server/` folder to Heroku, Railway, Render, or any Node.js host

Update the `VITE_API_URL` and `VITE_SOCKET_URL` in the client `.env` to point to your production server URL.

## Project Structure

```
chat-app/
├── client/                  # React frontend
│   ├── public/              # Static assets
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── Auth/        # Login and Signup forms
│   │   │   ├── Chat/        # Chat window, messages, input
│   │   │   ├── Sidebar/     # User list sidebar
│   │   │   ├── Notifications/ # Toast notifications
│   │   │   └── FileUpload/  # File upload button
│   │   ├── context/         # React context (Auth, Socket)
│   │   ├── hooks/           # Custom React hooks
│   │   ├── pages/           # Page components
│   │   ├── services/        # API service functions
│   │   └── utils/           # Utility functions
│   └── package.json
│
├── server/                  # Express backend
│   ├── config/              # Database and S3 config
│   ├── controllers/         # Route controllers
│   ├── middleware/          # Auth and upload middleware
│   ├── models/              # Mongoose models (User, Message)
│   ├── routes/              # API routes
│   ├── socket/              # Socket.io event handlers
│   ├── utils/               # Helper functions
│   └── server.js            # Entry point
│
└── README.md
```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/signup` | Create new user account | No |
| POST | `/api/auth/login` | Login and get JWT token | No |
| GET | `/api/auth/users` | Get all users (excluding current) | Yes |

### Messages

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/messages/:userId` | Get conversation with user | Yes |
| PUT | `/api/messages/:userId/read` | Mark messages as read | Yes |

### Files

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/files/upload` | Upload file to S3 | Yes |

## Socket Events

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `register` | `userId` | Register user socket connection |
| `joinRoom` | `roomId` | Join a private chat room |
| `sendMessage` | `{ roomId, sender, receiver, content, fileUrl, fileType }` | Send a message |
| `typing` | `{ roomId, userName }` | User started typing |
| `stopTyping` | `{ roomId }` | User stopped typing |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `receiveMessage` | `message` | New message received |
| `typing` | `{ userName }` | Other user is typing |
| `stopTyping` | `{}` | Other user stopped typing |
| `userOnline` | `{ userId, userName }` | User came online |
| `userOffline` | `{ userId, userName }` | User went offline |
| `notification` | `{ from, message, roomId }` | New message notification |

## License

MIT License - feel free to use this project for learning or as a starting point for your own applications.
