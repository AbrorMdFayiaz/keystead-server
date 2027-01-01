# Keystead API — Server

Keystead API is the Express backend for **Keystead**, a property rental and booking platform. It provides property discovery, user and role checks, tenant favorites and reviews, booking and payment workflows, owner operations, and administrator management endpoints.

The API uses MongoDB for application data and Stripe Checkout for reservation payments. It verifies JWTs issued by the Better Auth integration hosted in the Keystead Next.js client application.

## Project links

| Resource | Link |
|---|---|
| Live web application | [https://keystead-client.vercel.app](https://keystead-client.vercel.app) |
| Live API | [https://keystead-server.vercel.app](https://keystead-server.vercel.app) |
| Server repository | [AbrorMdFayiaz/keystead-server](https://github.com/AbrorMdFayiaz/keystead-server) |
| Client repository | [AbrorMdFayiaz/Keystead-Client](https://github.com/AbrorMdFayiaz/Keystead-Client) |

The root endpoint (`GET /`) returns `Keystead API is running`.

## Core capabilities

- **Property discovery:** returns approved listings, supports location/type/rent filtering, price sorting, and server-side pagination.
- **Property management:** provides owner listing creation, editing, and deletion, plus administrator moderation.
- **Authentication:** verifies Better Auth JWTs using the client's public JWKS endpoint.
- **Role-based authorization:** restricts tenant, owner, and administrator operations according to the role stored for the authenticated user.
- **Tenant operations:** supports profile lookup, favorites, reviews, and booking history.
- **Reservation payments:** creates Stripe Checkout sessions, checks the payment status with Stripe, and records a booking after successful payment verification.
- **Owner operations:** provides booking-request management and an earnings/property/booking summary, including monthly earnings data.
- **Administrator operations:** provides user/role management, property moderation, booking oversight, and transaction listing.

## Technology stack

| Area | Technologies |
|---|---|
| Runtime | Node.js (ES modules) |
| Web framework | Express 5 |
| Database | MongoDB Node.js driver 7 |
| Authentication | JWT verification with `jose` 6 and Better Auth JWKS |
| Payments | Stripe Node.js SDK 23 |
| Middleware/configuration | CORS, dotenv |
| Hosting | Vercel |

The versions above reflect the dependency declarations currently listed in `package.json`. Use the committed lockfile for reproducible installs.

## Getting started

### Prerequisites

- Node.js and npm.
- A MongoDB database/cluster.
- A running Keystead client application that hosts Better Auth and its JWKS endpoint.
- A Stripe account and secret API key for payment functionality.

### 1. Clone the repository

```bash
git clone https://github.com/AbrorMdFayiaz/keystead-server.git
cd keystead-server
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the supplied environment template:

```bash
cp .env.example .env
```

Set the values in `.env`:

```dotenv
PORT=5001
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/<database>?retryWrites=true&w=majority
DB_NAME=keystead
CLIENT_URL=http://localhost:3000
STRIPE_SECRET_KEY=sk_test_<your-stripe-secret-key>
```

| Variable | Purpose |
|---|---|
| `PORT` | Local server port. The project defaults to `5001`. |
| `MONGODB_URI` | MongoDB connection string. |
| `DB_NAME` | MongoDB database name. Defaults to `keystead` if omitted. |
| `CLIENT_URL` | Exact origin of the Next.js client application. Used for CORS, JWT issuer/audience validation, JWKS retrieval, and Stripe success/cancel redirects. |
| `STRIPE_SECRET_KEY` | Private Stripe API key used to create and retrieve Checkout sessions. |

Use the same MongoDB cluster and database name for the client and server so that Better Auth users and API user lookups refer to the same data. Keep all database and Stripe credentials private. Never commit `.env` or expose secret values through frontend variables.

### 4. Start the API

Development mode with Node's watch option:

```bash
npm run dev
```

Standard start command:

```bash
npm start
```

The API will be available at [http://localhost:5001](http://localhost:5001) when using the example `PORT` value.

### 5. Optional: insert sample properties

After configuring `.env`, run:

```bash
npm run seed
```

The seed script inserts eight sample property listings only when the `properties` collection is empty. It does not create user accounts. If properties already exist, the script leaves that collection unchanged.

## API routes

All routes below are relative to the API origin, for example `http://localhost:5001`. Routes marked **Bearer token required** expect a valid Better Auth JWT in the `Authorization` header. Role-restricted routes also check the authenticated user's current database role.

### Public routes

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | API availability response. |
| `GET` | `/api/properties/featured` | Returns up to six newest approved properties. |
| `GET` | `/api/properties` | Searches approved properties with filters, sorting, and pagination. |
| `GET` | `/api/reviews/featured` | Returns featured reviews for the public interface. |

The property listing endpoint accepts these query parameters:

| Parameter | Description |
|---|---|
| `location` | Case-insensitive location search. |
| `type` | Exact property type filter. |
| `minPrice` | Minimum rent. |
| `maxPrice` | Maximum rent. |
| `sort` | `low` for rent ascending or `high` for rent descending. If omitted or unrecognized, newest listings are returned first. |
| `page` | One-based page number; defaults to `1`. The API returns six items per page. |

Example:

```http
GET /api/properties?location=Khulna&type=House&minPrice=10000&maxPrice=30000&sort=low&page=1
```

The listing response contains `items`, `page`, and `totalPages`.

### Authenticated routes

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/properties/:id` | Bearer token | Fetch an approved property by ID. |
| `GET` | `/api/users/me` | Bearer token | Fetch the current user's profile. |
| `GET` | `/api/reviews/property/:id` | Bearer token | Fetch reviews for a property. |

### Tenant routes

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/favorites` | Tenant | List the current tenant's favorites. |
| `POST` | `/api/favorites/:id` | Tenant | Add a property to favorites. |
| `DELETE` | `/api/favorites/:id` | Tenant | Remove a property from favorites. |
| `POST` | `/api/reviews/property/:id` | Tenant | Submit a property review. |
| `GET` | `/api/bookings/mine` | Tenant | List the current tenant's bookings. |
| `POST` | `/api/payments/checkout/:id` | Tenant | Create a Stripe Checkout session for a property reservation. |
| `POST` | `/api/payments/confirm` | Tenant | Verify a completed Stripe Checkout session and record the booking. |

### Owner routes

All routes under `/api/owner` require the `owner` role.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/owner/summary` | Return owner earnings, property count, approved booking count, and monthly earnings data. |
| `GET` | `/api/owner/properties` | List the current owner's properties. |
| `POST` | `/api/owner/properties` | Create a property listing. |
| `PUT` | `/api/owner/properties/:id` | Update an owned property. |
| `DELETE` | `/api/owner/properties/:id` | Delete an owned property. |
| `GET` | `/api/owner/bookings` | List booking requests for the owner's properties. |
| `PATCH` | `/api/owner/bookings/:id` | Update a booking request status. |

### Administrator routes

All routes under `/api/admin` require the `admin` role.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/users` | List users. |
| `PATCH` | `/api/admin/users/:id` | Change a user's role. |
| `GET` | `/api/admin/properties` | List properties for moderation. |
| `PATCH` | `/api/admin/properties/:id/status` | Change a property's moderation status. |
| `PUT` | `/api/admin/properties/:id` | Update a property. |
| `DELETE` | `/api/admin/properties/:id` | Delete a property. |
| `GET` | `/api/admin/bookings` | List bookings. |
| `GET` | `/api/admin/transactions` | List payment transactions. |

## Authentication and request example

The client application hosts Better Auth at `/api/auth/*`. The API's `verifyToken` middleware reads the bearer token and verifies it against the client's JSON Web Key Set at:

```text
${CLIENT_URL}/api/auth/jwks
```

The JWT issuer and audience are also checked against `CLIENT_URL`. After verification, the API loads the corresponding user record and checks the stored role before allowing role-restricted operations.

Example authenticated request:

```bash
curl http://localhost:5001/api/users/me \
  -H "Authorization: Bearer <better-auth-jwt>"
```

The frontend's API helper obtains the token from Better Auth and attaches this header automatically for API calls made through that helper.

## Stripe reservation flow

1. An authenticated tenant requests a checkout session for an approved property.
2. The API reads the rent amount from MongoDB rather than trusting a price sent by the browser.
3. The API creates a Stripe Checkout Session in **BDT** and returns the Checkout URL.
4. After payment, the client sends the Checkout Session ID to `/api/payments/confirm`.
5. The API retrieves the session from Stripe, checks that its payment status is `paid` and that it belongs to the authenticated tenant, then records the booking. The database write is keyed by the Stripe session ID to prevent duplicate booking records if the confirmation request is repeated.

## Project structure

```text
.
├── index.js
├── db.js
├── .env.example
├── scripts/
│   └── seed.js
└── src/
    ├── config/
    │   └── stripe.js
    ├── controllers/
    ├── middleware/
    ├── routes/
    └── utils/
```

- `routes/` defines the Express route groups.
- `controllers/` contains request handlers and business logic.
- `middleware/` handles JWT verification, current-user loading, role checks, ObjectId validation, and error handling.
- `config/` contains Stripe configuration.
- `utils/` contains shared helpers such as pagination and safe regular-expression handling.

## NPM scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the API with Node's watch mode. |
| `npm start` | Start the API. |
| `npm run seed` | Insert sample properties if the properties collection is empty. |

## Deployment

The API is deployed on Vercel. For a separate deployment:

1. Import the server repository into Vercel.
2. Add `MONGODB_URI`, `DB_NAME`, `CLIENT_URL`, and `STRIPE_SECRET_KEY` in the Vercel environment settings. Set `PORT` only when required by the hosting environment.
3. Set `CLIENT_URL` to the exact public origin of the deployed Keystead client, for example `https://keystead-client.vercel.app`.
4. Confirm that the client has the matching MongoDB/auth configuration and that its `/api/auth/jwks` endpoint is publicly reachable.
5. Configure a Stripe key appropriate for the intended environment and redeploy.

Do not set `CLIENT_URL` to the API's own URL. It must point to the client application because the API uses it as the CORS origin and JWT issuer/audience, and to locate the Better Auth JWKS.

---

**Related project:** [Keystead Client](https://github.com/AbrorMdFayiaz/Keystead-Client) contains the Next.js application and Better Auth integration.
