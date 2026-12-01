# Admin API endpoints

The customers and technicians pages call `customersApi` and `techniciansApi` (in `endpoints/`) through the React Query hooks in `src/hooks/`. Each one has two modes:

| `NEXT_PUBLIC_USE_MOCKS` | Behaviour |
| --- | --- |
| `true` | Reads and writes the in-memory copy of `src/mocks/*.json`, with 300–500 ms of simulated latency. Changes reset on page reload. |
| anything else | Calls the backend at `NEXT_PUBLIC_API_URL` through `api` in `client.ts`. |

When the backend endpoints below are live, set `NEXT_PUBLIC_USE_MOCKS=false`. No UI changes are needed.

## Proposed REST contract (for the backend team)

All routes are relative to `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:3000/api/v1`). Response bodies use the shapes in `src/types/`.

| Method | Path | Body / query | Returns |
| --- | --- | --- | --- |
| GET | `/admin/stats` | — | `AdminStats` |
| GET | `/admin/customers` | `?search&status&page&pageSize&sort` | `PaginatedResponse<Customer>` |
| GET | `/admin/customers/:id` | — | `Customer` |
| PATCH | `/admin/customers/:id/status` | `{ status: AccountStatus }` | `Customer` |
| GET | `/admin/technicians` | `?search&verification&status&trade&available&page&pageSize&sort` | `PaginatedResponse<Technician>` |
| GET | `/admin/technicians/:id` | — | `Technician` |
| PATCH | `/admin/technicians/:id` | `TechnicianProfilePatch` | `Technician` |
| PATCH | `/admin/technicians/:id/status` | `{ status: AccountStatus }` | `Technician` |
| POST | `/admin/technicians/:id/verification/approve` | — | `Technician` |
| POST | `/admin/technicians/:id/verification/reject` | `{ reason: string }` | `Technician` |

<<<<<<< Updated upstream
### Enums and query semantics
=======
- Customers and users: `/users` with `{ data, pagination }`.
- Technicians: `/admin/technicians`; identity edits use the linked `/users/:id`.
- Categories: `/catalog/admin/categories` and `/catalog/categories/:id`.
  Fees are whole RWF amounts; zero is preserved.
- Jobs, ratings, counts: `/admin/jobs`, `/:id/rating`, and `/summary`.
- Technician matching and offers: `/admin/jobs/matching-technicians` and
  `/:jobId/propose-technician`.
- Chats combine `/admin/chat/rooms/by-job/:jobId`,
  `/admin/chat/rooms/:id/messages`, and the read-only
  `/admin/conversations/:id` negotiation history.
- Documents: `/admin/technicians/:id/documents` and `/admin/technician-documents`.
- Payments and disputes: `/admin/payments` and `/admin/disputes`.
- Broadcasts: `/admin/broadcasts/preview` and `/admin/broadcasts`.
- Landing ads: public `/ads`, admin `/admin/ads`, and multipart `/:id/image`.
- Password changes: `/auth/admin/change-password`; success requires signing in again.
>>>>>>> Stashed changes

- **Enums**
  - `AccountStatus`: `active | suspended | inactive`
  - `VerificationStatus`: `not_submitted | pending | verified | rejected`
  - `sort`: `newest` (default) | `oldest` | `name`
- **Services** (`trades`, same list as `SERVICE_CATEGORIES` and the mobile app): Electrical, Plumbing, HVAC, Appliance Repair, Car & Garage, Truck & Mechanical, Home Repair, General Maintenance.
- **`search`** matches name and email (case-insensitive) and phone digits.
- **`page`** starts at 1. `pageSize` defaults to 10.
- **Errors:** return a non-2xx status with `{ "message": "..." }`. The UI shows `message`, and a 404 on a detail route shows "not found".
- **Reviewer identity:** approving or rejecting should set `verification.reviewedAt` and `reviewedBy` from the authenticated admin.

## Broadcasts

The admin Broadcasts screen is currently mock-only. It estimates active customer/technician recipients and records a simulated broadcast in memory; it does **not** send SMS or create notifications in users' inboxes.

Before enabling real delivery, implement authenticated `GET /admin/broadcasts/recipients`, `GET /admin/broadcasts`, and `POST /admin/broadcasts` endpoints with server-side recipient filtering, delivery status tracking, provider integration, idempotency, and failure reporting. Add explicit SMS consent and opt-out handling before sending to real phone numbers, and comply with applicable messaging rules. The current UI requires an admin confirmation but the existing account model does not track consent.
