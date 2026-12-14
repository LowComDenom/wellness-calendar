# Wellness Calendar — Backend API

A simple lifestyle journal that helps you stay accountable. **This repository contains the backend REST API, authentication service, and PostgreSQL schema/queries** for Wellness Calendar, and also serves as the main project hub and roadmap.

The browser-based user interface lives in its own repository so the API can be shared across future clients (web, mobile, etc.).

| Component | Repository | Purpose |
| --- | --- | --- |
| **Backend API** *(this repo)* | [LowComDenom/wellness-calendar](https://github.com/LowComDenom/wellness-calendar) | Express REST API, JWT authentication, and PostgreSQL database layer |
| **Web Client** | [LowComDenom/wellness-calendar-web](https://github.com/LowComDenom/wellness-calendar-web) | React single-page web application |

![Screenshot of Wellness Calendar's Landing Page](screens/landing.png)
![Screenshot of Wellness Calendar's Calendar Page](screens/Calendar.png)

## How to Run

> Until the scripts account for every environment, install the prerequisites manually.

### Prerequisites

- Bun
- pnpm
- PostgreSQL

### Local Setup

1. Run `pnpm install` in the project root.
2. Create a PostgreSQL database named `wellness-calendar`.
3. Copy `.env.example` to `.env`, then set your PostgreSQL connection string on `DB_URL`.
4. Set a value for `SECRET` in `.env` (used to sign and verify JWTs).
5. Run `pnpm run db-table` to initialize the tables. (`pnpm run db-refresh` drops and recreates tables and seeds mock data.)
6. Run `pnpm run dev` (watch mode) or `pnpm run start` to start the API server.
7. *(Optional)* Run `pnpm test` against a running server to exercise the API routes via `sample-data/test-routes.sh`.

For running the browser UI, see the [Web Client README](https://github.com/LowComDenom/wellness-calendar-web#readme).

## API Overview

| Method & Path | Auth | Description |
| --- | --- | --- |
| `POST /users/register` | Public | Create an account and receive a JWT |
| `POST /users/login` | Public | Authenticate and receive a JWT |
| `GET /notes` | Bearer JWT | Fetch all notes for the signed-in user |
| `POST /notes` | Bearer JWT | Create a note (`NUTRITION`, `FITNESS`, or `HYDRATION`) |
| `GET /notes/by-date/:date` | Bearer JWT | Fetch notes for a specific `YYYY-MM-DD` date |
| `GET /notes/by-id/:id` | Bearer JWT | Fetch a single note by ID |
| `PATCH /notes/by-id/:id` | Bearer JWT | Update an existing note |
| `DELETE /notes/by-id/:id` | Bearer JWT | Delete a note |

## Major Release Checklist

### 1.0: The MVP

- [x] Calendar UI
- [x] User login
- [x] Add, edit, and delete multiple notes per day
- [x] Visually appealing UI

### 2.0: Better Quality of Life and More Features

- [ ] Timeline view
- [ ] Goals
- [ ] Stats and charts
- [ ] Search
- [ ] Pinned notes
- [ ] Theming
- [ ] Improved UX
- [ ] OAuth
- [ ] User-generated note templates
- [ ] User feedback derived from stats
- [ ] LLM integrations for smarter feedback

## Core Dependencies

- bcryptjs
- cors
- Express
- jsonwebtoken
- pg

## Architecture

| Folder | Content |
| --- | --- |
| `src` | Main Express application and error handling |
| `src/api` | Express route handlers (`users`, `notes`) |
| `src/db` | PostgreSQL client and table schema |
| `src/db/query` | Parameterized PostgreSQL queries |
| `src/middleware` | JWT authentication and request-body validation |
| `src/utils` | JWT signing and verification helpers |
| `sample-data` | Schema refresh SQL, mock data seeder, and route test script |
