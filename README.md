# Pokémon App

A full-stack Pokémon application built with NestJS (backend) and React + TypeScript (frontend). This app allows Pokémon trainers to browse, search, and view detailed information about Pokémon.

## 🚀 Features

-   **Authentication**: Secure JWT-based login system
-   **Pokémon List**: Browse Pokémon with infinite scroll pagination
-   **Search**: Search by name or Pokémon number (ID)
-   **Sorting**: Sort by name or number
-   **Pokémon Details**: View detailed information including stats, abilities, and descriptions
-   **Responsive Design**: Mobile-first, fully responsive UI
-   **PWA Support**: Progressive Web App capabilities

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

-   **Node.js** (v18 or higher)
-   **npm** (v9 or higher) or **yarn**
-   **Git**

## 🏗️ Project Structure

```
pokemon/
├── backend/          # NestJS backend API
│   ├── src/
│   │   ├── auth/     # Authentication module
│   │   └── pokemons/ # Pokémon module
│   └── test/         # E2E tests
│
└── frontend/         # React + TypeScript frontend
    ├── src/
    │   ├── features/ # Feature modules
    │   ├── services/ # API services
    │   └── stores/   # State management
    └── public/       # Static assets
```

## 🔧 Installation

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

## 🚀 Running the Application

### Backend (NestJS)

The backend runs on **port 3000** by default.

#### Development Mode

```bash
cd backend
npm run start:dev
```

The API will be available at `http://localhost:3000`

#### Production Mode

```bash
cd backend
npm run build
npm run start:prod
```

### Frontend (React)

The frontend runs on **port 3001** by default.

#### Development Mode

```bash
cd frontend
npm run dev
```

The application will be available at `http://localhost:3001`

#### Production Build

```bash
cd frontend
npm run build
npm run preview
```

## 🔐 Default Credentials

For testing purposes, use these credentials to log in:

-   **Username**: `admin`
-   **Password**: `admin`

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run unit tests
npm run test

# Run e2e tests
npm run test:e2e

# Run tests with coverage
npm run test:cov
```

### Frontend Tests

```bash
cd frontend

# Run tests
npm run test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## 📡 API Endpoints

### Authentication

-   `POST /auth/login` - Login and get JWT token

### Pokémon

-   `GET /pokemons` - Get paginated list of Pokémon

    -   Query parameters:
        -   `limit` (default: 20) - Number of results per page
        -   `offset` (default: 0) - Pagination offset
        -   `search` - Search term (name or number)
        -   `sort` - Sort by `name` or `number` (default: `number`)
        -   `order` - Sort order `asc` or `desc` (default: `asc`)

-   `GET /pokemons/:id` - Get Pokémon details by ID or name

## 🎨 Tech Stack

### Backend

-   **NestJS** - Progressive Node.js framework
-   **TypeScript** - Type-safe JavaScript
-   **JWT** - Authentication
-   **Axios** - HTTP client
-   **Cache Manager** - Response caching
-   **Jest** - Testing framework

### Frontend

-   **React 18** - UI library
-   **TypeScript** - Type-safe JavaScript
-   **Vite** - Build tool
-   **React Router v7** - Routing
-   **TanStack Query** - Data fetching & caching
-   **Zustand** - State management
-   **Tailwind CSS** - Styling
-   **Vitest** - Testing framework
-   **MSW** - API mocking for tests

## 🔍 Search Functionality

The search feature adapts based on the selected sort option:

-   **Sort by Number**: When searching, you can use:

    -   `#004` - Searches for Pokémon with ID 4
    -   `004` - Searches for Pokémon with ID 4
    -   `4` - Searches for Pokémon with ID 4

-   **Sort by Name**: Searches by Pokémon name (case-insensitive)

## 📝 Environment Variables

### Backend

No environment variables are required for basic setup. The backend uses default configurations.

### Frontend

Create a `.env` file in the `frontend` directory (optional):

```env
VITE_API_URL=http://localhost:3000
```

If not set, it defaults to `http://localhost:3000`

## 🛠️ Development Scripts

### Backend

-   `npm run start` - Start the application
-   `npm run start:dev` - Start in watch mode
-   `npm run start:debug` - Start in debug mode
-   `npm run build` - Build for production
-   `npm run lint` - Run ESLint

### Frontend

-   `npm run dev` - Start development server
-   `npm run build` - Build for production
-   `npm run preview` - Preview production build
-   `npm run lint` - Run ESLint
-   `npm run test` - Run tests

## 📦 Building for Production

### Backend

```bash
cd backend
npm run build
npm run start:prod
```

### Frontend

```bash
cd frontend
npm run build
```

The production build will be in the `frontend/dist` directory.
