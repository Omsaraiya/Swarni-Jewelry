# Svarni Jewellery

Production-oriented jewellery catalogue and lead-generation platform.

## Stack

- React 18, TypeScript, Vite, and CSS
- Express 5 and Zod API
- Prisma and MySQL
- GitHub Actions CI

## Local development

1. Install Node.js 24 and MySQL 8.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`.
3. Run `npm install`.
4. Run `npm run db:generate`.
5. Run `npm run db:migrate`.
6. Run `npm run db:seed`.
7. Run `npm run dev`.

The web app runs at `http://localhost:5173`; the API runs at `http://localhost:3001`.

## Git workflow

- Create feature branches from `main`.
- Open pull requests for every change.
- CI must pass before merge.
- Never commit `.env`, credentials, or database dumps.
- Use a normal merge or squash merge and delete feature branches after merge.
