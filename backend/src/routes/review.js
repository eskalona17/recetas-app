import { Router } from 'express';
import { getDb } from '../database.js';

const router = Router();

// GET /api/review
router.get('/', (_req, res) => {
  const db = getDb();
  try {
    const stmt = db.prepare(`
      SELECT * FROM recipes 
      WHERE review_status IN ('pending', 'incomplete')
      ORDER BY telegram_date DESC
    `);
    const rows = stmt.all();
    const parsed = rows.map(r => ({
      ...r,
      ingredients: JSON.parse(r.ingredients || '[]'),
      steps: JSON.parse(r.steps || '[]')
    }));
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/review/:id/approve
router.put('/:id/approve', (req, res) => {
  const db = getDb();
  const { category_id } = req.body;
  try {
    const stmt = db.prepare(`
      UPDATE recipes 
      SET review_status = 'approved', category_id = COALESCE(?, category_id), updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    stmt.run(category_id || null, req.params.id);
    res.json({ message: 'Receta aprobada correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/review/:id/reject
router.put('/:id/reject', (req, res) => {
  const db = getDb();
  try {
    const stmt = db.prepare(`
      UPDATE recipes 
      SET review_status = 'rejected', updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    stmt.run(req.params.id);
    res.json({ message: 'Receta rechazada correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
