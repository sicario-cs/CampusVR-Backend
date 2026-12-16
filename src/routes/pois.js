import { Router } from 'express';
import mongoose from 'mongoose';
import Poi from '../models/Poi.js';
import { requireDb } from '../db.js';
import { requireAdmin, requireLogin } from '../auth.js';

// Everyone must be logged in to see POIs; only admins can change them
const router = Router();
router.use(requireDb, requireLogin);

// Fields an admin may set (anything else in the request body is ignored)
const FIELDS = ['floor', 'name', 'description', 'category', 'position'];
const pickFields = (body = {}) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const checkId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid id' });
  next();
};

// GET /api/pois?floor=korean-4  -> all POIs (optionally for one floor)
router.get('/', async (req, res) => {
  const filter = req.query.floor ? { floor: String(req.query.floor) } : {};
  const pois = await Poi.find(filter).sort({ order: 1, createdAt: 1 }).lean();
  res.json(pois);
});

// GET /api/pois/:id  -> a single POI
router.get('/:id', checkId, async (req, res) => {
  const poi = await Poi.findById(req.params.id).lean();
  if (!poi) return res.status(404).json({ error: 'POI not found' });
  res.json(poi);
});

// POST /api/pois  (admin)  -> new POI, added at the end of its floor's list
router.post('/', requireAdmin, async (req, res) => {
  const poi = new Poi(pickFields(req.body));
  const last = await Poi.findOne({ floor: poi.floor }).sort({ order: -1 });
  poi.order = last ? last.order + 1 : 0;
  await poi.save();
  res.status(201).json(poi);
});

// PUT /api/pois/:id  (admin)  -> update a POI
router.put('/:id', requireAdmin, checkId, async (req, res) => {
  const poi = await Poi.findById(req.params.id);
  if (!poi) return res.status(404).json({ error: 'POI not found' });
  poi.set(pickFields(req.body));
  await poi.save();
  res.json(poi);
});

// DELETE /api/pois/:id  (admin)
router.delete('/:id', requireAdmin, checkId, async (req, res) => {
  const poi = await Poi.findByIdAndDelete(req.params.id);
  if (!poi) return res.status(404).json({ error: 'POI not found' });
  res.status(204).end();
});

export default router;
