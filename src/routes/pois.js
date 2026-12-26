import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAdmin, requireLogin } from '../auth.js';

// Fields an admin may set (anything else in the request body is ignored)
const FIELDS = ['floor', 'name', 'description', 'category', 'position'];
const pickFields = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const checkId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid id' });
  next();
};

// Anyone can see POIs, even guests without an account; only admins can change them
export default function createPoisRouter(pois) {
  const router = Router();
  const adminOnly = [requireLogin, requireAdmin];

  // GET /api/pois?floor=korean-4  -> all POIs (optionally for one floor)
  router.get('/', async (req, res) => {
    res.json(await pois.findAll(req.query.floor ? String(req.query.floor) : undefined));
  });

  // GET /api/pois/:id  -> a single POI
  router.get('/:id', checkId, async (req, res) => {
    const poi = await pois.findById(req.params.id);
    if (!poi) return res.status(404).json({ error: 'POI not found' });
    res.json(poi);
  });

  // POST /api/pois  (admin)  -> new POI, added at the end of its floor's list
  router.post('/', adminOnly, async (req, res) => {
    res.status(201).json(await pois.create(pickFields(req.body)));
  });

  // PUT /api/pois/:id  (admin)  -> update a POI
  router.put('/:id', adminOnly, checkId, async (req, res) => {
    const poi = await pois.update(req.params.id, pickFields(req.body));
    if (!poi) return res.status(404).json({ error: 'POI not found' });
    res.json(poi);
  });

  // DELETE /api/pois/:id  (admin)
  router.delete('/:id', adminOnly, checkId, async (req, res) => {
    const poi = await pois.delete(req.params.id);
    if (!poi) return res.status(404).json({ error: 'POI not found' });
    res.status(204).end();
  });

  return router;
}
