# Anthem

A premium full-stack creator society platform built for musicians, producers, designers, photographers, videographers, and digital artists.

Anthem allows creators to build their own customizable artist world, showcase their work, collaborate with other creatives, communicate in real time, and grow their creative presence through a unified platform.

---

## Live Demo

Frontend: https://anthem-eight-eta.vercel.app/

Backend API: https://anthem-backend.onrender.com

---

## Features

### Authentication

* User registration and login
* JWT-based authentication
* Protected routes
* Persistent sessions

### Artist Worlds

* Fully customizable creator profiles
* Artist banner and profile image
* Bio and creator information
* Personalized themes and aesthetics
* Public artist pages

### Media Uploads

* Upload music
* Upload images
* Cloudinary media storage
* Media displayed on creator profiles

### Explore Feed

* Publish creator content
* Like posts
* Comment on posts
* Discover new creators

### Collaboration Hub

* Create collaboration requests
* Browse creator opportunities
* Connect with artists and producers

### Real-Time Messaging

* Direct messaging system
* Socket.io integration
* Conversation management
* Live communication

### Marketplace

* Creator listings
* Creative service showcase
* Community-driven discovery

---

## Tech Stack

### Frontend

* React.js
* Vite
* Tailwind CSS
* Framer Motion
* Axios
* Socket.io Client

### Backend

* Node.js
* Express.js
* MongoDB Atlas
* Mongoose
* JWT Authentication
* Socket.io

### Cloud & Deployment

* Cloudinary
* Render
* Vercel

---

## Project Structure

```text
Anthem
├── client
│   ├── src
│   │   ├── components
│   │   ├── pages
│   │   ├── services
│   │   ├── context
│   │   └── assets
│   └── public
│
├── server
│   ├── controllers
│   ├── models
│   ├── routes
│   ├── middleware
│   ├── config
│   └── server.js
│
└── README.md
```

---

## Installation

### Clone Repository

```bash
git clone https://github.com/Savanth-S/Anthem.git
cd Anthem
```

### Backend

```bash
cd server
npm install
npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

---

## Environment Variables

### Backend

```env
PORT=
MONGO_URI=
JWT_SECRET=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

CLIENT_URL=
```

### Frontend

```env
VITE_API_URL=
```

---

## Future Improvements

* Creator analytics dashboard
* Audio streaming enhancements
* Artist subscriptions
* Digital product sales
* Creator verification system
* AI-powered creator recommendations
* Mobile application

---

## Author

**Savanth S**

Computer Science and Business Systems Student

GitHub: https://github.com/Savanth-S

---

## License

This project is intended for educational and portfolio purposes.
