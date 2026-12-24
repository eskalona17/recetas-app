import { Router } from 'express';
import { getDb } from '../database.js';

const router = Router();

// GET /api/categories
router.get('/', (_req, res) => {
  const db = getDb();
  try {
    const stmt = db.prepare(`
      SELECT c.*, COUNT(r.id) as recipe_count
      FROM categories c
      LEFT JOIN recipes r ON c.id = r.category_id AND r.review_status = 'approved'
      GROUP BY c.id
      ORDER BY c.name ASC
    `);
    const rows = stmt.all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/categories
router.post('/', (req, res) => {
  const db = getDb();
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'El nombre es obligatorio' });

  const normalized = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

  try {
    const stmt = db.prepare('INSERT INTO categories (name, normalized_name) VALUES (?, ?)');
    const info = stmt.run(name.trim(), normalized);
    res.status(201).json({ id: info.lastInsertRowid, name: name.trim() });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      res.status(400).json({ error: 'La categoría ya existe' });
    } else {
      res.status(500).json({ error: err.message });
    }
  }
});

// PUT /api/categories/:id
router.put('/:id', (req, res) => {
  const db = getDb();
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'El nombre es obligatorio' });

  const normalized = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

  try {
    const stmt = db.prepare('UPDATE categories SET name = ?, normalized_name = ? WHERE id = ?');
    stmt.run(name.trim(), normalized, req.params.id);
    res.json({ message: 'Categoría actualizada correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/categories/:id
router.delete('/:id', (req, res) => {
  const db = getDb();
  try {
    const stmt = db.prepare('DELETE FROM categories WHERE id = ?');
    stmt.run(req.params.id);
    res.json({ message: 'Categoría eliminada correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
