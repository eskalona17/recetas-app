import { Router } from 'express';
import { getDb } from '../database.js';

const router = Router();

// GET /api/review
router.get('/', (req, res) => {
  const db = getDb();
  const { page = 1, limit = 9 } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 9);
  const offset = (pageNum - 1) * limitNum;

  try {
    const countStmt = db.prepare(`
      SELECT COUNT(*) as total FROM recipes
    `);
    const { total } = countStmt.get();

    const stmt = db.prepare(`
      SELECT r.*, c.name as category_name FROM recipes r
      LEFT JOIN categories c ON r.category_id = c.id
      ORDER BY r.created_at DESC
      LIMIT ? OFFSET ?
    `);
    const rows = stmt.all(limitNum, offset);
    const parsed = rows.map(r => ({
      ...r,
      ingredients: JSON.parse(r.ingredients || '[]'),
      steps: JSON.parse(r.steps || '[]')
    }));

    res.json({
      data: parsed,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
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
