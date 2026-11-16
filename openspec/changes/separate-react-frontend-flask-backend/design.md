# Design

## Context

See `proposal.md` for the motivation and `specs/skillmatch-api/spec.md` and `specs/skillmatch-web-client/spec.md` for behavior contracts.

Today `app.py` owns Flask setup, route handling, validation, business logic and direct SQLite access. It also renders Jinja2 pages. The helper scripts and tests import the root `app` module. The SQLite file is located at `instance/skillmatch.db`; its schema is created by `init_db()` and no migration framework is present. Authentication uses Flask's signed session cookie, and POST requests are checked by a global CSRF hook. Preserve those behaviors and the database location while introducing the client/API boundary.

## Goals / Non-Goals

**Goals:**
- Establish clear source and build boundaries for Flask API and React SPA.
- Preserve domain rules, current user journeys, session behavior and stored data.
- Make API errors, validation and authorization predictable for a browser client.
- Keep local development straightforward on Windows and document both runtimes.

**Non-Goals:**
- Replace Flask, Python, SQLite, or the existing matching algorithm.
- Add JWT, OAuth, a separate identity service, or cross-origin production authentication.
- Add real-time messaging, payments, a new hosting provider, or a production database migration.
- Change the meaning or scoring weights of matches.

## Decisions

### 1. Separate source packages, keep one repository

Use a root `backend/` Python package and `frontend/` Vite application. Move Flask initialization into an application factory and split route adapters, domain services, and data access into small modules by responsibility. Keep a root `app.py` compatibility entry point that exposes the Flask app and the helpers still imported by `datos_demo.py`, `asignar_certificador.py`, and the test suite; it can remain the local backend runner.

This gives the two applications independent dependency manifests and build commands without adding a second repository. A wholesale rewrite or separate repositories would add coordination and deployment work without helping the current single-project MVP.

### 2. Flask owns a versioned JSON API; domain logic remains Python

Place JSON endpoints under `/api/v1` and group them by auth/session, profile/skills, matches, agreements/ratings, and certifications. Use Flask Blueprints as transport adapters, service functions for domain decisions, and repositories or focused data-access helpers for SQLite queries. Keep the existing parameterized SQL, constraints, and transaction boundaries. Centralize JSON error serialization so validation, unauthenticated, unauthorized, missing-resource, and unexpected failures never fall through to HTML responses.

Preserve the scoring and agreement rules by moving them with minimal semantic changes. Keep the current schema and explicitly resolve the SQLite path relative to the repository root, not the new Python package directory. Do not create or copy a second database.

### 3. React SPA uses Vite, TypeScript and Material UI

Create a standalone Vite + React + TypeScript application in `frontend/`. Use Material UI Core with its default Emotion styling engine, a shared theme, and responsive page components; add the icon package only where the interface uses those icons. Use a client router for the existing page paths (`/`, `/registro`, `/login`, `/perfil`, `/matches`, `/acuerdos`, `/certificacion`, `/calificaciones`, and detail routes). Keep API calls in a shared client module and group screens/components by feature.

The React app replaces Jinja-rendered pages after behavioral parity. Preserve current human-facing route paths so bookmarks and navigation remain familiar; expose API endpoints only beneath `/api/v1` to avoid collisions with SPA routes.

### 4. Retain cookie sessions and CSRF, use same-origin routing

Do not introduce bearer tokens. Add a session bootstrap endpoint that returns the authenticated user (or anonymous state) and a CSRF token created for the current Flask session. The frontend sends that token in a request header on mutating calls and relies on the browser to send the HttpOnly session cookie. Login continues to clear and replace the prior session.

During development, Vite proxies `/api` to the Flask server so the browser uses one origin. In production, serve the built frontend and route `/api` to Flask under one public origin (through the deployment's static host or reverse proxy). This avoids introducing permissive CORS rules and cross-site-cookie dependencies. The concrete production server is intentionally not selected in this change.

The existing development secret fallback must not be used for a production deployment. Configure the secret from `SKILLMATCH_SECRET`; set secure cookie behavior when HTTPS is enabled. This strengthens production configuration without changing local HTTP development.

### 5. Migrate incrementally and preserve rollback

First add the app factory and API while keeping the old HTML routes available during development. Move each screen to React and validate it against the corresponding API flow. Switch the normal application entry point to the SPA only after all pages work; then remove unused Jinja templates and their view-only code. Keep the existing SQLite schema unchanged in this migration.

Rollback is a code/deployment rollback to the previous Flask-rendered version: because no database migration or data copy is planned, the previous version can reopen the same `instance/skillmatch.db`. Keep a backup before release as an operational safeguard.

## Risks / Trade-offs

- [Risk] Splitting `app.py` can change import paths used by tests or helper scripts. → Keep the root `app.py` compatibility facade and verify demo/admin scripts and tests still import correctly.
- [Risk] A package-relative database path could silently create a second empty database. → Pin the path to the repository's existing `instance/skillmatch.db` and verify existing records through the API before cutover.
- [Risk] Flask redirects and error pages do not form a usable API contract. → Give API routes JSON-only auth, error and not-found handlers, and test each response class.
- [Risk] CSRF/session handling may fail if the frontend and backend are served on different origins. → Proxy `/api` in development and keep a same-origin production route; don't enable credentialed wildcard CORS.
- [Risk] Replacing Jinja pages before React covers every feature can strand users. → Migrate screen-by-screen, retain old routes during development, and cut over only after the complete acceptance flow passes.
- [Risk] Running a production build requires a JavaScript runtime in addition to Python. → Document Node.js/npm setup separately from the Python virtual environment; Vite's minimum Node version must be selected when dependencies are installed.
- [Risk] Production with the current fallback secret could make signed sessions forgeable. → Require `SKILLMATCH_SECRET` in production configuration and use HTTPS with secure cookies.

## Migration Plan

1. Preserve a database backup and record the current app/test baseline.
2. Introduce the Flask application factory and modular backend while retaining the root compatibility import and unchanged SQLite schema/path.
3. Add `/api/v1` resources, session bootstrap, CSRF header handling, and JSON error responses; verify existing business rules through API tests.
4. Create the Vite React TypeScript client, Material UI theme, routing and API client; migrate features in dependency order: auth/profile, matches, agreements/ratings, certifications.
5. Run backend unit/integration checks and frontend build/component checks; exercise registration through certification and ratings in a browser.
6. Configure the chosen same-origin serving/proxy arrangement, update setup instructions, then switch the default entry point to the SPA and remove obsolete Jinja views.
7. Roll back by restoring the prior code and serving arrangement; retain the unchanged database file.

## Open Questions

- The production web server or reverse proxy is not chosen. The implementation can develop and validate with Vite's proxy; choose the concrete production mechanism when deployment is in scope.
