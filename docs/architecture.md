# Architecture (Problem 2)

![Task Portal architecture](architecture.svg)

Solid boxes are built in this submission. Dashed boxes are either mocked here (the backend) or the setup I would add for production (logging, analytics, deploy).

## Decisions at a glance

| Topic | Decision | Why |
|---|---|---|
| UI composition | **Single-page app**, Angular standalone components. **No micro-frontends.** | One small domain and one team. Micro-frontends add build and runtime cost that only pays off with several independent teams. A router boundary per page keeps a later split possible. |
| Components | Small reusable pieces (table, metric block, popup, schema-driven form fields, notifications) | Pages stay thin, and the same table and popups serve the dashboard and the task list. |
| State | **Signals in services** for server data, **local signals** for UI, **Reactive Forms** for forms. No NgRx. | State is small and owned by one feature each. NgRx becomes worthwhile when many screens must react to the same data or when you need time-travel debugging and strict event logs. |
| API interaction | Typed `HttpClient` services, one interceptor chain, JSON over REST | Components never build URLs or headers. Swapping the mock for a real API is one line in `app.config.ts` plus `environment.apiUrl`. |
| Auth | JWT bearer token, route guard on the client, **real checks on the server** | Guards only hide screens. The API must verify the token, role and ownership on every call. |
| Errors | Per-screen loading, error and retry states, user feedback through notifications, one global rule for 401 | Failures are visible and recoverable. Nothing fails silently. |
| Logging and analytics | Production design only (not built): global `ErrorHandler`, request correlation id, consent-based analytics events | Keeps the UI free of `console` noise while giving operations real signals. |
| Build and deploy | GitHub Actions: install, test, production build, upload artifact. Deploy the static files to a CDN or static host | Every change is verified the same way. The output is plain static files. |

## Authentication and authorization flow

```mermaid
sequenceDiagram
    actor U as User
    participant L as Login page
    participant A as authInterceptor
    participant API as REST API
    participant G as authGuard

    U->>L: username + password
    L->>API: POST /auth/login
    API-->>L: access_token (JWT with name, role, exp)
    L->>L: store token, show success notification
    L->>G: navigate to /dashboard
    G->>G: token present and not expired?
    G-->>U: yes: show page / no: redirect to /login
    U->>A: open Tasks
    A->>API: GET /tasks + Authorization: Bearer token
    alt token valid
        API-->>A: 200 data
    else expired or invalid
        API-->>A: 401
        A->>A: clear session
        A-->>U: redirect to /login
    end
```

**In this submission** the API is `mockBackendInterceptor`, which checks the sample users and returns an unsigned token. It exists only so the app can run with no server.

**For production** I would:

- Verify credentials on the server and issue a short-lived access token, with a refresh token in an `HttpOnly`, `Secure`, `SameSite` cookie. Keep the access token in memory instead of `localStorage`, so a script injected into the page cannot read it.
- Or hand authentication to an identity provider (OpenID Connect with PKCE).
- Return the user's role in the token and **enforce it on the server**. In the UI, use it only to show or hide actions.

## Error handling, logging and analytics

| Layer | What happens today | Production addition |
|---|---|---|
| Form input | Field-level messages, and a "fix validation errors" notification | none needed |
| HTTP call fails | The screen shows a message with **Retry**, or a notification for save errors | Retry with backoff for safe (GET) calls |
| 401 | Interceptor clears the session and goes to `/login` | Silent token refresh before logging out |
| Unexpected exception | Angular's default handler | A global `ErrorHandler` that sends the error, route and build version to a log service |
| Tracing | none | `X-Correlation-Id` header on every request, logged by the API too |
| Analytics | none | Events for login, task created, task completed. Only after consent, and no personal data in event names |

## Build and deploy pipeline

```mermaid
flowchart LR
    A[Push or pull request] --> B[npm ci]
    B --> C[ng test]
    C --> D[ng build production]
    D --> E[Upload dist as artifact]
    E -.-> F[Deploy static files to CDN or host]
    F -.-> G[Smoke test the live URL]
```

The workflow is in [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) and covers everything up to the artifact. The dashed steps are the deployment I would add once a target environment exists:

- **Hosting:** any static host or CDN. Serve `index.html` for unknown paths, so a refresh on `/tasks` works.
- **Caching:** hashed asset files cached for a long time, `index.html` never cached.
- **Configuration:** the API address comes from the environment at build time, or from a `config.json` loaded at start-up, so one build can be promoted from test to production.
- **Safety:** deploy from `main` only, behind a manual approval for production, with the previous artifact kept for rollback.
