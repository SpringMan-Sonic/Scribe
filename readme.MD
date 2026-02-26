# Scribe - Blog Platform

A production-ready full-stack blog platform built with NestJS, Next.js 15, PostgreSQL, and Prisma ORM.

---

## Live Links

- Frontend: https://your-frontend-url.vercel.app
- Backend API: https://your-backend-url.railway.app
- GitHub: https://github.com/your-username/your-repo

---

## Table of Contents

1. Tech Stack
2. Features
3. Project Structure
4. Setup Instructions
5. Architecture Decisions
6. Tradeoffs
7. What I Would Improve
8. How to Scale to 1 Million Users
9. API Reference
10. Deployment

---

## Tech Stack

Backend
- NestJS 10 with TypeScript in strict mode
- Prisma 5 as the ORM
- PostgreSQL as the database
- JWT for authentication
- bcrypt for password hashing
- NestJS Throttler for rate limiting

Frontend
- Next.js 15 with App Router
- TypeScript
- SWR for data fetching and caching
- CSS Modules for scoped styling

---

## Features

- User registration and login with JWT authentication
- Password hashing with bcrypt at cost factor 12
- Create, edit, delete, and publish or unpublish blog posts
- Auto-generated unique slugs derived from blog titles
- Public feed with pagination sorted by newest first
- Like and unlike posts with optimistic UI updates that revert on failure
- Comments system that updates without a full page reload
- Protected dashboard routes that redirect unauthenticated users
- Rate limiting applied globally with stricter limits on auth endpoints
- Zero N+1 queries on the feed using Prisma count aggregation

---

## Project Structure

```
Scribe/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── auth/
│   │   │   ├── dto/
│   │   │   │   └── auth.dto.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── jwt.strategy.ts
│   │   ├── blogs/
│   │   │   ├── dto/
│   │   │   │   └── blog.dto.ts
│   │   │   ├── blogs.controller.ts
│   │   │   ├── blogs.module.ts
│   │   │   └── blogs.service.ts
│   │   ├── prisma/
│   │   │   ├── prisma.module.ts
│   │   │   └── prisma.service.ts
│   │   ├── public/
│   │   │   ├── public.controller.ts
│   │   │   ├── public.module.ts
│   │   │   └── public.service.ts
│   │   ├── users/
│   │   │   └── users.module.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── .env
│   ├── nest-cli.json
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── .env.local
    ├── next.config.mjs
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── app/
        │   ├── blog/[slug]/
        │   │   ├── blog.module.css
        │   │   └── page.tsx
        │   ├── dashboard/
        │   │   ├── edit/[id]/
        │   │   │   └── page.tsx
        │   │   ├── new/
        │   │   │   └── page.tsx
        │   │   ├── dashboard.module.css
        │   │   └── page.tsx
        │   ├── feed/
        │   │   ├── feed.module.css
        │   │   └── page.tsx
        │   ├── login/
        │   │   └── page.tsx
        │   ├── register/
        │   │   └── page.tsx
        │   ├── auth.module.css
        │   ├── globals.css
        │   ├── layout.tsx
        │   ├── page.module.css
        │   └── page.tsx
        ├── components/
        │   ├── BlogCard.module.css
        │   ├── BlogCard.tsx
        │   ├── BlogEditor.tsx
        │   ├── CommentItem.module.css
        │   ├── CommentItem.tsx
        │   ├── editor.module.css
        │   ├── LikeButton.module.css
        │   ├── LikeButton.tsx
        │   ├── Navbar.module.css
        │   └── Navbar.tsx
        └── lib/
            ├── api.ts
            └── auth-context.tsx
```

---

## Setup Instructions

### Prerequisites

- Node.js v20 or higher
- PostgreSQL 15 or higher
- npm

### Step 1 - Create the Database

```bash
psql -U postgres
```

```sql
CREATE DATABASE blogdb;
CREATE USER bloguser WITH PASSWORD 'blogpassword';
GRANT ALL PRIVILEGES ON DATABASE blogdb TO bloguser;
\q
```

### Step 2 - Backend

```bash
cd backend
npm install
```

Fill in the .env file:

```
DATABASE_URL="postgresql://bloguser:blogpassword@localhost:5432/blogdb"
JWT_SECRET="generate-a-strong-secret-and-paste-here"
FRONTEND_URL="http://localhost:3000"
PORT=3001
```

Generate a JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Run migrations and start:

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run start:dev
```

Backend runs at http://localhost:3001

### Step 3 - Frontend

```bash
cd frontend
npm install
```

Create .env.local:

```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Start:

```bash
npm run dev
```

Frontend runs at http://localhost:3000

---

## Architecture Decisions

### Why NestJS

NestJS was chosen because it enforces a modular structure out of the box. Each domain — auth, blogs, public — lives in its own module with a clear boundary between the HTTP layer (controller), business logic (service), and data access (Prisma). This makes the codebase predictable to navigate and easy to extend. The dependency injection system also makes unit testing straightforward by allowing services to be swapped with mocks.

### Why Prisma

Prisma provides a fully typed query builder that eliminates an entire class of runtime errors caused by raw SQL typos or incorrect column names. The schema file acts as a single source of truth for the database structure, migrations, and the generated TypeScript client. The built-in relation loading and count aggregation was specifically useful for the feed endpoint, where author info, like count, and comment count all need to be fetched together without triggering N+1 queries.

### Module Design

The backend is split into four modules. The auth module handles registration, login, JWT signing, and the Passport strategy. The blogs module handles all authenticated operations including CRUD, likes, and comments. The public module exposes unauthenticated endpoints for the feed and individual blog pages. The prisma module is marked as global so the PrismaService does not need to be imported repeatedly across every feature module.

This separation means changes to how blogs are fetched publicly do not risk affecting the authenticated dashboard logic, and vice versa.

### Authentication Approach

JWT was chosen over session-based auth because it is stateless. The server does not need to maintain any session store, which means every NestJS instance can verify any token independently. This is a prerequisite for horizontal scaling. Tokens are signed with a secret stored in the environment variable and expire after seven days.

Passwords are hashed with bcrypt at a cost factor of 12, which is high enough to resist brute force attacks while remaining fast enough not to affect perceived performance at low traffic.

The JWT guard is applied at the controller level rather than globally, so public endpoints are explicitly unprotected by design rather than accidentally.

### Owner Verification

Every mutation endpoint checks that the requesting user owns the resource before performing the operation. This check happens before the database write. If the user does not own the blog, the endpoint returns 403 Forbidden rather than 404 Not Found. Returning 404 on unauthorized access would reveal whether a resource exists to users who should not know that.

### Feed Query Design

The public feed endpoint fetches paginated blogs with author info, like count, and comment count in a single Prisma query using the include and _count API. This means no matter how many blogs are on the page, only one database query runs. A naive implementation would issue a separate count query for every blog in the result set, which becomes a serious performance problem at scale.

### Rate Limiting

Rate limiting is applied globally as an app-level guard using NestJS Throttler. Every endpoint inherits a default limit. Authentication endpoints override this with a stricter limit of five requests per minute to limit brute force attempts on login and registration. Public feed endpoints have a medium limit to allow normal browsing while still protecting against scraping.

Because the throttler runs in-memory by default, it works per instance. This is fine for a single-server deployment but requires a Redis backend when running multiple instances, which is covered in the scaling section.

### Frontend API Abstraction

All HTTP calls live in a single file, lib/api.ts. Every function is fully typed with TypeScript interfaces for both inputs and responses. No page or component calls fetch directly. This means if the backend URL changes, the base URL changes in one place. If an endpoint changes shape, the TypeScript compiler flags every caller that needs to be updated.

### State Management

Authentication state is managed with React Context rather than a third-party state library. The token is stored in a cookie with a seven-day expiry. The user object is stored in localStorage so it can be restored on page load without an extra network request. The context exposes an isLoading flag that pages use to avoid flashing a redirect before the stored token has been read.

### Data Fetching with SWR

SWR was chosen over a manual fetch-in-useEffect approach because it handles caching, deduplication, revalidation on focus, and loading states automatically. The feed page uses keepPreviousData so the current page remains visible while the next page is loading, preventing a blank flash during pagination. After posting a comment, mutate is called to revalidate the comment list in place without a full page reload.

### Optimistic UI for Likes

When a user clicks the like button, the UI updates immediately before the server responds. If the server request fails, the state reverts to what it was before. This makes the interaction feel instant while remaining correct. The server response always overrides the optimistic count to stay in sync.

---

## Tradeoffs

### JWT in localStorage and Cookie vs HttpOnly Cookie Only

Storing the token in a cookie and the user in localStorage is simpler to set up across different origins, especially when the frontend and backend are on separate domains. The proper alternative is to store the token exclusively in an HttpOnly cookie, which JavaScript cannot read and is therefore immune to XSS attacks. This requires either same-origin deployment or a proxy setup, which adds deployment complexity. For a production system handling sensitive data this tradeoff should be revisited in favor of HttpOnly cookies.

### No Refresh Tokens

The current implementation uses a single long-lived JWT that expires after seven days. The more secure pattern is to issue a short-lived access token of fifteen minutes and a long-lived refresh token stored in an HttpOnly cookie. When the access token expires the client silently exchanges the refresh token for a new one. This was left out to keep the authentication flow simple given the scope and time constraints of this project.

### Client-Side Route Protection

Protected pages check for a token in a useEffect hook and redirect unauthenticated users to the login page. This means there is a brief moment where the page renders before the redirect fires. The correct approach is to use Next.js middleware to intercept requests at the edge before any page renders, but this requires the token to be in a cookie that the middleware can read, which ties back to the HttpOnly cookie tradeoff above.

### Plain Textarea Editor

The blog editor uses a plain HTML textarea rather than a rich text editor like Tiptap or Quill. This avoids the complexity of sanitizing HTML output to prevent stored XSS attacks, and keeps the bundle size small. The tradeoff is that writers cannot add formatting, images, or structure to their posts. For a real publishing platform this would be one of the first things to add.

### SWR over React Query

SWR was chosen because it has a smaller bundle size and a simpler API that covers the needs of this project. React Query provides more granular control over cache invalidation, background refetching strategies, and mutation state, which would be worth the added complexity in a larger application with more complex data dependencies.

### In-Memory Rate Limiting

The Throttler runs in process memory by default. This is correct for a single server but breaks down when multiple instances run behind a load balancer, because each instance has its own counter and a user could exceed the limit by routing requests to different instances. The fix is to back the throttler with Redis, as described in the scaling section.

---

## What I Would Improve

### Rich Text Editor

Replace the textarea with Tiptap configured to output sanitized HTML or markdown. The output would need to be sanitized on the backend using a library like DOMPurify before storage to prevent stored XSS.

### Refresh Token Rotation

Implement short-lived access tokens of fifteen minutes alongside long-lived refresh tokens stored in HttpOnly cookies. The refresh token endpoint would issue a new access token and rotate the refresh token on each use, invalidating the old one.

### Background Job Processing

When a blog is published, enqueue a background job using BullMQ backed by Redis to generate an AI summary and store it in the summary column. The HTTP response returns immediately and the summary appears once the job completes. This keeps publish latency low regardless of how long the summary generation takes.

### Full-Text Search

Add a tsvector column to the blogs table populated by a PostgreSQL trigger. Index it with a GIN index. Expose a search endpoint that queries this index. This allows fast keyword search across titles and content without an external search service.

### Image Uploads

Add support for cover images using presigned upload URLs to S3 or Cloudflare R2. The client requests a presigned URL from the backend, uploads directly to object storage, and then saves the resulting URL to the blog record. This keeps binary data out of the database and the backend.

### Server Side Rendering for Public Pages

Move the feed and individual blog pages to React Server Components so they are rendered on the server and delivered as HTML. This improves time to first contentful paint and makes the pages indexable by search engines without relying on client-side JavaScript execution.

### End-to-End Tests

Add a Playwright test suite covering the critical paths: registration, login, creating and publishing a blog, liking a post, and posting a comment. These tests would run in CI on every pull request.

---

## How to Scale to 1 Million Users

### Database Layer

The single biggest bottleneck at scale is the database. The first step is to add read replicas and route all read queries, which represent the vast majority of traffic on a blog platform, to the replicas. Only writes go to the primary. Prisma supports multiple data source connections, making this routing possible at the application level.

Connection pooling is essential. PostgreSQL has a hard limit on the number of simultaneous connections. With multiple application instances each holding a connection pool, that limit is reached quickly. PgBouncer or Prisma Accelerate sits between the application and the database and multiplexes many application connections over a smaller number of actual database connections.

The blogs and comments tables will grow very large. Partitioning these tables by the createdAt column, for example one partition per month, keeps indexes small and queries fast because PostgreSQL only needs to scan the relevant partition rather than the entire table.

A materialized view of the public feed, refreshed asynchronously when a blog is published or unpublished, allows the feed query to hit a pre-computed result set rather than recalculating pagination, counts, and joins on every request.

### Caching Layer

Redis sits between the application and the database for frequently read data that changes infrequently. The public feed response is cached in Redis with a TTL of thirty seconds. When a blog is published or unpublished, the cache is invalidated. Individual published blog pages are cached at the CDN edge using Next.js Incremental Static Regeneration with a revalidation interval, so most blog traffic never reaches the origin server.

Like counts are a particular challenge because a popular post can create a hot row in the database where many concurrent writes hit the same record. The solution is to store like counts in Redis and flush them to PostgreSQL in batches every few seconds. This converts many small writes into occasional bulk updates.

### Application Layer

Because JWT authentication is stateless, NestJS instances do not share any session state. This means horizontal scaling behind a load balancer requires no coordination between instances. Any instance can verify any token.

Rate limiting must be moved from in-process memory to Redis when running multiple instances. The Redis-backed throttler shares counters across all instances so the limits are enforced correctly regardless of which instance handles the request.

Publish events should be decoupled from the HTTP request using a message queue such as BullMQ backed by Redis. When a blog is published, the controller enqueues a job and returns immediately. Workers running in separate processes consume the job and perform tasks like generating summaries, sending notifications, or invalidating caches. This keeps API response times consistent regardless of what downstream work needs to happen.

### Infrastructure Layer

Containerize the NestJS backend with Docker and deploy on Kubernetes or a managed container platform. Configure horizontal pod autoscaling to add instances when CPU or request latency exceeds a threshold and remove them when load drops.

Separate the read-heavy public API from the write-heavy private API into independent services. The public feed and blog pages receive far more traffic than the dashboard. Splitting them allows each to scale independently, so you are not paying to run extra write-capable instances just to handle read traffic.

Structured logging using Pino should feed into a centralized log aggregation system. Distributed tracing using OpenTelemetry should instrument every service so slow database queries, cache misses, and downstream failures can be identified quickly. Alerting should be configured on error rate, p99 latency, and database connection pool saturation.

At one million users, database query performance becomes the dominant concern. Every query on a hot path should be reviewed for index usage. The PostgreSQL query planner should be consulted using EXPLAIN ANALYZE for any query that runs more than a few hundred times per second.

---

## API Reference

Authentication

| Method | Endpoint       | Auth | Description             |
|--------|----------------|------|-------------------------|
| POST   | /auth/register | No   | Register a new user     |
| POST   | /auth/login    | No   | Login and receive token |

Blogs Private

| Method | Endpoint            | Auth | Description                |
|--------|---------------------|------|----------------------------|
| GET    | /blogs              | Yes  | Get all blogs for the user |
| POST   | /blogs              | Yes  | Create a new blog          |
| PATCH  | /blogs/:id          | Yes  | Update a blog owner only   |
| DELETE | /blogs/:id          | Yes  | Delete a blog owner only   |
| POST   | /blogs/:id/like     | Yes  | Like a blog                |
| DELETE | /blogs/:id/like     | Yes  | Unlike a blog              |
| POST   | /blogs/:id/comments | Yes  | Add a comment              |
| GET    | /blogs/:id/comments | No   | Get comments for a blog    |

Public

| Method | Endpoint                     | Auth | Description                       |
|--------|------------------------------|------|-----------------------------------|
| GET    | /public/feed?page=1&limit=10 | No   | Paginated list of published blogs |
| GET    | /public/blogs/:slug          | No   | Get a single published blog       |

---

## Deployment

The application is deployed across three services:

- Database: Neon (serverless PostgreSQL)
- Backend: Render
- Frontend: Vercel

---

### Step 1 - Database on Neon

Neon is a serverless PostgreSQL provider with a free tier suitable for this project.

1. Go to https://neon.tech and sign up for a free account
2. Click New Project
3. Give it a name such as blog-platform and select the region closest to you
4. Neon will create a database and show you a connection string
5. Click Connect and copy the connection string under the Direct connection tab
6. It will look like this:

```
postgresql://user:password@ep-something.us-east-2.aws.neon.tech/neondb?sslmode=require
```

7. Save this string as your DATABASE_URL, you will need it in the next step

---

### Step 2 - Backend on Render

1. Go to https://render.com and sign up with your GitHub account
2. Click New and select Web Service
3. Connect your GitHub repository
4. Configure the service with these settings:

```
Name:           blog-platform-backend
Root Directory: backend
Runtime:        Node
Build Command:  npm install && npx prisma generate && npx prisma migrate deploy
Start Command:  npm run start:prod
```

5. Scroll down to Environment Variables and add the following:

```
DATABASE_URL     =  paste your Neon connection string here
JWT_SECRET       =  generate one with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
FRONTEND_URL     =  https://your-app.vercel.app  (update this after deploying frontend)
PORT             =  3001
NODE_ENV         =  production
```

6. Click Create Web Service
7. Render will build and deploy your backend automatically
8. Once deployed, copy your backend URL which will look like:

```
https://blog-platform-backend.onrender.com
```

Note: Render free tier services spin down after 15 minutes of inactivity and take about 30 seconds to wake up on the first request. This is normal behavior on the free plan.

---

### Step 3 - Frontend on Vercel

1. Go to https://vercel.com and sign up with your GitHub account
2. Click Add New and select Project
3. Import your GitHub repository
4. Configure the project with these settings:

```
Framework Preset:  Next.js  (auto-detected)
Root Directory:    frontend
```

5. Under Environment Variables add:

```
NEXT_PUBLIC_API_URL  =  https://blog-platform-backend.onrender.com
```

Replace the value with your actual Render backend URL from Step 2.

6. Click Deploy
7. Wait 1 to 2 minutes for the build to complete
8. Copy your Vercel URL which will look like:

```
https://blog-platform.vercel.app
```

---

### Step 4 - Update Backend FRONTEND_URL

Now that you have the Vercel URL, go back to Render and update the environment variable:

1. Open your backend service on Render
2. Go to Environment
3. Update FRONTEND_URL to your actual Vercel URL:

```
FRONTEND_URL  =  https://blog-platform.vercel.app
```

4. Render will automatically redeploy the backend with the updated value

---

### Step 5 - Verify Deployment

Test the backend is live by opening this URL in your browser:

```
https://blog-platform-backend.onrender.com/public/feed
```

You should see:

```json
{"data":[],"meta":{"total":0,"page":1,"limit":10,"totalPages":0}}
```

Test the frontend by visiting your Vercel URL and registering an account.

---

### Deployment Environment Variables Summary

Backend on Render:

| Variable       | Value                                    |
|----------------|------------------------------------------|
| DATABASE_URL   | Your Neon connection string              |
| JWT_SECRET     | A random 32-byte hex string              |
| FRONTEND_URL   | Your Vercel app URL                      |
| PORT           | 3001                                     |
| NODE_ENV       | production                               |

Frontend on Vercel:

| Variable               | Value                          |
|------------------------|--------------------------------|
| NEXT_PUBLIC_API_URL    | Your Render backend URL        |

---

### Common Deployment Errors

| Error | Fix |
|-------|-----|
| Render build fails on prisma generate | Make sure the build command is: npm install && npx prisma generate && npx prisma migrate deploy |
| CORS error in browser | Make sure FRONTEND_URL on Render exactly matches your Vercel URL including https and no trailing slash |
| Database connection refused | Add sslmode=require to the end of your Neon DATABASE_URL if it is not already there |
| Frontend shows blank page or API errors | Verify NEXT_PUBLIC_API_URL on Vercel points to your Render URL with no trailing slash |
| Render service times out on first request | This is expected on the free tier. The service sleeps after inactivity and takes 30 seconds to wake |
| 401 Unauthorized on all requests | JWT_SECRET is missing or empty in Render environment variables |

---

## Author

Built as part of the Rival assessment project.