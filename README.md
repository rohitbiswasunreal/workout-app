# Workout Tracking App

A production-ready, full-stack workout and weight tracking application built with Next.js 14, Prisma, and Tailwind CSS.

## Features

- **Authentication**: Secure username/password login with HTTP-only session cookies.
- **Dynamic Workouts**: Automated 5-day rotating workout schedule based on account creation date.
- **Progress Tracking**: Log daily weight and visualize progress with charts.
- **Dashboard**: Minimalist dark-mode UI with stats, calendar, and workout management.
- **Calendar**: Monthly grid view showing completed workouts and logged weight.

## Tech Stack

- **Framework**: Next.js 14 (App Router, Server Actions)
- **Database**: SQLite (Dev) / PostgreSQL (Prod) via Prisma ORM
- **Styling**: Tailwind CSS (Dark Mode Enforced)
- **Validation**: Zod
- **Charts**: Recharts
- **Date Handling**: date-fns

## Project Structure

```
src/
├── app/
│   ├── (dashboard)/      # Protected routes (Dashboard, Layout)
│   ├── login/            # Login page
│   ├── register/         # Register page
│   ├── actions.ts        # Server Actions (Auth, Logging)
│   └── globals.css       # Global styles (Tailwind)
├── components/
│   ├── ui/               # Reusable UI components (Button, Card, Input)
│   ├── AuthForm.tsx      # Login/Register form
│   ├── CalendarView.tsx  # Monthly calendar component
│   ├── OnboardingForm.tsx# Initial weight setup
│   ├── StatsOverview.tsx # Dashboard stats cards
│   ├── WeightChart.tsx   # Weight progress chart
│   └── WorkoutView.tsx   # Today's workout display
└── lib/
    ├── auth.ts           # Session management & hashing
    ├── db.ts             # Prisma client singleton
    ├── utils.ts          # Class merging utility
    └── workouts.ts       # Workout rotation logic
```

## Setup Instructions

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Environment Setup**:
    - The project uses SQLite by default for development (`dev.db`).
    - `DATABASE_URL="file:./dev.db"` is set in `.env`.

3.  **Database Migration**:
    ```bash
    npx prisma migrate dev --name init
    ```

4.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000).

## Deployment (Vercel)

1.  **Push to GitHub**: Commit your code to a repository.
2.  **Import to Vercel**: Connect your GitHub repo in Vercel.
3.  **Configure Database**:
    - Use Vercel Postgres or an external provider (Supabase, Neon).
    - Update `DATABASE_URL` in Vercel Environment Variables.
    - **Important**: For Postgres, update `prisma/schema.prisma` provider to `"postgresql"`.
4.  **Build Command**: Vercel handles `next build`.
5.  **Post-Install Command**: Add `npx prisma generate && npx prisma migrate deploy` to ensure DB schema is synced.
