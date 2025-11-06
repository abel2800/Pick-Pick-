# Pick Pick - Ride Hailing App for Ethiopia 🚗

A modern, full-stack ride-hailing application built for Ethiopia, featuring real-time ride matching, multiple payment methods, and a seamless user experience across web and mobile platforms.

## 🚀 Features

- **Real-time Ride Matching**: Socket.IO powered real-time driver-rider matching
- **Multiple Ride Types**: Standard, Executive, and Motorcycle options
- **Payment Integration**: Support for Telebirr, CBE, and Cash payments
- **Live Tracking**: Real-time location tracking for rides
- **User Roles**: Separate interfaces for Customers, Drivers, and Admins
- **Google Maps Integration**: Location services and route calculation
- **JWT Authentication**: Secure authentication with refresh tokens
- **Responsive Design**: Modern UI with Tailwind CSS

## 📁 Project Structure

```
Pick-Pick/
├── backend/          # NestJS Backend API
├── frontend/         # Next.js Web Application
└── mobile/          # Android Mobile App (Kotlin)
```

## 🛠️ Tech Stack

### Backend
- **Framework**: NestJS
- **Database**: SQLite (Prisma ORM)
- **Authentication**: JWT (Passport.js)
- **Real-time**: Socket.IO
- **Payment**: Custom adapters for Telebirr, CBE, Mock

### Frontend
- **Framework**: Next.js 14
- **UI Library**: React 18
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Data Fetching**: TanStack Query
- **Real-time**: Socket.IO Client

### Mobile
- **Platform**: Android
- **Language**: Kotlin
- **Architecture**: MVVM

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Git
- Android Studio (for mobile development)

## 🔧 Installation & Setup

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Generate Prisma Client:
```bash
npm run prisma:generate
```

4. Setup database:
```bash
npm run prisma:push
```

5. (Optional) Seed the database with sample data:
```bash
npm run prisma:seed
```

6. Create a `.env` file in the backend directory:
```env
PORT=3001
JWT_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-here
FRONTEND_URL=http://localhost:3000
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

7. Start the development server:
```bash
npm run dev
```

The backend will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file (optional):
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

### Mobile Setup

1. Open Android Studio
2. Open the `mobile` directory as a project
3. Sync Gradle files
4. Run on an emulator or connected device

## 🗄️ Database Schema

The application uses Prisma with SQLite. Key models include:

- **User**: Customers and Drivers
- **Ride**: Ride requests and status tracking
- **Payment**: Payment records
- **Vehicle**: Driver vehicle information
- **Profile**: User profiles with ratings

## 🔐 Authentication

The app uses JWT-based authentication:

- **Access Token**: Short-lived (15 minutes)
- **Refresh Token**: Long-lived (7 days)
- **Protected Routes**: Use JWT Auth Guard

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Rides
- `POST /api/rides` - Create ride request
- `GET /api/rides` - Get user rides
- `GET /api/rides/:id` - Get ride details
- `POST /api/rides/:id/accept` - Accept ride (driver)
- `POST /api/rides/:id/start` - Start ride
- `POST /api/rides/:id/complete` - Complete ride
- `POST /api/rides/:id/cancel` - Cancel ride

### Drivers
- `GET /api/drivers` - Get all drivers
- `GET /api/drivers/:id/profile` - Get driver profile
- `PATCH /api/drivers/:id/status` - Update driver status

### Payments
- `POST /api/payments` - Create payment
- `POST /api/payments/process` - Process payment
- `GET /api/payments/:id` - Get payment details

## 🧪 Sample Credentials

After seeding the database, you can use these test accounts:

### Admin
- Email: `admin@pickpick.app`
- Password: `admin123`

### Drivers
- Email: `driver1@pickpick.app`
- Password: `driver123`
- Email: `driver2@pickpick.app`
- Password: `driver123`

### Riders
- Email: `rider1@pickpick.app`
- Password: `rider123`
- Email: `rider2@pickpick.app`
- Password: `rider123`

## 🚦 Running the Application

1. **Start Backend** (Terminal 1):
```bash
cd backend
npm run dev
```

2. **Start Frontend** (Terminal 2):
```bash
cd frontend
npm run dev
```

3. **Access the Application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - API Health Check: http://localhost:3001/api/health

## 📝 Available Scripts

### Backend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start:prod` - Start production server
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:push` - Push schema to database
- `npm run prisma:seed` - Seed database

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🔒 Environment Variables

### Backend (.env)
```env
PORT=3001
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
FRONTEND_URL=http://localhost:3000
GOOGLE_MAPS_API_KEY=your-api-key
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-api-key
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is private and proprietary.

## 👥 Authors

- **Pick Pick Team**

## 🙏 Acknowledgments

- NestJS community
- Next.js team
- Prisma team
- All contributors

---

**Note**: This is a development version. For production deployment, ensure proper security configurations, environment variables, and database setup.

