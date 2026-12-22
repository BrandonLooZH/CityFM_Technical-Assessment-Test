# CityFM_Technical-Assessment-Test

An internal task management portal built with **Angular** for the front-end technical assessment. Users sign in, see a dashboard of task and project metrics, and create, view, edit and delete tasks. The layout works on desktop and mobile.

There is no backend to start. A small mock API runs inside the browser, so the app works as soon as it is installed.

**Demo login:** `admin` / `Admin@123`

## Quick start

Requires **Node.js 22.22.3 or newer** (24.15+ also works) and npm.

```bash
npm install
npm start          # http://localhost:4200
```

| Command | What it does |
|---|---|
| `npm start` | Dev server with live reload |
| `npm test` | Unit tests (Vitest, through `ng test`) in watch mode |
| `npx ng test --watch=false` | Run the tests once, as CI does |
| `npm run build` | Production build into `dist/` |

## What is built

### Assessment user stories

| # | Story | Where it is | Notes |
|---|---|---|---|
| 1 | Login | `components/login` | Required-field messages under each field, an error message for wrong credentials, success notification, redirect to the dashboard. Layout adapts to small screens. |
| 2 | Responsive layout | `layouts/navigation-2` and each page | On phones the nav links move to their own row, the table turns into cards, and the metric blocks reflow into fewer columns as the screen narrows. |
| 3 | Task table | `pages/tasks` + `components/smart-table` | Task Name, Status, Assigned To and an Action column (View / Edit / Delete). Also Project, Priority and Due. **Bonus:** sort by several columns, per-column filter, paging. |
| 4 | Toasts | `components/notification` | Success after login, create, update and delete. Error notifications for failed saves. Texts come from `config/ui-config.ts`. |
| 5 | Create form validation | `components/dynamic-fields` | Required fields and minimum length (task name 3, description 5) with messages. |
| 6 | Image display | task view popup | Responsive task image (`public/task-placeholder.svg`). |
| 7 | Collapsible sections | `components/collapsible-section` | "Task details" and "Additional notes" in the view popup. |
| 8 | Step view (wizard) | create popup | Task Information, Assignment Details, Review & Submit. Next is blocked until the step is valid. |

### Beyond the brief

- **Dashboard** built from metric blocks: task counts (total, to do, in progress, completed, overdue), the projects, and a "Next due" table.
- **Projects.** Each task belongs to a project, and "Assigned To" lists the chosen project's participants.
- **Delete** with a confirmation step.

## Design decisions

- **Popups instead of separate pages for create, view and edit.** People stay on their list or dashboard and keep their place. The popup is a native `<dialog>`, so focus stays inside it, Esc closes it, and focus returns to the button that opened it. If separate pages are preferred, the dialog contents are standalone components and can be moved onto routes.
- **One schema drives the forms.** `services/task-form.model.ts` describes each field (label, type, required, minimum length, wizard step), following the assessment's `formSchema`. Create and edit share it, so validation and messages are identical.
- **State in small signal-based services** (`TaskService`, `ProjectService`, `TaskDialogService`, `NotificationService`). The state is small and each piece has one owner, so NgRx would add code without benefit.
- **No UI library.** Components and styles are written for this app, with design tokens (CSS variables) in `src/styles.css`.
- **Local placeholder images.** The sample payload uses `via.placeholder.com`, which is unreliable, so the app uses a local SVG.
- **Accessibility:** labelled controls, error text linked to its field, visible focus, keyboard-operable cards and popups, `prefers-reduced-motion` respected.

The full architecture, covering SPA structure, state, API pattern, auth flow, error handling and the pipeline, is in [`docs/architecture.md`](docs/architecture.md).

![Architecture](docs/architecture.svg)

## Mock backend and data

`mockBackendInterceptor` (`src/app/services/mock-backend.interceptor.ts`) answers these calls in the browser, from the sample data in `mock-db.ts`:

| Call | Purpose |
|---|---|
| `POST /auth/login` | Checks the sample users and returns a token |
| `GET /tasks`, `GET /tasks/:id` | Read tasks |
| `POST /tasks`, `PUT /tasks/:id`, `DELETE /tasks/:id` | Create, update, delete (kept in `localStorage`) |
| `GET /projects` | Read projects |

Task and project requests need the login token, and return `401` without it, like a real API.

**Reset the data:** open DevTools, then Application, then Local Storage, and delete `mock-tasks` and `mock-projects`. Sign out to clear the session.

**Use a real API:** set `apiUrl` in `src/app/services/environment.ts` and remove `mockBackendInterceptor` from the `withInterceptors([...])` list in `app.config.ts`.

## Project structure

```
src/app
├── components/      reusable pieces: smart-table, metric-block, popup, notification,
│                    dynamic-fields, collapsible-section, status-badge, task-row-actions, login
├── layouts/         app shell (navigation, user menu, dialog host)
├── pages/           dashboard, tasks (and its dialogs: create, view, edit, delete)
├── services/        TaskService, ProjectService, mock backend, environment, task / project types and the form schema
├── config/          UI texts and wizard steps
└── app.routes.ts    routes (all pages sit behind the auth guard)
docs/                architecture diagram and notes
.github/workflows/   CI pipeline
```

## Testing and CI

Unit tests cover login validation, the mock sign-in and token handling, the mock API, forms and validation messages, the table's sort, filter and paging, the create wizard, edit and delete, notifications and the dashboard numbers.

`.github/workflows/ci.yml` runs on every push to `main` and every pull request: `npm ci`, the tests, a production build, then it uploads `dist/` as an artifact.

## Deploying

`npm run build` produces static files in `dist/`. Any static host or CDN works, with two settings:

- **Fallback to `index.html`** for unknown paths, so refreshing `/tasks` does not give a 404. For nginx:

  ```nginx
  location / {
    try_files $uri $uri/ /index.html;
  }
  ```

- **Caching:** long-lived caching for the hashed `.js` and `.css` files, and no caching for `index.html`.

## Known limitations

- **The mock login is not real security.** The sample passwords are in the front-end code and the token is not signed. A real deployment needs server-side authentication, and ideally an `HttpOnly` cookie or in-memory token rather than `localStorage` (see the architecture notes).
- **Data lives in the browser** (`localStorage`), so it is per browser and per device.
- **Logging and analytics are design-only.** Errors are shown to users, but not yet reported to a log service.
- **Projects are read-only in the UI.** The mock API already accepts creating and updating them.
- **"Overdue" uses the browser's date** (UTC), compared with the due date.
- **No end-to-end browser tests.** Unit tests cover the components and services.