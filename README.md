# BlogGlow | Elegant Full-Stack Blog Platform with Comments

Welcome to **BlogGlow**, a highly polished, responsive full-stack blog publishing platform. Designed with rich glassmorphism layouts, robust user authentication, CRUD post operations, and an interactive discussion system.

---

## 🚀 Tech Stack

- **Frontend**: React.js (Vite, React Router, Lucide Icons)
- **Backend**: Node.js + Express.js (Modular routing, serverless ready)
- **Database**: MongoDB (via Mongoose ODM)
- **Security**: JWT (JSON Web Tokens) & bcryptjs (password hashing)
- **Styling**: Modern, responsive Vanilla CSS variables & layout grids
- **Hosting**: Pre-configured and optimized for **Vercel**

---

## 📁 Repository Structure

```
blogplatform/
├── vercel.json                 # Vercel unified deployment rewrites
├── package.json                # Root package configurations (Express API)
├── api/                        # Node.js/Express serverless functions
│   ├── index.js                # App entry point (standalone & serverless)
│   ├── config/db.js            # MongoDB database connector
│   ├── middleware/auth.js      # JWT authentication middleware
│   ├── models/                 # Mongoose collection schemas
│   │   ├── User.js
│   │   ├── Post.js
│   │   └── Comment.js
│   └── routes/                 # Express API endpoints
│       ├── auth.js
│       ├── posts.js
│       └── comments.js
└── frontend/                   # React Vite Single Page App
    ├── index.html              # HTML shell & SEO tags
    ├── package.json            # React Client dependencies
    ├── vite.config.js          # Vite config with API dev-server proxy
    └── src/                    # App source
        ├── main.jsx            # React root script
        ├── App.jsx             # Core router and auth gate layouts
        ├── index.css           # CSS variables, typography & layout resets
        ├── context/            # Global context (AuthContext)
        ├── components/         # Shared visual components (Navbar, Footer, BlogCard, etc.)
        └── pages/              # View pages (Home, Login, Register, BlogDetails, etc.)
```

---

## 🛠️ Local Installation & Setup

Follow these simple steps to run the complete stack locally on your computer.

### Prerequisites
- Install **Node.js** (version 18 or above recommended)
- Ensure a local instance of **MongoDB** is running, or obtain a **MongoDB Atlas Connection URI**.

### 1. Clone & Download Dependencies
Install the root backend dependencies:
```bash
npm install
```

Install the React frontend dependencies:
```bash
cd frontend
npm install
cd ..
```

### 2. Configure Environment Variables
Create a file named `.env` in the root folder of the project:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/blogplatform
JWT_SECRET=yoursecretkeyhere
NODE_ENV=development
```
*Note: If no `.env` is created, the system will fall back to using port `5000` and `mongodb://localhost:27017/blogplatform` automatically.*

### 3. Run Locally in Parallel
To start the applications:

**Start the Express API Server (Backend)**:
In the root directory, run:
```bash
npm run dev
```
The API server will launch at `http://localhost:5000`.

**Start the React Web Client (Frontend)**:
In another terminal, navigate to the `frontend/` directory and run:
```bash
cd frontend
npm run dev
```
The Vite development server will launch at `http://localhost:5173`. 
*Thanks to the pre-configured proxy inside `vite.config.js`, all `/api` requests will automatically redirect to the backend.*

---

## 📖 API Documentation

All request payloads are expected in standard JSON. Token requests require the `Authorization: Bearer <JWT_TOKEN>` header.

### 👤 Authentication
- `POST /api/auth/register` (Public): Create a new user account.
  - Body: `{ "username": "...", "email": "...", "password": "...", "avatar": "..." }`
- `POST /api/auth/login` (Public): Log in and retrieve the authorization token.
  - Body: `{ "email": "...", "password": "..." }`
- `GET /api/auth/me` (Protected): Get the current user profile.

### 📝 Blog Articles
- `GET /api/posts` (Public): Fetch all articles.
  - Supports query filters: `?search=react` (full text search) or `?tag=tutorial` or `?authorId=xyz`
- `GET /api/posts/:id` (Public): Fetch details for a specific article.
- `POST /api/posts` (Protected): Publish a new article.
  - Body: `{ "title": "...", "content": "...", "coverImage": "...", "tags": "react, design" }`
- `PUT /api/posts/:id` (Protected): Update an article (Author ownership checked).
- `DELETE /api/posts/:id` (Protected): Delete an article and cascade delete all its comments.

### 💬 Discussion Comments
- `GET /api/comments/post/:postId` (Public): Fetch all comments for a post in chronological order.
- `POST /api/comments` (Protected): Add a comment to an article.
  - Body: `{ "postId": "...", "content": "..." }`
- `DELETE /api/comments/:id` (Protected): Remove a comment (Authorized to comment authors & post author/moderators).

---

## ☁️ Vercel Deployment Instructions

Deploy the entire stack as a single repository on Vercel with zero server maintenance.

1. Open your Vercel Dashboard and click **Add New Project**.
2. Import this repository.
3. Configure the following **Environment Variables** in the Vercel Settings:
   - `MONGODB_URI` (Set this to your MongoDB Atlas connection string).
   - `JWT_SECRET` (A strong random string for security).
4. Keep the root directory unchanged. Vercel automatically detects the root `vercel.json` routing configuration:
   - It compiles and deploys the static React build using `cd frontend && npm run build` (outputs to `frontend/dist`).
   - It routes and executes the backend inside `api/index.js` as an instant serverless Express handler.
5. Click **Deploy**! 🚀
