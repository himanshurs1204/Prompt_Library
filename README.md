# AI Prompt Library

A polished prompt management web application built for creating, organizing, searching, and reusing AI prompts efficiently. The project includes a full-stack setup with a Node.js + Express backend and a React + Vite frontend, making it easy to manage prompts for personal use, experimentation, or team workflows.

## Overview

AI Prompt Library helps users store reusable prompts in one central place and access them quickly. Users can:

- create new prompts
- edit and delete existing ones
- search and filter by category or favorites
- pin and mark important prompts as favorites
- duplicate prompts for quick variations
- reorder prompts using drag-and-drop
- export and import prompt data as JSON
- preview a prompt before copying it into an AI tool
- switch between light and dark themes

This project is designed to be simple, readable, and flexible for assignment submission or future extension.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Lucide Icons
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- API style: RESTful endpoints
- State handling: React state + context pattern

## Features

- CRUD operations for prompts
- Category-based organization
- Search and filtering
- Favorite and pinned prompts
- Prompt preview before copy
- Duplicate prompt support
- Import/export JSON support
- Drag-and-drop prompt reorder
- Local-memory fallback when MongoDB is unavailable
- Responsive user interface for desktop and smaller screens

## Project Structure

```text
geta ai/
├── backend/
│   ├── app.js
│   ├── server.js
│   ├── .env
│   ├── package.json
│   ├── config/
│   │   └── database.js
│   ├── constants/
│   │   └── categories.js
│   ├── controllers/
│   │   └── promptController.js
│   ├── models/
│   │   └── Prompt.js
│   ├── routes/
│   │   └── promptRoutes.js
│   └── node_modules/
├── frontend/
│   ├── src/
│   ├── .env
│   ├── package.json
│   ├── vite.config.js
│   └── public/
├── README.md
└── .gitignore
```

## Prerequisites

Before running the project, make sure you have:

- Node.js 18+ installed
- npm installed
- MongoDB running locally or a MongoDB Atlas connection available

## Backend Setup

1. Open a terminal in the backend folder:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ai_prompt_library
```

4. Start the backend server:

```bash
npm run dev
```

Or for production mode:

```bash
npm start
```

The backend will run on:

```text
http://localhost:5000
```

## Frontend Setup

1. Open a terminal in the frontend folder:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the app:

```bash
npm run dev
```

The frontend will usually run on:

```text
http://localhost:5173
```

## API Endpoints

### Health check

```http
GET /api/health
```

Returns:

```json
{
  "ok": true,
  "message": "AI Prompt Library API is running."
}
```

### Prompt routes

```http
GET /api/prompts
POST /api/prompts
PUT /api/prompts/:id
PATCH /api/prompts/:id/toggle
PATCH /api/prompts/reorder
DELETE /api/prompts/:id
```

## Example Prompt Create Request

```http
POST http://localhost:5000/api/prompts
Content-Type: application/json
```

```json
{
  "title": "Blog Intro Generator",
  "description": "Generates a short, engaging introduction for a blog post.",
  "content": "Write a compelling introduction for a blog post about AI in education. Keep it concise, professional, and engaging.",
  "category": "Coding",
  "tags": ["blog", "ai", "education"],
  "favorite": false,
  "pinned": false
}
```

## Deployment Notes

### Backend deployment (Render example)

- Use the backend project as a Node.js service
- Set environment variables such as:

```env
PORT=10000
MONGO_URI=<your-mongodb-connection-string>
ALLOWED_ORIGINS=http://localhost:5173,https://your-frontend-domain.com
```

- Start command:

```bash
npm start
```

### Frontend deployment

- Deploy the frontend separately as a static site or Vite app
- Set the environment variable:

```env
VITE_API_URL=https://your-backend-url.onrender.com/api
```

## Notes

- If MongoDB is not connected, the app can continue in a local-memory fallback mode
- The project is intentionally structured to be easy to understand and extend for academic or assignment-based use
- CORS configuration must allow the frontend origin when running from a different host or deployment

## Future Improvements

Possible enhancements for the next iteration:

- user authentication and login
- personal prompt collections per user
- category management from admin panel
- improved prompt tagging and search ranking
- prompt versioning and history
- cloud storage and file attachments

## Conclusion

AI Prompt Library is a functional full-stack application that demonstrates prompt storage, retrieval, and management in a clean and usable interface. It is a strong project for learning full-stack web development, REST APIs, frontend-backend integration, and deployment practices.

---

This project was created as a practical assignment-focused application and can be expanded further for real-world prompt management workflows.
