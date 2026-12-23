# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- **Presentation tier decision:** Route components fetch through `src/api/client.ts`, use a shared `useApiData` hook, and render success data through `CapabilityCard`. Loading, empty, and accessible error states are handled in the shared card.
- **Logic tier decision:** Express routes remain thin and delegate to explicit service functions in `octofitService.ts`. Services validate inputs, translate invalid data into deliberate 4xx errors, and keep business behavior out of routes.
- **Data tier decision:** Mongoose schemas own required-field validation and Team's empty-members default. Seed logic remains idempotent and preserves unrelated records.
- **Activity tracking approach:** POST validates non-empty activity type, positive minutes, well-formed IDs, and existing user/team references. It stores `points` equal to submitted minutes and records the creation time in `occurredAt`.
- **Team management approach:** POST requires a non-empty name and mascot, accepts an optional members array, validates that all member IDs exist, and preserves submitted team fields.
- **Leaderboard approach:** Aggregate activity points by team, include teams with zero points, sort by descending total points with a deterministic team-name tie-break, and assign 1-based ranks.
- **Workout suggestions approach:** Find the requested user, inspect their latest activity, map run/cycle to endurance, walk to mobility, and strength to strength. If no activity focus is known, use the user's fitness goal. Return matching workouts with a reason explaining the selected focus; unknown users receive a deliberate 404.

## Test plan

Run these commands from the repository root:

| Check | Command | Result |
| --- | --- | --- |
| Data contracts | `npm run test:data --prefix octofit-tracker/backend` | Passed: 5/5 |
| API contracts | `npm run test:api --prefix octofit-tracker/backend` | Passed: 4/4 |
| Frontend contracts | `npm test --prefix octofit-tracker/frontend` | Passed: 15/15 |
| Backend type check | `npm run build --prefix octofit-tracker/backend` | Passed |
| Frontend type check and production build | `npm run build --prefix octofit-tracker/frontend` | Passed |

The data test verifies schema requirements and idempotent seed behavior. The API test verifies activity/team validation and creation, leaderboard ranking, and workout matching. The frontend test verifies route data rendering plus loading, empty, and accessible error states.
