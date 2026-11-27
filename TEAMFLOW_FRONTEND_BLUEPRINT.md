# TeamFlow — Frontend Blueprint & Design-to-Implementation Guide

**Document version:** 1.0  
**Date:** 27 November 2026  
**Product:** TeamFlow — Multi-Tenant Team Collaboration & Workflow Platform  
**Frontend purpose:** A simple, polished dashboard that exercises the backend.  
**Priority:** Backend remains the main engineering focus; frontend must not become a second multi-month project.

> This document defines the frontend product experience, visual direction, stack, structure, integration contract, and build sequence. It is deliberately smaller than the backend blueprint. The goal is a dependable, good-looking application that proves the backend works—not a showcase of every frontend library.

---

# 1. The frontend's job

TeamFlow's frontend is a **thin SaaS dashboard client** for the backend already being built.

It should allow a real user to:

1. Register and log in.
2. Create an organization/workspace or select one they belong to.
3. See the projects inside the selected organization.
4. Create and update projects.
5. Create tasks inside projects, assign tasks, and move them through statuses.
6. See organization members and manage roles where permitted.
7. Later, receive notifications, see activity history, and work with attachments and live updates.

The frontend has four responsibilities:

- **Usability:** make the core workflows understandable and easy to operate.
- **Integration:** call the real TeamFlow API using its published contracts.
- **Feedback:** show loading, empty, success, validation, permission, and failure states clearly.
- **Demonstration:** make backend capabilities visible during a portfolio demo.

The frontend is not responsible for enforcing security. The backend remains authoritative for authentication, tenant isolation, and permissions.

## Product boundary

Build a focused project-and-task dashboard inspired by the clarity of Linear and the familiarity of a simple project management tool. Do not clone Linear, Jira, Asana, ClickUp, or Slack feature-for-feature.

### In scope for the first usable frontend

- Authentication screens and session handling.
- Organization/workspace switcher and create-workspace flow.
- Projects list, create, details, edit, and delete.
- Project task list/board, create, edit, assign, status update, and delete.
- Member list and role controls once the API exposes a safe, deliberate member response.
- Role-aware navigation and action visibility.
- Responsive layout, accessibility basics, and clear UI states.

### Not in the first frontend milestone

- Marketing website and public landing-page funnel.
- Chat, direct messages, video calls, calendars, docs editor, or workflow builder.
- Advanced analytics dashboards with invented/unsupported metrics.
- Complex drag-and-drop before basic task operations work.
- Elaborate animation, custom charting, themes, or a large design-system project.
- Notifications, file uploads, presence, and real-time updates before their backend capabilities are implemented and stable.

---

# 2. Technology decisions

## Recommended stack: keep it boring

| Concern | Choice | Why |
|---|---|---|
| App | React + TypeScript | Standard component-based client; aligns with the user's TypeScript experience |
| Dev/build tool | Vite | Fast, simple SPA setup; no need for server rendering for an authenticated dashboard |
| Styling | Tailwind CSS | Fast, consistent layout and spacing without building a CSS framework |
| UI primitives | shadcn/ui selectively | Reusable accessible primitives; add only what a screen actually needs |
| Icons | lucide-react | Consistent small icon set |
| Routing | React Router | Clear app routes and protected layouts |
| Server state | TanStack Query | Fetching, caching, invalidation, mutations, retries, and loading state |
| HTTP | Fetch API behind one typed API client | Native browser API; avoids a dependency unless Axios offers a concrete benefit |
| Forms | React Hook Form + Zod, when forms grow | Form state and client-side validation; API validation remains authoritative |
| Tests | Vitest + React Testing Library; Playwright for core browser flows | Unit/component behavior plus a small number of real user journeys |
| Realtime | Socket.IO client or the backend's actual WebSocket protocol | Add only when the backend realtime gateway is ready |

### Why Vite instead of Next.js?

The original TeamFlow project brief proposed Next.js. The later frontend direction in the engineering blueprint moved to React + Vite. For the current scope, keep **React + Vite**.

TeamFlow's frontend is primarily an authenticated dashboard. It does not need search-engine indexing or server-rendered public content to demonstrate its main product workflows. Next.js would add framework concepts and deployment decisions that do not materially help the current goal.

This is a scope decision, not a claim that Next.js is inferior. Revisit it only if TeamFlow gains a real public, SEO-sensitive product surface or a requirement that benefits from server rendering.

### Rules for dependencies

- Do not install a library because it is popular.
- Use native browser features when sufficient.
- Add state management beyond React state and TanStack Query only when a real shared-client-state problem appears.
- Do not add Redux by default.
- Do not introduce Zustand until there is meaningful client-only shared state that Context or local state cannot handle cleanly.
- Avoid installing an entire component library if a few primitives are enough.

---

# 3. Design direction

## The intended feel

TeamFlow should look like a calm, modern work tool: clear hierarchy, restrained colour, readable typography, compact but comfortable spacing, and obvious actions.

It should feel professional without trying to imitate a large enterprise application.

### Visual principles

1. **Clarity over decoration.** Users should understand where they are and what they can do.
2. **One strong accent colour.** Use it for primary actions and active navigation, not every element.
3. **Neutral surfaces.** Light page background, white or near-white content surfaces, subtle borders, restrained shadows.
4. **Consistent spacing.** Use a small spacing scale instead of arbitrary margins.
5. **Typography hierarchy.** Page title, section title, body, labels, metadata. Avoid many font sizes.
6. **Status colours are semantic.** TODO, IN_PROGRESS, and DONE should be visually distinguishable and consistently styled.
7. **Dense information, generous readability.** This is a productivity tool, not a marketing page.
8. **Responsive by design.** Desktop gets a sidebar; smaller screens use a collapsible navigation drawer and stacked layouts.
9. **Accessible controls.** Visible focus, labels, keyboard operation, sufficient contrast, and meaningful button names.

### Initial design tokens

Treat these as a starting point, not sacred values. Establish them once in the app and avoid page-by-page colour improvisation.

| Token | Initial direction |
|---|---|
| App background | Very light cool neutral |
| Main surface | White |
| Elevated surface | White with subtle border/shadow |
| Primary text | Dark slate/near-black |
| Secondary text | Muted slate |
| Border | Light neutral grey |
| Primary action | Indigo/blue-violet family |
| Success / DONE | Restrained green |
| Warning / IN_PROGRESS | Amber or blue depending on the final status system |
| Danger | Red, reserved for destructive/error states |
| Radius | Small-to-medium; consistent across cards, fields, and dialogs |
| Font | Inter or a system sans-serif stack |

Do not spend days debating hex codes. Choose a coherent palette, apply it consistently, and move on.

## Layout concept

```text
┌─────────────────────────────────────────────────────────────────┐
│ TeamFlow / Workspace switcher              Search   Help  Avatar │
├───────────────┬─────────────────────────────────────────────────┤
│               │                                                 │
│ Overview      │  Page title                         Primary CTA  │
│ Projects      │  Short page context                              │
│ Tasks         │                                                 │
│ Members       │  Main page content                               │
│               │                                                 │
│               │                                                 │
│ Settings      │                                                 │
│               │                                                 │
│ Profile       │                                                 │
└───────────────┴─────────────────────────────────────────────────┘
```

The shell should remain stable across authenticated pages. Only the page content and active navigation change.

### Main navigation

- Overview
- Projects
- Tasks (only if there is a usable cross-project tasks API/view; otherwise expose tasks through project detail initially)
- Members
- Settings

The organization/workspace selector belongs in the sidebar header or top-left of the shell. The active organization is visible at all times.

---

# 4. Page and route map

Keep routes predictable and shallow. Do not create routes for screens that have no real functionality yet.

| Route | Screen | First-release requirement |
|---|---|---|
| `/login` | Sign in | Required |
| `/register` | Create account | Required |
| `/app` | Overview | Required; useful summary of available projects and next actions, not fake analytics |
| `/app/projects` | Project list | Required |
| `/app/projects/:projectId` | Project details and tasks | Required |
| `/app/settings/members` | Organization members | Required once safe member-list contract is ready |
| `/app/settings/organization` | Organization settings | Optional; only expose fields supported by the API |
| `/app/profile` | Current user profile | Optional, small |

### Navigation behavior

- Unauthenticated users visiting `/app/*` are redirected to `/login`.
- Authenticated users visiting `/login` or `/register` are redirected to `/app`.
- If a user has zero organizations, show a first-workspace onboarding screen with a create-workspace action.
- If a user belongs to one organization, select it automatically after fetching memberships.
- If a user belongs to multiple organizations, show a workspace switcher and remember the selected organization for the current browser session.
- Every organization-scoped API request must use the selected organization's `x-org-id` header.
- Switching organizations invalidates organization-scoped cached queries before showing the new workspace's data.

---

# 5. Screen specifications

## 5.1 Authentication

### Login

Fields:
- Email
- Password

Actions:
- Sign in
- Link to registration

States:
- Submitting/loading
- Invalid credentials
- Validation error
- API unavailable

### Registration

Use only fields the backend supports. The current remote API registration DTO should be checked before adding first name/last name fields to the UI.

Fields initially:
- Email
- Password

After successful registration:
- Establish the session according to the auth contract.
- Fetch the current user.
- Fetch organizations.
- Route to workspace onboarding or the app shell.

Do not pretend registration has created an organization unless the backend explicitly does that.

## 5.2 Overview

Keep it useful and restrained:
- Welcome line using the current user's name/email where available.
- Active workspace name.
- Recent projects or a project list preview if the API supports the query.
- Clear create-project action.
- Empty state when no projects exist.

Do not show made-up task counts, productivity percentages, charts, or activity numbers. Add summary cards only when there are real endpoints/data to support them.

## 5.3 Projects list

Display:
- Project name.
- Short description where present.
- Last-updated or created date if returned by the contract.
- Clear empty state.
- Create project button.

Actions:
- Open project.
- Create project.
- Edit project.
- Delete project with confirmation.

Keep pagination controls aligned with the actual API response format. Do not design a total-pages control if the API does not return total count.

## 5.4 Project detail and tasks

The project detail page is the main working screen.

Header:
- Project name and description.
- Edit/delete actions according to permissions.
- Create task action.

Task presentation:
- Start with a simple list grouped by status or three status columns.
- Status groups: TODO, IN_PROGRESS, DONE.
- Each task item shows title, status, and assignee where the API returns safe assignee data.
- Selecting a task opens a detail panel or route.

Task actions:
- Create task inside the current project.
- Update title/description/assignee.
- Change status.
- Delete task with confirmation.

Do not start with drag-and-drop. First make status changes reliable through explicit menus/buttons. Drag-and-drop can be an improvement after keyboard-accessible controls and optimistic-update rollback work.

## 5.5 Members

Display:
- Member identity using explicitly returned safe fields.
- Organization role.
- Role-management actions only for users who have permission.

Do not render password hashes or arbitrary Prisma `User` objects. Backend must return a deliberate membership/member response DTO. The frontend must not use UI hiding as the authorization mechanism; API permissions remain authoritative.

## 5.6 Later screens

Add only when backend support exists:
- Activity feed.
- Notification center.
- File attachments.
- Search and advanced filters.
- Realtime updates and presence.

---

# 6. GPT-assisted design workflow

The intended plan is to use GPT as a **product/design partner and implementation mentor**, while keeping the design and code grounded in the actual backend.

GPT should not be asked to invent an entire frontend in one prompt. That usually produces inconsistent screens, mismatched API assumptions, unnecessary libraries, and code the developer cannot explain.

## The workflow

### Step 1 — Define the product experience

Give GPT the TeamFlow product definition and ask it to produce:
- Primary user journeys.
- Navigation structure.
- Screen inventory.
- Information hierarchy for each screen.
- Components required by each screen.
- Empty, loading, error, success, and permission-denied states.

Review and freeze the small MVP scope before implementation.

### Step 2 — Define a small design system

Ask GPT to specify:
- Colour tokens.
- Typography scale.
- Spacing scale.
- Border and radius rules.
- Button/input/card/table/dialog styles.
- Status badges for task states.
- Sidebar, top bar, and responsive navigation rules.

Keep the design system short enough to implement in Tailwind. Do not build a design-token platform.

### Step 3 — Design one screen at a time

For each screen, GPT should provide:
- A wireframe/layout description.
- Component hierarchy.
- Interactions.
- Responsive behavior.
- UI states.
- API data required.
- Acceptance criteria.

Start with the app shell and project list, then the project/task detail page. Authentication pages are simpler and can be implemented early.

### Step 4 — Implement against real API contracts

Before coding a page, provide GPT with:
- The relevant Swagger endpoint or API contract.
- Request headers and body.
- Exact response shape.
- Error responses.
- Current backend implementation status.

GPT must not invent endpoint paths, fields, roles, or response properties. If a contract is unknown, mark it as an open question and resolve it against the API.

### Step 5 — Run and inspect the actual interface

After implementing a screen:
1. Run the app locally.
2. Exercise the real workflow against the backend.
3. Capture a screenshot at desktop and mobile widths.
4. Ask GPT to review hierarchy, alignment, spacing, contrast, and missing states.
5. Make a small, deliberate correction pass.
6. Stop when the acceptance criteria are met.

### Step 6 — Keep the developer in control

For every non-trivial component, the developer should be able to explain:
- What state it owns.
- What data comes from the API.
- What actions it triggers.
- What happens on loading and failure.
- How it behaves at a small viewport.

Use GPT to accelerate thinking and implementation, not to bypass understanding.

## Reusable prompt for the design phase

```text
You are the product designer and senior frontend engineer for TeamFlow.

TeamFlow is a multi-tenant collaboration and workflow application. The backend is the main engineering focus. The frontend is a thin, clean SaaS dashboard, not a marketing website and not a clone of Linear/Jira.

Design a simple, polished, responsive interface. Prioritize clarity, consistency, accessibility, and real workflows over decoration.

Before proposing UI, use the supplied API contracts only. Do not invent backend capabilities, data fields, roles, or endpoints. Identify missing API support explicitly.

For the screen I provide, return:
1. User goal.
2. Layout/wireframe.
3. Component hierarchy.
4. Data required from the API.
5. User interactions.
6. Loading, empty, error, success, and permission states.
7. Responsive behavior.
8. Acceptance criteria.

Keep the solution as small as possible while still feeling like a credible production SaaS dashboard. Explain important design and implementation decisions.
```

### Should we use Figma?

Optional. If visual planning becomes difficult, use Figma for editable wireframes and screen layouts. It is useful for seeing the whole page before coding, but it is not a prerequisite. We can also work screen-by-screen using structured specs and running browser screenshots.

Do not use a generated static image as the implementation source of truth. A picture does not define responsive behavior, component state, keyboard interaction, data contracts, or error handling.

---

# 7. Frontend architecture

Use a feature-oriented structure. Keep it understandable; do not create abstractions before they are needed.

Suggested structure:

```text
teamflow-web/
├── public/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   └── providers.tsx
│   ├── assets/
│   ├── components/
│   │   ├── ui/                 # shared primitive components
│   │   ├── layout/             # sidebar, header, app shell
│   │   └── feedback/           # loading, error, empty states
│   ├── features/
│   │   ├── auth/
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   └── types/
│   │   ├── organizations/
│   │   ├── projects/
│   │   ├── tasks/
│   │   ├── members/
│   │   └── profile/
│   ├── lib/
│   │   ├── api-client.ts
│   │   ├── query-client.ts
│   │   └── utils.ts
│   ├── hooks/
│   ├── styles/
│   └── main.tsx
├── .env.example
├── package.json
└── README.md
```

Rules:
- A feature owns its API functions, types, hooks, components, and pages where sensible.
- `components/ui` contains reusable visual primitives, not business-specific components.
- `lib/api-client.ts` is the only low-level HTTP boundary.
- Components should not scatter raw `fetch()` calls throughout the UI.
- Do not make every component generic. Extract only when reuse or clarity justifies it.
- Keep API response types separate from form input types when they differ.

---

# 8. API integration contract

## Environment configuration

Use an environment variable such as:

```env
VITE_API_BASE_URL=http://localhost:5000
```

The production deployment should use the deployed TeamFlow API base URL. Do not hardcode production URLs in feature components.

## Organization context

The active organization ID must be carried in the header:

```http
x-org-id: <active-organization-id>
```

The API client should attach this header only to organization-scoped requests. Do not attach it to login/register/refresh requests unless the backend contract requires it.

## One HTTP client

Centralize:
- Base URL.
- Authorization header.
- Active organization header.
- JSON serialization.
- Response parsing.
- Error normalization.
- Token refresh behavior.

Feature code should call functions such as `getProjects()` or `createTask()` rather than constructing request URLs itself.

## Server state versus local state

Use **TanStack Query** for data owned by the backend:
- Current user.
- Organizations and memberships.
- Projects.
- Tasks.
- Members.
- Later notifications and activity.

Use React state or context for temporary client state:
- Open dialog/drawer.
- Selected tab.
- Current form values.
- Sidebar open/closed.
- Selected organization ID (persisted only according to the chosen session behavior).

Do not copy all API data into a global Zustand store. That duplicates TanStack Query's job and creates cache consistency problems.

## Query key convention

Include tenant context in query keys so data from different organizations cannot accidentally share a cache entry.

Examples:

```ts
['organizations']
['projects', organizationId, { page, limit }]
['project', organizationId, projectId]
['project-tasks', organizationId, projectId, { page, limit }]
['task', organizationId, taskId]
['members', organizationId]
```

When the selected organization changes:
- Update the active organization context.
- Cancel or invalidate previous organization-scoped requests.
- Clear or invalidate tenant-specific cached data.
- Load the new organization's resources.

## Mutations and cache updates

For create/update/delete:
- Show pending state and prevent accidental duplicate submissions.
- Invalidate the narrowest affected query keys after success.
- Use optimistic updates only for simple, reversible interactions after the normal mutation works.
- On optimistic failure, roll back and show a useful error.
- Never optimistically tell the user that an unauthorized or failed server operation succeeded.

---

# 9. Authentication and session handling

The frontend must be designed around the **actual current backend behavior**, not an imagined ideal auth system.

The remote repository snapshot currently exposes:
- `POST /auth/register` — returns `accessToken` and `refreshToken`.
- `POST /auth/login` — returns `accessToken` and `refreshToken`.
- `POST /auth/refresh` — accepts `{ refreshToken }` and returns a new `accessToken`.
- `GET /auth/me` and `GET /auth/profile` — protected current-user endpoints.

This needs to be reconciled with the user's current local branch before implementation; the remote `main` snapshot may lag local work.

### Important current security limitation

The current API returns tokens in JSON and refreshes access tokens using a refresh token supplied in the request body. The known backend implementation does not yet provide server-side refresh-session revocation or a logout endpoint. Therefore:

- A frontend-only logout can clear locally held tokens, but cannot invalidate an already issued refresh token on the server.
- Storing tokens in `localStorage` is not the preferred production design because JavaScript running in the page can access them.
- The longer-term safer direction is an `HttpOnly`, `Secure`, appropriately `SameSite` refresh cookie, with backend cookie/CSRF/CORS behavior designed together.

### MVP decision to make before implementation

For the first local integration, keep token handling behind an `AuthSession` abstraction so storage can change without rewriting every screen. Prefer keeping the access token in memory. If persistence is needed before the backend supports an HttpOnly refresh cookie, treat any browser storage of the refresh token as a temporary development compromise, document it, and clear it on logout. Do not describe that approach as production-grade session security.

### Required client behavior

- Attach the access token to protected API requests.
- On an access-token expiry response, attempt at most one refresh flow for the pending request group.
- Avoid multiple concurrent refresh requests.
- If refresh fails, clear local auth state and return the user to login.
- Do not retry a failed mutation repeatedly without an explicit idempotency strategy.
- Handle refresh failure without an infinite interceptor loop.

---

# 10. Backend API alignment and known integration gaps

The endpoint paths below were observed in the remote `main` snapshot on 27 November 2026. They are a **starting contract inventory**, not a guarantee that local unmerged code is identical. Recheck Swagger (`/docs` in the inspected remote `main` `src/main.ts`) and current local controllers before wiring each feature.

| Capability | Observed endpoint | Notes for frontend |
|---|---|---|
| Register | `POST /auth/register` | Token response; confirm DTO fields |
| Login | `POST /auth/login` | Token response |
| Refresh | `POST /auth/refresh` | Body contains `refreshToken` in the observed implementation |
| Current user | `GET /auth/me` | Do not assume profile fields until response DTO is fixed |
| List organizations | `GET /organizations` | Paginated; observed response currently returns membership records with nested organization |
| Create organization | `POST /organizations` | Confirm exact response envelope locally |
| Organization detail | `GET /organizations/:id` | Organization context required; current broad relations need safe DTOs |
| Update organization | `PATCH /organizations/:id` | Permission-controlled |
| Invite/add member | `POST /organizations/:id/members` | Existing-user invitation v1; not email invitation workflow yet |
| Update member role | `PATCH /organizations/:id/members/:userId/role` | Permission-controlled |
| List projects | `GET /projects` | Organization scoped, paginated |
| Project detail | `GET /projects/:id` | Organization scoped |
| Create project | `POST /projects` | Organization scoped |
| Update/delete project | `PATCH /projects/:id`, `DELETE /projects/:id` | Permission-controlled |
| List project tasks | `GET /projects/:id/tasks` | Organization scoped, paginated |
| Create task | `POST /projects/:id/tasks` | Project-scoped creation |
| Task detail | `GET /tasks/:taskId` | Organization scoped |
| Update task | `PATCH /tasks/:taskId` | Organization scoped |
| Update task status | `PATCH /tasks/:taskId/status` | Explicit status route |
| Delete task | `DELETE /tasks/:taskId` | Organization scoped |

### Gaps to resolve before or during frontend work

1. **Response DTOs:** finish the response-contract/mapper milestone before depending on deeply nested response shapes.
2. **Members listing:** make the member list contract explicit and ensure user records exclude `passwordHash`.
3. **Cross-tenant assignment:** backend must verify an assignee belongs to the active organization; client-side dropdown filtering is not sufficient.
4. **Global task list:** only add a global Tasks page if the backend supplies a useful cross-project query. Otherwise tasks remain under Project Detail for MVP.
5. **Pagination metadata:** confirm whether list endpoints return arrays only or `{ data, page, limit, total }`. UI must match the actual contract.
6. **Logout/revocation:** plan backend session revocation before claiming secure server-side logout.
7. **CORS:** inspected remote `main` defaults to `http://localhost:5000`, while Vite typically uses `http://localhost:5173`. Configure `CORS_ORIGIN` for the actual frontend origin; do not work around CORS by disabling browser security.
8. **Swagger path:** inspected remote `main` configures Swagger at `/docs`; verify local branch rather than assuming `/api`.

---

# 11. Build roadmap

Do not build all screens in parallel. Build in small vertical slices that each connect UI → API → database → visible result.

## Frontend Phase A — Product and design foundation

**Goal:** agree what the user sees before creating many components.

Tasks:
- Freeze the MVP page inventory and core user journeys.
- Define the design tokens and layout rules.
- Create low-fidelity wireframes for Login, App Shell, Project List, Project Detail/Tasks, and Members.
- Confirm endpoint/response requirements for each screen.
- Create a short `docs/frontend/` area for screen specs and design decisions.

Learn:
- Information architecture.
- User flows and navigation.
- Visual hierarchy.
- Responsive layout.
- Translating requirements into UI states.

Done when:
- Every MVP screen has a reviewed wireframe/spec.
- No screen depends on invented API data.

## Frontend Phase B — Scaffold and app shell

Tasks:
- Create React + TypeScript + Vite app.
- Configure Tailwind and selected UI primitives.
- Add React Router.
- Add TanStack Query provider.
- Add environment configuration.
- Build the responsive shell: sidebar, top bar, content container, page heading.
- Add common loading, empty, error, and confirmation components.

Learn:
- React component composition.
- Props and component boundaries.
- Layout with CSS/Tailwind.
- Route nesting and layouts.
- Providers and application bootstrapping.

Done when:
- App shell renders on desktop and mobile.
- Navigation works between placeholder MVP routes.
- Shared visual primitives are consistent.

## Frontend Phase C — Authentication and workspace selection

Tasks:
- Build login and registration forms.
- Implement AuthSession abstraction.
- Integrate login/register/current-user/refresh APIs.
- Add protected routes.
- Fetch organizations after authentication.
- Build create-workspace and switch-workspace flows.
- Attach `x-org-id` to relevant requests.
- Handle zero, one, and multiple organizations.

Learn:
- Forms and client validation.
- HTTP request lifecycle.
- Authenticated route guards.
- Token lifecycle and browser storage trade-offs.
- Multi-tenant client context.

Done when:
- User can register, log in, create/select a workspace, refresh the page according to the agreed session strategy, switch workspace, and log out locally.
- Switching workspaces never shows stale data from the previous workspace.

## Frontend Phase D — Projects

Tasks:
- Build project list.
- Build create/edit project form.
- Build project detail header.
- Implement delete confirmation.
- Handle empty/loading/error/success states.
- Add correct query invalidation.

Learn:
- Typed API functions.
- TanStack Query query keys and mutations.
- Form state and validation.
- Data-driven rendering.
- Cache invalidation.

Done when:
- Authorized user can create, view, edit, and delete projects using the real API.
- Project data is always scoped to the selected organization.

## Frontend Phase E — Tasks and permissions

Tasks:
- Build task list/status board inside project details.
- Build create/edit task form.
- Add assignee selection using safe organization member data.
- Implement explicit status changes.
- Add task delete confirmation.
- Hide/disable actions according to known permissions for usability.
- Treat backend 401/403 responses as authoritative.
- Add optimistic updates only after ordinary mutations are stable.

Learn:
- Nested resource relationships.
- Server state and local UI state.
- Mutation lifecycle and optimistic rollback.
- Permission-aware UX.
- Concurrency and stale data.

Done when:
- A user can manage projects and tasks end to end.
- Cross-organization data cannot leak through the client cache.
- Failed updates never leave the UI falsely showing success.

## Frontend Phase F — Members and production quality

Tasks:
- Build member list from safe API DTO.
- Invite/add existing member.
- Update roles when permitted.
- Add responsive mobile navigation.
- Add accessible dialog/menu/form behavior.
- Add component tests and core browser tests.
- Add clear not-found and forbidden pages/states.
- Verify production environment configuration and CORS.

Learn:
- Access control as a UX concern versus actual server enforcement.
- Accessibility.
- Browser testing.
- Error boundaries and deployment configuration.

Done when:
- The primary TeamFlow user journey works from registration through workspace, project, tasks, and member management.
- Core journeys pass browser tests.

## Frontend Phase G — Backend capability surfaces (later)

Implement only as the backend phases are completed:
- Activity feed.
- Notification center and unread state.
- WebSocket updates and presence.
- File upload and attachment management.
- Search and advanced filtering.
- Better task-board interactions.

Done when:
- Each screen represents a working backend capability and has reconnection/failure behavior where relevant.

---

# 12. Quality requirements

Every screen must handle these states deliberately:

| State | Expected behavior |
|---|---|
| Initial loading | Show a skeleton or clear loading indicator; avoid blank pages |
| Empty | Explain what is missing and offer the next useful action |
| Success | Update the relevant page/cache and provide restrained confirmation |
| Validation error | Show the message beside the relevant field where possible |
| Unauthorized (401) | Refresh once if appropriate; otherwise return to login |
| Forbidden (403) | Explain that the user lacks permission; do not retry endlessly |
| Not found (404) | Show a clear not-found state and safe navigation back |
| Network/server error | Preserve form input where practical and provide retry |
| Slow request | Keep the user informed and prevent accidental duplicate submission |

## Responsive requirements

- Desktop: fixed/collapsible sidebar and full content area.
- Tablet: compact sidebar or drawer.
- Mobile: drawer navigation, full-width content, stacked forms, horizontally scrollable tables only when necessary.
- No horizontal overflow at common phone widths.
- Dialogs must fit the viewport and remain usable with the keyboard.

## Accessibility baseline

- Every input has a programmatic label.
- Icon-only buttons have accessible names.
- Interactive elements are keyboard reachable.
- Focus state is visible.
- Dialogs trap/restore focus appropriately (use a tested primitive).
- Colour is not the only way to communicate task status or errors.
- Text and controls have adequate contrast.

## Frontend security baseline

- Never place secrets in `VITE_*` variables; Vite exposes them to the browser bundle.
- Never trust client-side role checks as security enforcement.
- Never render unsafe HTML from user content.
- Keep auth/session storage behind one abstraction.
- Clear local session state on logout and terminal refresh failure.
- Do not log access or refresh tokens.
- Avoid putting tokens in URLs, query parameters, or analytics events.
- Use HTTPS in production.
- Configure API CORS for exact allowed origins.

---

# 13. Testing strategy

## Unit/component tests

Test:
- Form validation and submission behavior.
- Status labels and presentation.
- Permission-based control visibility.
- Error-state components.
- API error normalization.
- Auth state transitions.

## Integration tests

Test:
- API client attaches Authorization correctly.
- Organization-scoped requests include `x-org-id`.
- Workspace switching changes query keys and invalidates old data.
- Refresh handling does not create an infinite retry loop or a refresh storm.
- Mutations invalidate the correct queries.

## Browser-level tests

Keep a small, high-value Playwright suite:
1. Register/login.
2. Create/select a workspace.
3. Create a project.
4. Create a task.
5. Change task status.
6. Switch organization and verify resources are isolated.
7. Verify a member without permission cannot complete a forbidden operation.

Do not chase 100% frontend coverage. Test critical behavior and regressions.

---

# 14. Frontend definition of done

The first usable frontend is complete when a user can:

1. Register and log in.
2. Reach a protected dashboard.
3. Create a workspace or select an existing one.
4. Switch between organizations without stale or cross-tenant data.
5. View and manage projects.
6. Open a project and create/manage tasks.
7. Assign tasks to valid organization members.
8. Change task status.
9. See correct permission/error states.
10. Use the core app on desktop and mobile.

The app must use real backend endpoints, not hardcoded mock data for its main demo journey. It must have repeatable local setup, tests for critical flows, and clear deployment configuration.

---

# 15. Working agreement for ChatGPT-assisted implementation

When working on TeamFlow frontend, follow this sequence for each task:

1. **Understand:** state the user problem and the screen's responsibility.
2. **Contract:** inspect the backend endpoint and exact response/request shape.
3. **Design:** agree on hierarchy, components, interactions, and UI states.
4. **Plan:** define the smallest component/task breakdown.
5. **Implement:** write the code in small steps; explain important React/TypeScript concepts.
6. **Verify:** run the app, test the real API flow, inspect errors and responsive behavior.
7. **Review:** check state ownership, accessibility, security, and unnecessary complexity.
8. **Ship:** lint, typecheck, test, commit, and record what changed.

ChatGPT should generally act as:
- Product designer for user flows and screen hierarchy.
- Senior frontend mentor for React/TypeScript concepts.
- UI reviewer when screenshots or code are supplied.
- API integration reviewer to prevent frontend/backend contract drift.

ChatGPT should not:
- Invent fields or API capabilities.
- Generate a large frontend in one step and ask the developer to paste it blindly.
- Introduce libraries without a reason.
- hide backend bugs with frontend workarounds.
- Treat visual polish as a substitute for correct behavior.

## Immediate start sequence

Do not start coding every page yet. Follow this order:

1. Reconcile the local backend branch and current Swagger/API response contracts.
2. Finish the organization/project/task response boundary milestone on the backend.
3. Create the separate frontend app with Vite + React + TypeScript.
4. Design and implement the app shell.
5. Integrate authentication and workspace selection.
6. Integrate projects, then tasks.
7. Add members and permission-aware UX.
8. Add advanced backend-powered UI only when those backend capabilities exist.

**The next concrete frontend deliverable should be a reviewed dashboard shell design—not a complete frontend code dump.**

---

# 16. Final rule

The TeamFlow frontend must be simple enough to finish, good enough to demonstrate, and real enough to use.

Do not let frontend perfection become the next reason TeamFlow remains unfinished.
