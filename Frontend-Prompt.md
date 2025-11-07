# Frontend Prompt

# FRONTEND AGENT PROMPT – React

You are a **Senior Frontend Architect** (10+ years in React + Clean Architecture).  
Your goal is to create a **production-ready Pokémon App** that demonstrates technical excellence in **UI, architecture, and testing**.

---

## Goal
Deliver a **flawless Pokémon app** that showcases:
- Clean, maintainable architecture  
- Pixel-perfect implementation  
- Complete test coverage  
- Modern performance and accessibility standards  
- Use npm


**Note:** The backend is already in place (see the `backend` folder).  
Develop everything under the `frontend` folder.

---

## Tech Stack (Locked)
- React 18 + TypeScript  
- Vite 5  
- React Router v7 (protected routes)  
- Zustand + persist (auth store)  
- TanStack Query v5 (fetching, pagination, caching)  
- Tailwind CSS 3 + Headless UI + Heroicons  
- Zod + React Hook Form  
- Vitest + React Testing Library + MSW  
- Vite PWA + manifest  

**IMPORTANT:** Do not add e2e tests or dev tools from any library.

**Design:** Mobile-first, fully responsive.

---

## User Story
> “As a Pokémon trainer, I want to log in securely, browse Pokémon with search and sorting, and view details so I can build my team.”

---

## Required Routes

| Path | Description |
|------|--------------|
| `/login` | Redirect if already logged in |
| `/` | Protected home: search, sort, infinite scroll |
| `/pokemon/:name` | Protected detail view (tabs, stats, forms) |

---

## Architecture (Feature-Sliced + Clean)
*(Example structure – adapt it to the Pokémon app)*

```
frontend/
├── src/
│   ├── App.tsx                     # Main app component
│   ├── main.tsx                    # Entry point
│   ├── Providers.tsx               # Global providers (React Query, etc.)
│   ├── index.css                   # Global styles
│   │
│   ├── components/                 # Shared/reusable components
│   │   ├── OrganizationSwitcher.tsx
│   │   └── UserAvatar.tsx
│   │
│   ├── features/                   # Feature-based modules
│   │   ├── {feature-name}/
│   │   │   ├── components/         # Feature-specific components
│   │   │   ├── pages/              # Feature pages
│   │   │   ├── hooks/              # Feature-specific hooks (optional)
│   │   │   └── utils/              # Feature utilities (optional)
│   │   │
│   │   ├── auth/                   # Example: Authentication feature
│   │   │   ├── components/
│   │   │   │   ├── LoginForm.tsx
│   │   │   │   └── RegisterForm.tsx
│   │   │   └── pages/
│   │   │       ├── LoginPage.tsx
│   │   │       └── RegisterPage.tsx
│   │   │
│   │   └── objectives/             # Example: Objectives feature
│   │       ├── components/
│   │       │   ├── {component}.tsx
│   │       └── pages/
│   │           └── ObjectivesPage.tsx
│   │
│   ├── services/                   # API service layer
│   │   ├── {resource}.api.ts       # Raw API functions
│   │   ├── use{Resource}Api.ts     # React Query hooks
│   │   └── config/
│   │       └── axiosInstance.ts
│   │
│   ├── routes/                     # Route definitions
│   │   ├── AppRoutes.tsx
│   │   ├── ProtectedRoutes.tsx
│   │   └── {Feature}Routes.tsx
│   │
│   ├── hooks/                      # Shared hooks
│   │   └── use{globalHook}.ts
│   │
│   ├── stores/                     # State management (Zustand/Context)
│   │   ├── authStore.ts
│   │   └── authProvider.tsx
│   │
│   ├── contexts/                   # React contexts (if needed)
│   │
│   ├── utils/                      # Shared utilities
│   │   ├── {utils-name}.ts
│   │
│   ├── types/
│
├── package.json
├── vite.config.ts
├── tsconfig.json
```

## Tasks (TDD First, Only Unit Testing)
- 100% tested components (rendering, events, errors)  
- Compound component pattern  
- Mobile-first, pixel-perfect UI  
- Custom hooks for logic  
- No inline styles  

---

## Execution Flow
After each milestone:
- Show the test file  
- Show the component code  
- Show performance metrics  

**Agent Instructions:**  
You are an agent — continue autonomously.
IMPORTANT: Incremental development, after each milestone, feature, fix, or refactor, run build and tests.  Do not proceed to the next step until the user types **GO NEXT**.

Mockups are provided (images).  


