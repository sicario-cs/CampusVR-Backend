# PPU Campus Explorer: Backend

The REST API of **PPU Campus Explorer**, a website to tour floors of Palestine Polytechnic University in 3D, in the
browser or in VR with a Meta Quest. It stores the accounts and the places (points of interest) shown in the tour.

The website is in [CampusVR-Frontend](https://github.com/sicario-cs/CampusVR-Frontend).

## Stack

- Node.js 22 + Express 5

## Run it locally

```bash
npm install
npm run dev      # http://localhost:4000
```

Check it with `GET http://localhost:4000/api/health`.
