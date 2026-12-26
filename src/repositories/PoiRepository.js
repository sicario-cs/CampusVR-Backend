import Poi from '../models/Poi.js';

// Repository: the only place that reads and writes places in the database
export default class PoiRepository {
  // All places, or only the ones on one floor
  findAll(floor) {
    return Poi.find(floor ? { floor } : {})
      .sort({ order: 1, createdAt: 1 })
      .lean();
  }

  findById(id) {
    return Poi.findById(id).lean();
  }

  // New places go to the end of their floor's list
  async create(fields) {
    const poi = new Poi(fields);
    const last = await Poi.findOne({ floor: poi.floor }).sort({ order: -1 });
    poi.order = last ? last.order + 1 : 0;
    return poi.save();
  }

  // Returns null when the place doesn't exist
  async update(id, fields) {
    const poi = await Poi.findById(id);
    if (!poi) return null;
    poi.set(fields);
    return poi.save();
  }

  delete(id) {
    return Poi.findByIdAndDelete(id);
  }
}
