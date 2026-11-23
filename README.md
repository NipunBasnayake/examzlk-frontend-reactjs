# EXAMZ.LK Frontend

React/Vite/TypeScript foundation with Tailwind CSS, React Router-ready structure, typed API client and Vitest.

## Requirements

Node.js 22+ and npm.

## Environment

Copy .env.example to .env and set VITE_API_BASE_URL. Vite variables are public and embedded at build time; never put secrets in them.

## Development and verification

~~~powershell
npm ci
npm run dev
npm run lint
npm test
npm run build
~~~

The development server runs on port 5173. The API base URL is configured centrally in src/config/env.ts. Detailed UI and phase documentation is centralized in `../docs/`; begin with `../docs/02-design-system/` and `../docs/04-phase-reports/phase-01-report.md`.

## Independent deployment

~~~powershell
docker compose up --build
~~~

The frontend Compose project contains only the frontend service and serves static files through Nginx. Set VITE_API_BASE_URL in .env before building. Changing a container environment variable after the Vite build does not change the generated browser assets. See `../docs/07-deployment/development-setup.md` and `../docs/07-deployment/deployment-architecture.md`.
