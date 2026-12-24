import { Router } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDb } from '../database.js';
import { processImport } from '../services/importer.js';

const router = Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_JSON_PATH = path.resolve(__dirname, '../../../result.json');

// POST /api/import/telegram/execute
router.post('/telegram/execute', (_req, res) => {
  const db = getDb();
  try {
    const stats = processImport(db, DEFAULT_JSON_PATH);
    res.json({
      message: 'Importación completada con éxito',
      stats
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/import/history
router.history = (_req, res) => {
  const db = getDb();
  try {
    const stmt = db.prepare('SELECT classification, COUNT(*) as count FROM imported_messages GROUP BY classification');
    const rows = stmt.all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

router.get('/history', router.history);

export default router;
