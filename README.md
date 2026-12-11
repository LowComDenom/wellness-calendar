# Wellness Calendar

A simple lifestyle journal to help you stay accountable. This collection of programs creates an environment that makes keeping track of your well-being easy.

| Platform | Repo |
|----------|------|
| Web      | https://github.com/LowComDenom/wellness-calendar-web.git |
| Appkit   | TBD |
| WinUI    | TBD |

![Screenshot of the calendar page](screens/calendar-wip.png)

# How to run

Prerequisites (until scripts are fixed to account for all environments):
* bun
* pnpm

## Backend

1. Run `pnpm install` in the project root
2. Create a databased in Postgres called `wellness calendar`
3. Copy `example.env` to `.env` and add your Postgres server information on the `DB_URL` line
4. Add a value for `SECRET` in `.env`
5. Run `pnpm db-refresh` to start and seed the database with mock data (currently drops tables on each run by default)
6. Run `pnpm run start` or `pnpm run dev` depending on environment to run the server

## Web Client

1. Run `pnpm install` in the project root
2. Add `VITE_API=/api` to `.env`
3. Run `pnpm run dev`

# Major Release Checklist

## 1.0 : The MVP

- [x] Calendar UI
- [x] User login
- [x] Add/edit/delete multiple notes per day
- [ ] Visually appealing UI

## 2.0 : Better QoL, Better Feedback, More Features

- [ ] Timeline view
- [ ] Stats and Charts
- [ ] Search
- [ ] Pinned notes
- [ ] User-generated note templates
- [ ] User feedback derrived from stats
- [ ] Themes
- [ ] OAuth Login
- [ ] LLM integrations for smarter feedback

## 3.0 : Experiments

- [ ] Secure monetization

# Core Deps

## Backend

- bcryptjs
- express
- jsonwebtoken
- pg

## Frontend

- React
- React Router
- Vite
- Tailwindcss

# Architecture

| Folder     | Content          |
|------------|------------------|
| src        | Main express app |
| api        | Express routes   |
| db         | Postgres client  |
| db/query   | Postgres queries |
| middleware | Mandating user authentication and request body fields |
| utils      | Web token management |
