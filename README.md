# PPU Campus Explorer: Backend

The REST API of **PPU Campus Explorer**, a website to tour floors of Palestine Polytechnic University in 3D, in the
browser or in VR with a Meta Quest. It stores the accounts and the places (points of interest) shown in the tour.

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

## Settings

Copy `.env.example` to `.env` and fill it in:

- `MONGODB_URI`: your MongoDB Atlas connection string. In Atlas, allow your IP under **Network Access**.
- `JWT_SECRET`: any long random string, used to sign the login tokens.

`npm run seed` fills the database with sample places. It replaces **all** places, so only use it on an empty
database.

## API

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | – | `{ status, database }` |
| POST | `/api/auth/register` | – | `{ name, email, password }` → `{ token, user }` (always role `user`; 409 if the email is taken) |
| POST | `/api/auth/login` | – | `{ email, password }` → `{ token, user: { name, email, role } }` (401 if wrong) |
| GET | `/api/pois?floor=korean-4` | login | Places of a floor |
| GET | `/api/pois/:id` | login | One place |
| POST | `/api/pois` | admin | Create a place (`floor`, `name {en, ar}`, `description {en, ar}`, `category`, `position {x, y, z}`) |
| PUT | `/api/pois/:id` | admin | Update a place (same fields) |
| DELETE | `/api/pois/:id` | admin | Delete a place |

"login" means the header `Authorization: Bearer <token>` from sign-up or login; "admin" means that token belongs to an
admin. Without a valid token the API answers 401, a normal user trying to change places gets 403, and missing or
invalid fields give 400.
