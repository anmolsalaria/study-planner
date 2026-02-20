# 📚 AI Study Planner & Focus Tracker

A full-stack MERN application for planning your studies, tracking focus sessions, maintaining streaks, and generating AI-powered study plans.

![Node.js](https://img.shields.io/badge/Node.js-v18+-green.svg)
![React](https://img.shields.io/badge/React-v19-blue.svg)
![MongoDB](https://img.shields.io/badge/MongoDB-v6+-green.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## ✨ Features

### 🔐 Authentication
- User registration and login with JWT
- Secure password hashing with bcryptjs
- Protected routes and persistent sessions

### 📋 Study Plans
- Create, read, update, and delete study plans
- Track subjects, topics, and target dates
- Mark plans as completed or in-progress
- Filter and organize your study materials

### ⏱️ Focus Sessions
- Timer-based focus sessions (Pomodoro-style)
- Pause, resume, and end sessions
- Track session duration and subject studied
- View session history and statistics

### 🔥 Streaks
- Daily streak tracking for consistent studying
- Automatic streak calculation
- Motivational streak display on dashboard

### 🤖 AI Study Plan Generator
- Generate personalized study plans using AI
- Input subjects, available hours, and exam dates
- Get structured day-by-day study schedules

### 📊 Dashboard
- Overview of all study activities
- Quick stats: total plans, focus time, current streak
- Recent activity feed
- Quick actions for common tasks

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js 5.x
- **Database**: MongoDB with Mongoose 9.x
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs 3.x
- **Environment**: dotenv

### Frontend
- **Framework**: React 19.x
- **Build Tool**: Vite 7.x
- **Routing**: React Router DOM 7.x
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Styling**: CSS with CSS Variables

## 📁 Project Structure

```
study_planner_mern/
├── backend/
│   ├── server.js              # Entry point
│   ├── package.json
│   ├── .env                   # Environment variables
│   └── src/
│       ├── app.js             # Express configuration
│       ├── config/
│       │   └── db.js          # MongoDB connection
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── studyPlanController.js
│       │   ├── focusController.js
│       │   └── aiController.js
│       ├── models/
│       │   ├── User.js
│       │   ├── StudyPlan.js
│       │   ├── FocusSession.js
│       │   └── Streak.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── studyPlanRoutes.js
│       │   ├── focusRoutes.js
│       │   └── aiRoutes.js
│       ├── middlewares/
│       │   ├── authMiddleware.js
│       │   └── errorMiddleware.js
│       └── utils/
│           ├── jwtHelper.js
│           └── streakHelper.js
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── .env
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── App.css
        ├── index.css
        ├── context/
        │   └── AuthContext.jsx
        ├── services/
        │   ├── api.js
        │   ├── authService.js
        │   ├── studyPlanService.js
        │   ├── focusService.js
        │   └── aiService.js
        ├── components/
        │   ├── Button.jsx
        │   ├── Input.jsx
        │   ├── Card.jsx
        │   ├── Modal.jsx
        │   ├── Navbar.jsx
        │   ├── Loader.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── auth/
            ├── dashboard/
            ├── study-plans/
            ├── focus/
            └── ai-planner/
```

## 🚀 Getting Started

### Prerequisites
- Node.js v18 or higher
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/anmolsalaria/study-planner.git
   cd study-planner
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   ```

3. **Configure Backend Environment**
   
   Create a `.env` file in the `backend` directory:
   ```env
   NODE_ENV=development
   PORT=5001
   MONGODB_URI=mongodb://localhost:27017/study_planner
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=30d
   CORS_ORIGIN=http://localhost:5173
   ```

4. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   ```

5. **Configure Frontend Environment**
   
   Create a `.env` file in the `frontend` directory:
   ```env
   VITE_API_URL=http://localhost:5001/api
   ```

### Running the Application

1. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```

2. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   # or
   node server.js
   ```
   Backend runs at: http://localhost:5001

3. **Start Frontend Development Server**
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend runs at: http://localhost:5173

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |

### Study Plans
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/study-plans` | Get all plans |
| POST | `/api/study-plans` | Create a plan |
| GET | `/api/study-plans/:id` | Get single plan |
| PUT | `/api/study-plans/:id` | Update a plan |
| DELETE | `/api/study-plans/:id` | Delete a plan |

### Focus Sessions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/focus` | Get all sessions |
| POST | `/api/focus/start` | Start a session |
| PUT | `/api/focus/:id/pause` | Pause a session |
| PUT | `/api/focus/:id/resume` | Resume a session |
| PUT | `/api/focus/:id/end` | End a session |
| GET | `/api/focus/stats` | Get focus statistics |
| GET | `/api/focus/streak` | Get streak info |

### AI Planner
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/generate-plan` | Generate AI study plan |

### Health Check
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | API health status |

## 🔒 Environment Variables

### Backend
| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `5001` |
| `MONGODB_URI` | MongoDB connection string | - |
| `JWT_SECRET` | JWT signing secret | - |
| `JWT_EXPIRE` | JWT expiration time | `30d` |
| `CORS_ORIGIN` | Allowed CORS origin | `*` |

### Frontend
| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:5001/api` |

## 🎨 Screenshots

### Login Page
Clean and intuitive authentication interface with email and password validation.

### Dashboard
Overview of study plans, focus time, and streak information at a glance.

### Study Plans
Manage all your study plans with create, edit, and delete functionality.

### Focus Timer
Pomodoro-style focus sessions with pause, resume, and end controls.

### AI Planner
Generate personalized study plans by entering subjects and available time.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Anmol Salaria**
- GitHub: [@anmolsalaria](https://github.com/anmolsalaria)

## 🙏 Acknowledgments

- React team for the amazing framework
- MongoDB team for the flexible database
- All open-source contributors

---

Made with ❤️ for students everywhere
