// Fills the database with sample POIs. It REPLACES all POIs in the database.
// Usage:  npm run seed          (locally)
//         docker compose run --rm backend npm run seed
//
// The names below are placeholders. Admins can add, edit and delete places from the
// website instead (log in at /login), so you usually only run this once.
// `floor` must match a floor id in Frontend/src/config.js.
import mongoose from 'mongoose';
import Poi from './models/Poi.js';

const pois = [
  // ---------- Building C - Floor 3 (floor height y = -1.25) ----------
  {
    floor: 'building-c-3',
    name: { en: 'Main Hall', ar: 'القاعة الرئيسية' },
    description: {
      en: 'The large open hall on this floor. A good place to start your tour.',
      ar: 'القاعة الكبيرة المفتوحة في هذا الطابق، ومكان مناسب لبداية الجولة.',
    },
    category: 'hall',
    position: { x: 1.5, y: -1.25, z: -6.5 },
  },
  {
    floor: 'building-c-3',
    name: { en: 'Study Area', ar: 'منطقة الدراسة' },
    description: {
      en: 'A quiet corner for students to study and work in groups.',
      ar: 'زاوية هادئة للطلاب للدراسة والعمل الجماعي.',
    },
    category: 'facility',
    position: { x: -6, y: -1.25, z: -4.5 },
  },
  {
    floor: 'building-c-3',
    name: { en: 'West Corridor', ar: 'الممر الغربي' },
    description: {
      en: 'Leads to the classrooms on the west side of the floor.',
      ar: 'يؤدي إلى القاعات الدراسية في الجهة الغربية من الطابق.',
    },
    category: 'other',
    position: { x: -9.5, y: -1.25, z: -3 },
  },
  {
    floor: 'building-c-3',
    name: { en: 'Central Corridor', ar: 'الممر الأوسط' },
    description: {
      en: 'Connects the main hall with the south hall.',
      ar: 'يربط القاعة الرئيسية بالقاعة الجنوبية.',
    },
    category: 'other',
    position: { x: 3, y: -1.25, z: 1 },
  },
  {
    floor: 'building-c-3',
    name: { en: 'South Hall', ar: 'القاعة الجنوبية' },
    description: {
      en: 'A second open space used for events and lab sessions.',
      ar: 'مساحة مفتوحة ثانية تُستخدم للفعاليات والجلسات العملية.',
    },
    category: 'lab',
    position: { x: 3, y: -1.25, z: 6.5 },
  },

  // ---------- Korean Building - Floor 4 (floor height y = -1.3) ----------
  {
    floor: 'korean-4',
    name: { en: 'North Room', ar: 'القاعة الشمالية' },
    description: {
      en: 'The room at the north end of the main corridor.',
      ar: 'القاعة الموجودة في الطرف الشمالي من الممر الرئيسي.',
    },
    category: 'classroom',
    position: { x: -11.5, y: -1.3, z: -16 },
  },
  {
    floor: 'korean-4',
    name: { en: 'Main Corridor', ar: 'الممر الرئيسي' },
    description: {
      en: 'The long corridor that connects the rooms on this floor.',
      ar: 'الممر الطويل الذي يصل بين القاعات في هذا الطابق.',
    },
    category: 'other',
    position: { x: -9, y: -1.3, z: -2 },
  },
  {
    floor: 'korean-4',
    name: { en: 'East Corridor', ar: 'الممر الشرقي' },
    description: {
      en: 'The corridor on the east side of the floor.',
      ar: 'الممر في الجهة الشرقية من الطابق.',
    },
    category: 'other',
    position: { x: 5, y: -1.3, z: 13.4 },
  },
  {
    floor: 'korean-4',
    name: { en: 'South Wing', ar: 'الجناح الجنوبي' },
    description: {
      en: 'The small wing at the south end of the floor.',
      ar: 'الجناح الصغير في الطرف الجنوبي من الطابق.',
    },
    category: 'other',
    position: { x: -6.8, y: -1.3, z: 16 },
  },
];

async function seed() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not set. Add it to the .env file first.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);

  await Poi.deleteMany({});
  await Poi.insertMany(pois.map((poi, i) => ({ ...poi, order: i })));
  console.log(`Seeded ${pois.length} POIs`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
