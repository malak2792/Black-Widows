# Course Feedback & Evaluation System (Black Widows)

React (frontend) + Express (backend) + MongoDB Atlas (database).

## Requirements
- Node.js 18 or newer
- The team's `MONGO_URI` (ask the team, never commit it)

## 1. Run the backend
```bash
cd backend
npm install
```
Create a file named `.env` inside `backend/` (copy `.env.example`) and paste the `MONGO_URI`.
```bash
npm start
```
You must see: `MongoDB connected successfully!` and `Server running on port 5000`.

## 2. Run the frontend (new terminal)
```bash
cd client
npm install
npm start
```
Open the address printed in the terminal (usually http://localhost:3000).

## Demo accounts
- Student: student@uni.edu.eg / 123456
- Instructor: instructor@uni.edu.eg / 123456

## Troubleshooting
- Courses page is empty: the backend is not running, or `.env` is missing.
- `MongoDB connection failed`: your IP is not allowed in Atlas (Network Access), or the password in `MONGO_URI` is wrong.
- `EADDRINUSE` on port 5000 (common on Mac because of AirPlay): change `PORT` in `.env` and `API_URL` in `client/src/utils/api.js`.