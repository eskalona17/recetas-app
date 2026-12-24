import express from 'express';
import cors from 'cors';
import { getDb, closeDb } from './database.js';
import recipesRouter from './routes/recipes.js';
import categoriesRouter from './routes/categories.js';
import importRouter from './routes/import.js';
import reviewRouter from './routes/review.js';

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

// Montar rutas
app.use('/api/recipes', recipesRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/import', importRouter);
app.use('/api/review', reviewRouter);

app.get('/api/health', (_req, res) => {
  let dbStatus = 'disconnected';
  try {
    const db = getDb();
    const row = db.prepare('SELECT COUNT(*) AS total FROM recipes').get();
    dbStatus = `ok (recipes: ${row.total})`;
  } catch (e) {
    dbStatus = `error: ${e.message}`;
  }
  res.json({
    status: 'ok',
    service: 'recipes-backend',
    version: '1.0.0',
    database: dbStatus,
  });
});

// Graceful shutdown
process.on('SIGTERM', closeDb);
process.on('SIGINT', closeDb);

export { app, PORT };

