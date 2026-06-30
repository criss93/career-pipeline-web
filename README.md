# Career Pipeline Web

React workspace for managing a local job-search pipeline. It pairs with `career-pipeline-api` running on `http://localhost:4000` and focuses on a polished frontend architecture: routing, server-state caching, local UI state, forms, tables, empty/error states and analytics.

## Stack

- Node 24
- React 19
- TypeScript strict
- Vite
- TanStack Router for file-independent route definitions
- TanStack Query for server state
- TanStack Table for sortable/paginated application tables
- Redux Toolkit for global UI filters and pagination
- React Hook Form + Zod for validated forms
- Vitest + Testing Library
- Playwright

## Features

- Home dashboard at `/` with application metrics, filters, paginated results and application CRUD flows.
- Analytics page at `/analytics` with handcrafted interactive charts for status distribution and weekly application activity.
- Companies page at `/companies` with company creation, editing, deletion safeguards and summary cards.
- Custom confirmation dialog for destructive and warning flows instead of native browser alerts.
- Responsive layouts, styled custom selects, empty states and minimal request error feedback.
- Duplicate-submit protection on application creation through client-generated `Idempotency-Key` values.

## Run Locally

Start the API first, then:

```bash
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## Usage

- Use the top navigation to move between Home, Analytics and Companies.
- Create companies from the Companies page before creating applications.
- Add applications from the Home page and track role, status, location, salary range, source URL and notes.
- Open an application detail to edit allowed fields, update status or delete it.
- Filter and sort application results without losing pagination state.

## Architecture Decisions

- TanStack Router keeps route definitions centralized while preserving a shared app layout through `Outlet`.
- TanStack Query owns remote data, cache invalidation and loading/error states.
- Redux Toolkit is intentionally scoped to cross-component UI state: filters and pagination. Server data remains in TanStack Query.
- Zod validates form input before requests leave the browser.
- Mutations invalidate only the affected query groups to keep screens fresh without broad reloads.
- The UI uses compact operational layouts instead of marketing-style sections because this is a repeated-use productivity tool.

## Verification

```bash
npm run lint
npm test
npm run build
```

## License

This project is licensed under the GNU General Public License v3.0. See [LICENSE](./LICENSE).
