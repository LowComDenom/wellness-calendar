# Wellness Calendar

A simple lifestyle journal that helps you stay accountable. This collection of applications provides a straightforward environment for tracking your well-being.

| Platform | Repository |
| --- | --- |
| Web | [LowComDenom/wellness-calendar-web](https://github.com/LowComDenom/wellness-calendar-web) |

![Screenshot of the Wellness Calendar's Landing Page](screens/landing.png)
![Screenshot of the Wellness Calendar's Calendar Page](screens/Calendar.png)

## How to Run

> Until the scripts account for every environment, install the prerequisites manually.

### Prerequisites

- Bun
- pnpm
- PostgreSQL

### Backend

1. Run `pnpm install` in the project root.
2. Create a PostgreSQL database named `wellness calendar`.
3. Copy `example.env` to `.env`, then set the PostgreSQL server information on the `DB_URL` line.
4. Set a value for `SECRET` in `.env`.
5. Run `pnpm run db-table` to initialize the tables. `pnpm db-refresh` will do the same, but also seeds in mock data and **drops tables on each run**.
6. Run `pnpm run start` or `pnpm run dev`, depending on your environment.

### Web Client

1. Run `pnpm install` in the project root.
2. Add `VITE_API=/api` to `.env`.
3. Run `pnpm run dev`.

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

### Backend

- bcryptjs
- Express
- jsonwebtoken
- pg

### Frontend

- React
- React Router
- Vite
- Tailwind CSS

## Architecture

| Folder | Content |
| --- | --- |
| `src` | Main Express application |
| `api` | Express routes |
| `db` | PostgreSQL client |
| `db/query` | PostgreSQL queries |
| `middleware` | User authentication and request-body validation |
| `utils` | Web token management |
