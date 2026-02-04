# Admin Dashboard - Analytics & Reporting (MEAN)

# Image - https://drive.google.com/drive/folders/1Tpxk01KrbPkjKNXmHZK9xG9Ohr2dfuQj?usp=drive_link

A role-based admin dashboard built with **Angular 17** + **Node/Express** + **MongoDB**.  
It includes authentication, user management, and a full analytics suite with charts, KPI cards, and a revenue breakdown view.

## What This Project Does

- Secure login with JWT
- Role-based access (Admin / User)
- Dashboard with KPIs, trends, and charts
- Analytics page with charts and revenue breakdown
- User management (Admin only)
- Responsive UI

## Tech Stack

- Frontend: Angular 17 + Chart.js
- Backend: Node.js + Express.js
- Database: MongoDB (local or Atlas)
- Auth: JWT

## Project Structure

```
Admin-dashboard/
  backend/      # Express API, MongoDB models, auth
  frontend/     # Angular app
```

## Prerequisites

- Node.js >= 18
- npm >= 9
- MongoDB (local) or MongoDB Atlas
- Angular CLI 17 (`npm i -g @angular/cli`) or use `npx`

## Backend Setup

1. Install dependencies:
   ```powershell
   cd backend
   npm install
   ```
2. Create `.env` in `backend/`:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/admin-dashboard
   JWT_SECRET=replace_with_a_long_random_string
   JWT_EXPIRE=7d
   CLIENT_URL=http://localhost:4200
   PORT=3000
   NODE_ENV=development
   ```
3. Run the backend:
   ```powershell
   npm run dev
   ```

The server runs at `http://localhost:3000`.

### Seed Users

When the backend starts, it seeds demo users if the DB is empty:

- Admin: `admin@admin.com` / `admin123`
- User: `user@user.com` / `user123`

## Frontend Setup

1. Install dependencies:
   ```powershell
   cd frontend
   npm install
   ```
2. Run the frontend:
   ```powershell
   npm start
   ```

The app runs at `http://localhost:4200`.

## Analytics Page - How It Works

The analytics UI pulls data from the backend `/api/analytics/*` endpoints:

- `GET /api/analytics/dashboard`
  - Returns KPIs, trends, and recent activity (used for overview cards and quick charts).
- `GET /api/analytics/sales?period=30`
  - Sales + revenue time series (used in the Sales/Revenue chart).
- `GET /api/analytics/users?period=90`
  - Active users + new signups (used in the User Growth chart).
- `GET /api/analytics/revenue?period=30`
  - Revenue timeline + **breakdown** (used for conversion and breakdown donut).
- `GET /api/analytics/monthly?months=12`
  - Aggregated monthly stats (used for Monthly Revenue chart and table).

### Revenue Breakdown Logic (Important)

Currently the breakdown is **sample logic**:

```js
products: 60%
services: 25%
subscriptions: 15%
```

These percentages are derived from total revenue for demo purposes.  
If you want real categories, you’ll need to store product/service/subscription types and aggregate from an orders collection.

## How to Visualize the Breakdown

The breakdown is displayed as:

- Doughnut chart (Products / Services / Subscriptions)
- List view with formatted totals next to each segment

In the UI, this is rendered in:

- `frontend/src/app/components/analytics/analytics.component.html`
- `frontend/src/app/components/analytics/analytics.component.ts`
