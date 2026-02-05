# Endterm Project — Advanced Databases (NoSQL)

## Project Overview
This is a full‑stack web application built for the **Advanced Databases (NoSQL)** course.  
It demonstrates advanced MongoDB data modeling, REST API design, and frontend integration.

## System Architecture
- **Frontend**: Vanilla HTML/CSS/JS (multi‑page)
- **Backend**: Node.js + Express
- **Database**: MongoDB (Mongoose)
- **Auth**: JWT-based authentication and role‑based authorization

## Features
- User registration & login
- Course management (CRUD)
- Lesson management (embedded in course)
- Assignments (referenced collection)
- Enrollments with progress tracking
- Submissions with grading
- Comments on assignments
- Analytics (aggregation pipelines)

## Database Schema (High Level)
- **User** (students, instructors)
- **Course** (embedded lessons, embedded assignment metadata)
- **Assignment** (separate collection, references course)
- **Enrollment** (student ↔ course, progress)
- **Submission** (student ↔ assignment)

## Data Modeling
**Embedded**
- `Course.lessons[]` (lesson data embedded in course)
- `Course.assignments[]` (assignment metadata embedded for quick display)

**Referenced**
- `Assignment.course_id`
- `Enrollment.userId`, `Enrollment.courseId`
- `Submission.userId`, `Submission.assignmentId`, `Submission.courseId`

## REST API (Summary)
### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`

### Users
- `GET /api/users` (instructor)
- `GET /api/users/:id`
- `POST /api/users`
- `PUT /api/users/:id`
- `DELETE /api/users/:id` (instructor)

### Courses
- `GET /api/courses`
- `GET /api/courses/:id`
- `POST /api/courses` (instructor)
- `PUT /api/courses/:id` (instructor)
- `DELETE /api/courses/:id` (instructor)
- `GET /api/courses/:courseId/lessons`
- `GET /api/courses/:id/progress` (aggregation)
- `GET /api/courses/analytics/top-progress` (multi-stage aggregation)

### Lessons
- `GET /api/lessons`
- `GET /api/lessons/:id`
- `POST /api/lessons` (instructor)
- `PUT /api/lessons/:id` (instructor)
- `DELETE /api/lessons/:id` (instructor)

### Assignments
- `GET /api/assignments`
- `GET /api/assignments/:id`
- `POST /api/assignments` (instructor)
- `PUT /api/assignments/:id` (instructor)
- `DELETE /api/assignments/:id` (instructor)
- `PATCH /api/assignments/add-comment`

### Enrollments
- `GET /api/enrollments`
- `POST /api/enrollments`
- `PATCH /api/enrollments/progress`
- `DELETE /api/enrollments/unenroll/:courseId`
- `GET /api/enrollments/avg-progress`

### Submissions
- `GET /api/submissions`
- `POST /api/submissions`
- `PUT /api/submissions/:id` (instructor)
- `DELETE /api/submissions/:id` (instructor)

## Request/Response Examples
### Login
Request:
```json
POST /api/auth/login
{ "email": "student@example.com", "password": "password123" }
```
Response:
```json
{ "token": "<jwt>", "user": { "_id": "...", "role": "student" } }
```

### Create Course (instructor)
Request:
```json
POST /api/courses
{ "title": "Advanced Databases", "category": "IT", "difficulty_level": "Advanced" }
```
Response:
```json
{ "_id": "...", "title": "Advanced Databases", "instructor_id": "..." }
```

### Enroll
Request:
```json
POST /api/enrollments
{ "courseId": "<courseId>" }
```
Response:
```json
{ "_id": "...", "courseId": "...", "userId": "...", "progress": 0, "status": "active" }
```

### Add Comment
Request:
```json
PATCH /api/assignments/add-comment
{ "assignmentId": "<id>", "comment": "Great task!" }
```
Response:
```json
{ "_id": "...", "comments": ["Great task!"] }
```

## Indexes & Optimization
- `Enrollment`: `{ userId: 1, courseId: 1 }` (unique)
- `Assignment`: `{ course_id: 1, deadline: 1 }`
- `Submission`: `{ userId: 1, assignmentId: 1 }` (unique)
- `Course`: `{ category: 1, difficulty_level: 1 }`

## Aggregation Pipelines
- **Average progress** for enrolled courses of a student
- **Top courses by average progress** (multi‑stage: match → group → sort → limit → lookup → project)

## How to Run
1. Install dependencies: `npm install`
2. Create `.env` in backend:
      - `MONGO_URI=...`
      - `JWT_SECRET=...`
3. Start backend: `node backend/app.js`
4. Open frontend pages from `frontend/`

## Team Contribution
Single‑author project (1 student).
