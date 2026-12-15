import mongoose from 'mongoose';

// A Point of Interest (room, lab, office...) shown as a marker inside the 3D floor.
// Text fields are stored in both English and Arabic.
const poiSchema = new mongoose.Schema(
  {
    // Which floor model this POI belongs to (matches the floor id in the frontend config)
    floor: { type: String, required: true, index: true },

    name: {
      en: { type: String, required: true, trim: true },
      ar: { type: String, required: true, trim: true },
    },

    description: {
      en: { type: String, default: '', trim: true },
      ar: { type: String, default: '', trim: true },
    },

    category: {
      type: String,
      enum: ['hall', 'classroom', 'lab', 'office', 'facility', 'other'],
      default: 'other',
    },

    // A point on the floor (in the model's coordinates, meters) where the marker stands
    position: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
      z: { type: Number, required: true },
    },

    // Display order in the list
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.model('Poi', poiSchema);
