# Wellness Calendar

A simple lifestyle journal to help you stay accountable. This collection of programs creates an environment that makes keeping track of your well-being easy.

| Platform | Repo |
|----------|------|
| Web      | https://github.com/LowComDenom/wellness-calendar-web.git |
| Appkit   | TBD |
| WinUI    | TBD |

![Screenshot of the calendar page](screens/calendar-wip.png)

# How to run

1. Run `npm / pnpm / bun install ` in the project root
2. Copy `example.env` to `.env` and add your Postgres server information there
3. Run `npm db-refresh` to start and seed the database with mock data
4. Run `npm run start` or `npm run dev` depending on environment to run the server

# Major Release Roadmap

## 1.0 : The MVP

- [ ] Calendar UI
- [x] User login
- [ ] Add/edit/delete multiple notes per day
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
