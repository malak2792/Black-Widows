# Course Feedback and Evaluation System

A React and Express application for course evaluation. Students submit ratings and anonymous feedback, instructors and administrators review aggregated results, and instructors manage courses and surveys.

## Tech stack

- React Create React App
- React Router
- Axios
- Express
- MongoDB and Mongoose
- bcrypt for password hashing
- JSON Web Tokens for authentication
- Multer for course and profile image uploads

## Local setup

Requirements:

- Node.js 18 or newer
- MongoDB Atlas database

Install backend dependencies:

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env`, then set:

```text
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/university
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGINS=http://localhost:3000
```

Seed and start the backend:

```bash
npm run seed
npm start
```

The backend runs at `http://localhost:5000`.

Install and start the frontend in a second terminal:

```bash
npm install
cp .env.example .env
npm start
```

Set `.env` with:

```text
REACT_APP_API_URL=http://localhost:5000/api
```

The frontend normally runs at `http://localhost:3000`.

## Demo accounts

All seed accounts use password `123456`.

| Role | Email | Access |
| --- | --- | --- |
| Student | student@uni.edu.eg | Courses, cart, reviews and feedback |
| Student | ali@uni.edu.eg | Courses and feedback |
| Student | nour@uni.edu.eg | Courses and feedback |
| Instructor | instructor@uni.edu.eg | Course management and results |
| Admin | admin@uni.edu.eg | Administration and results |

The seed creates six courses, enrollments, active surveys, and anonymous feedback submissions.

## Seed command

```bash
cd backend
npm run seed
```

The seed updates demo accounts, migrates existing users without profiles, and creates missing demo courses, enrollments, surveys, and feedback. Do not use seed data in production.

## Authentication

Send protected requests with:

```text
Authorization: Bearer <token>
```

Register and login endpoints return `{ success, message, data }`, including the JWT and safe user object.

## API endpoints

Authentication and users:

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
GET  /api/profile/me
PUT  /api/profile/me
GET  /api/users
PUT  /api/users/:id
```

Courses and reviews:

```text
GET    /api/courses
GET    /api/courses/:id
POST   /api/courses
PUT    /api/courses/:id
DELETE /api/courses/:id
GET    /api/courses/:id/reviews
POST   /api/courses/:id/reviews
DELETE /api/reviews/:id
GET    /api/reviews/summary
```

Enrollments and surveys:

```text
GET    /api/enrollments/me
POST   /api/enrollments
DELETE /api/enrollments/:id
GET    /api/surveys
POST   /api/surveys
PUT    /api/surveys/:id
DELETE /api/surveys/:id
```

Feedback and cart:

```text
GET  /api/cart
PUT  /api/cart
POST /api/cart/submit
POST /api/feedback
GET  /api/feedback/me
GET  /api/stats/courses
GET  /api/courses/:id/stats
POST /api/upload
```

## Anonymous feedback

Feedback stores a student reference internally and a unique compound index prevents duplicate student/course submissions. Public review and aggregate endpoints do not return student names or emails. Instructor and admin aggregate endpoints return averages, counts, and rating distributions only.

## Render deployment

Use `render.yaml` or create a Node web service manually:

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Add `MONGO_URI`
- Add `JWT_SECRET`
- Set `JWT_EXPIRES_IN=7d`
- Set `CLIENT_ORIGINS` to the deployed frontend origin

MongoDB Atlas must allow network access and contain a database user for the deployment.

Backend deployed URL: `https://replace-with-render-service.onrender.com`

## Vercel deployment

Import the repository and use the root `vercel.json`. Set:

```text
REACT_APP_API_URL=https://replace-with-render-service.onrender.com/api
```

Frontend deployed URL: `https://replace-with-vercel-project.vercel.app`

## Netlify alternative

Set the build command to `npm run build`, the publish directory to `build`, and add `REACT_APP_API_URL`. Configure the SPA redirect:

```text
/* /index.html 200
```

Frontend deployed URL: `https://replace-with-netlify-project.netlify.app`

## Live demo flow

1. Start the backend and frontend.
2. Login as `student@uni.edu.eg`.
3. Open Courses and add courses to the cart.
4. Submit feedback for an enrolled course.
5. Logout and login as `instructor@uni.edu.eg` or `admin@uni.edu.eg`.
6. Open Results to see live aggregated scores.
