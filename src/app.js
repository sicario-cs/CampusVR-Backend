import express from 'express';
import swaggerUi from 'swagger-ui-express';
import openapi from './openapi.js';
import createAuthRouter from './routes/auth.js';
import createPoisRouter from './routes/pois.js';

// Factory: builds the API from the parts it needs. The server passes the real database and
// repositories; the tests can pass fake ones.
export function createApp({ database, users, pois }) {
  const app = express();
  app.use(express.json());

  // Answer quickly with 503 instead of hanging when the database is not connected
  const requireDb = (req, res, next) => {
    if (!database.isConnected()) return res.status(503).json({ error: 'Database is not connected' });
    next();
  };

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', database: database.isConnected() ? 'connected' : 'disconnected' });
  });

  // API documentation
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'Campus Explorer API' }));

  app.use('/api/auth', requireDb, createAuthRouter(users));
  app.use('/api/pois', requireDb, createPoisRouter(pois));

  // Unknown routes
  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Any error thrown inside a route ends up here (Express 5 also catches async errors)
  // eslint-disable-next-line no-unused-vars -- Express only sees an error handler if it has 4 parameters
  app.use((err, req, res, next) => {
    // Missing or wrong fields (Mongoose validation)
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ error: err.message });
    }
    // Unique field already used (e.g. an email that is already registered)
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Already exists' });
    }
    // Client errors from Express itself, e.g. invalid JSON in the body
    if (err.status >= 400 && err.status < 500) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
