# CareerTrack – Job Application Tracker

CareerTrack is a full-stack web application that helps users manage and track their job applications in one place.

## Features

- User Registration and Login
- Secure Authentication using JWT
- Add new job applications
- View and manage applications
- Update application status
- Delete applications
- Dashboard with application statistics
- Analytics for tracking application progress
- MongoDB database integration
- User-specific application management

## Tech Stack

**Frontend**
- React.js
- Vite
- CSS
- Axios

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

## Project Structure

```text
CareerTrack/
│
├── client/
│   └── React Frontend
│
├── server/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── .gitignore
└── test.http
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/ashu049/CareerTrack.git
cd CareerTrack
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

Start the backend:

```bash
node server.js
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Database

CareerTrack uses MongoDB to store user accounts and job application records.

## Security

- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected application routes.
- Environment variables used for sensitive configuration.

## Author

**Ashwitha N.**

GitHub: https://github.com/ashu049

