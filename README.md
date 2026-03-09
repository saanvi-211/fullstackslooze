# Slooze Full-Stack Challenge - Food Ordering App

## Tech Stack
- **Backend**: NestJS · GraphQL · Prisma · SQLite
- **Frontend**: Next.js · TypeScript · Tailwind CSS · Apollo Client
- **Auth**: JWT + Role-Based Access Control (RBAC) + Re-BAC (country-scoped)

## Quick Start

### Backend
```bash
cd backend
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```
GraphQL Playground: http://localhost:3001/graphql

### Frontend
```bash
cd frontend
npm install
npm run dev
```
App: http://localhost:3000

## Test Accounts

| Role    | Country | Email                    | Password   |
|---------|---------|--------------------------|------------|
| Admin   | India   | admin@slooze.in          | password   |
| Admin   | America | admin@slooze.us          | password   |
| Manager | India   | manager@slooze.in        | password   |
| Manager | America | manager@slooze.us        | password   |
| Member  | India   | member@slooze.in         | password   |
| Member  | America | member@slooze.us         | password   |

## Features
- Role-based access (Admin / Manager / Member)
- Country-scoped Re-BAC (users only see restaurants in their country)
- JWT authentication
- Full order lifecycle (create, view, cancel)
- Payment method management (Admin only)
- GraphQL API with Apollo Client
