import { Router } from 'express';
import { getDb } from '../database.js';

const router = Router();

// GET /api/review
router.get('/', (req, res) => {
  const db = getDb();
  const { page = 1, limit = 9, search } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 9);
  const offset = (pageNum - 1) * limitNum;

  try {
    let countQuery = 'SELECT COUNT(*) as total FROM recipes r WHERE 1=1';
    let dataQuery = `
      SELECT r.*, c.name as category_name FROM recipes r
      LEFT JOIN categories c ON r.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (search && search.trim() !== '') {
      const searchTerm = `%${search.trim()}%`;
      countQuery += ' AND (r.title LIKE ? OR r.short_description LIKE ? OR r.raw_text LIKE ?)';
      dataQuery += ' AND (r.title LIKE ? OR r.short_description LIKE ? OR r.raw_text LIKE ?)';
      params.push(searchTerm, searchTerm, searchTerm);
    }

    const countStmt = db.prepare(countQuery);
    const { total } = countStmt.get(...params);

    dataQuery += ' ORDER BY r.created_at DESC LIMIT ? OFFSET ?';
    const stmt = db.prepare(dataQuery);
    const rows = stmt.all(...params, limitNum, offset);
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
        totalPages: Math.ceil(total / limitNum) || 1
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
