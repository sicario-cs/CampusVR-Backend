import { createApp } from './app.js';
import Database from './db.js';
import UserRepository from './repositories/UserRepository.js';
import PoiRepository from './repositories/PoiRepository.js';

const database = Database.getInstance();
const app = createApp({ database, users: new UserRepository(), pois: new PoiRepository() });

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));

database.connect();
