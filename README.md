# PPU Campus Explorer: Backend

The REST API of **PPU Campus Explorer**, a website to tour floors of Palestine Polytechnic University in 3D, in the
browser or in VR with a Meta Quest. It stores the accounts and the places (points of interest) shown in the tour.

**Live site:** https://campusvr.vercel.app

The website is in [CampusVR-Frontend](https://github.com/sicario-cs/CampusVR-Frontend).

## Stack

- Node.js 22 + Express 5
- MongoDB Atlas through Mongoose
- Accounts with bcrypt + JWT (roles: `user` and `admin`)

## Run it locally

```bash
npm install
npm run dev      # http://localhost:4000
```

Check it with `GET http://localhost:4000/api/health`.

## Tests

```bash
npm test                   # needs no database
npm run test:integration   # needs the local database: docker compose up -d mongo
```

- `npm test` calls every endpoint of the API with fake repositories (`test/fakes.js`).
- `npm run test:integration` runs the migrations, the seed and the API against a real MongoDB. It uses its own database,
  `campus-explorer-test`, and never reads `.env`.

GitHub Actions runs both on every pull request.

## Code style

```bash
npm run lint     # ESLint finds mistakes
npm run format   # Prettier formats the code
```

GitHub Actions checks both on every pull request.

## Settings

Copy `.env.example` to `.env` and fill it in:

- `MONGODB_URI`: your MongoDB Atlas connection string. In Atlas, allow your IP under **Network Access**.
- `JWT_SECRET`: any long random string, used to sign the login tokens.

`npm run migrate` prepares the database: it runs the files in `src/migrations/` that have not run yet, in order.

`npm run seed` fills an empty database with sample places. If there are places already, it changes nothing.

## Admin accounts

Anyone can sign up, but only as a normal user. Admin accounts come only from this script, which can also turn an
existing account into an admin (run it again to change the password):

```bash
npm run create-admin -- admin@example.com "a-strong-password"
```

## Run the whole site with Docker

This starts everything on your computer, with its own local database. It needs no `.env` and never touches the live
database. Clone both repos next to each other:

```
CampusVR/
├── CampusVR-Backend     (this repo: docker-compose.yml)
└── CampusVR-Frontend
```

Then, in this repo:

```bash
docker compose up -d --build
```

This starts three containers:

| Container | What it runs |
| --- | --- |
| `campusvr-mongo` | MongoDB, the local database |
| `campusvr-backend` | Node.js with the API |
| `campusvr-frontend` | nginx with the built website |

A fourth one, `campusvr-seed`, runs the migrations, fills the database the first time and then stops. It adds the sample places and two demo
accounts, which exist only in the local database:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `admin12345` |
| User | `user@example.com` | `user12345` |

Useful commands:

```bash
docker images                    # the images
docker compose ps                # the containers and their health
docker compose logs -f backend   # what the API prints
docker compose down              # stop and remove the containers (the data stays)
docker compose down -v           # also delete the local data, to start again from the seed
```

Open http://localhost:8080 (Meta Quest: `https://<your-pc-ip>:8443`). The API is not published to the host: nginx in
the frontend container forwards `/api` to it. To create another local admin:

```bash
docker compose run --rm backend npm run create-admin -- admin@example.com "a-strong-password"
```

## Design patterns

| Pattern | Where | Why |
| --- | --- | --- |
| Singleton | `src/db.js` (`Database.getInstance()`) | The whole API shares one database connection |
| Repository | `src/repositories/` | Routes don't know about MongoDB; all queries are in one place |
| Factory | `createApp()` in `src/app.js` | Builds the API from the parts it is given, so tests can pass fake ones |
| Chain of Responsibility | Express middleware in `src/app.js` and `src/auth.js` | Each step (database check, login, admin) handles the request or passes it on |

## CI/CD

GitHub Actions (`.github/workflows/ci.yml`) and the hosting do everything by themselves:

| When | What happens |
| --- | --- |
| A pull request is opened or updated | GitHub Actions checks the code style and runs the tests |
| A pull request is merged to `main` | 1. GitHub Actions runs the same checks again<br>2. It publishes the Docker image `ghcr.io/sicario-cs/campusvr-backend`<br>3. Render builds and deploys the API, once the checks have passed |

## Hosting

The API runs on Render at https://campusvr-backend.onrender.com, set up by `render.yaml`: Render builds the `Dockerfile` and deploys every merge to `main` once
its tests pass. `MONGODB_URI` is typed in the Render dashboard, and Atlas must allow connections from anywhere
(**Network Access**, `0.0.0.0/0`). The free plan sleeps when nobody uses it, so the first request can take about a minute.

## API

Interactive documentation (Swagger UI): https://campusvr.vercel.app/api/docs, or
http://localhost:4000/api/docs when you run it locally.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | – | `{ status, database }` |
| POST | `/api/auth/register` | – | `{ name, email, password }` → `{ token, user }` (always role `user`; 409 if the email is taken) |
| POST | `/api/auth/login` | – | `{ email, password }` → `{ token, user: { name, email, role } }` (401 if wrong) |
| GET | `/api/pois?floor=korean-4` | – | Places of a floor |
| GET | `/api/pois/:id` | – | One place |
| POST | `/api/pois` | admin | Create a place (`floor`, `name {en, ar}`, `description {en, ar}`, `category`, `position {x, y, z}`) |
| PUT | `/api/pois/:id` | admin | Update a place (same fields) |
| DELETE | `/api/pois/:id` | admin | Delete a place |

Guests can read the places without an account. "admin" means the header `Authorization: Bearer <token>` with the token
of an admin. Without a valid token the API answers 401, a normal user trying to change places gets 403, and missing or
invalid fields give 400.
