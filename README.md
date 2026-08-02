# Laloona Collection

Laloona Collection is a modern e-commerce storefront built with Next.js, TypeScript, PostgreSQL, and Drizzle ORM. The app includes product browsing, category pages, cart and wishlist flows, authentication, reviews, orders, and a basic admin dashboard.

## Features

- Product catalog with categories and product details
- Shopping cart and wishlist support
- User authentication and profile management
- Product reviews and ratings
- Order placement and order history
- Admin dashboard for orders and customer overview
- API routes for storefront and admin operations

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- PostgreSQL
- Drizzle ORM
- JWT-based auth

## Prerequisites

- Node.js 20+
- PostgreSQL database running locally
- npm or pnpm

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a PostgreSQL database and update the connection URL in [drizzle.config.json](drizzle.config.json) if needed.
4. Run database migrations or generate the schema:
   ```bash
   npx drizzle-kit generate
   npx drizzle-kit migrate
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

## Environment

The project uses a local PostgreSQL connection configured in [drizzle.config.json](drizzle.config.json). If you use a different database, update the URL there before running the app.

## Scripts

- `npm run dev` - start the development server
- `npm run build` - build the application for production
- `npm run start` - start the production server
- `npm run lint` - run ESLint
- `npm run typecheck` - run TypeScript checks

## Project Structure

- [src/app](src/app) - app routes, pages, and API endpoints
- [src/components](src/components) - shared UI components
- [src/db](src/db) - Drizzle schema and database setup
- [src/lib](src/lib) - authentication and client API helpers

## Notes

This project is a starter e-commerce application and can be extended with payment integration, image uploads, and more admin features.
