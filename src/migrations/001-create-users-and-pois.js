// The first version of the database: both collections and their indexes
export async function up(db) {
  const existing = (await db.listCollections().toArray()).map((c) => c.name);
  for (const name of ['users', 'pois']) {
    if (!existing.includes(name)) await db.createCollection(name);
  }
  await db.collection('users').createIndex({ email: 1 }, { unique: true }); // one account per email
  await db.collection('pois').createIndex({ floor: 1 }); // the tour loads the places of one floor
}
