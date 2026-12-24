import { Router } from 'express';
import { getDb } from '../database.js';

const router = Router();

// GET /api/recipes
router.get('/', (req, res) => {
  const db = getDb();
  const { categoria, search, favorite, status, page = 1, limit = 9 } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 9);
  const offset = (pageNum - 1) * limitNum;

  let whereClause = `WHERE 1=1`;
  const params = [];

  if (status) {
    whereClause += ` AND r.review_status = ?`;
    params.push(status);
  } else {
    whereClause += ` AND r.review_status = 'approved'`;
  }

  if (categoria && categoria !== 'todas') {
    whereClause += ` AND c.normalized_name = ?`;
    params.push(categoria.toLowerCase().trim());
  }

  if (search) {
    whereClause += ` AND (r.title LIKE ? OR r.short_description LIKE ? OR r.raw_text LIKE ?)`;
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  if (favorite === 'true') {
    whereClause += ` AND r.is_favorite = 1`;
  }

  try {
    // 1. Contar total de registros para paginación
    const countQuery = `
      SELECT COUNT(*) as total 
      FROM recipes r 
      LEFT JOIN categories c ON r.category_id = c.id 
      ${whereClause}
    `;
    const countStmt = db.prepare(countQuery);
    const { total } = countStmt.get(...params);

    // 2. Obtener la página actual de registros con LIMIT y OFFSET
    const dataQuery = `
      SELECT r.*, c.name as category_name 
      FROM recipes r 
      LEFT JOIN categories c ON r.category_id = c.id 
      ${whereClause}
      ORDER BY r.created_at DESC
      LIMIT ? OFFSET ?
    `;
    const dataStmt = db.prepare(dataQuery);
    const rows = dataStmt.all(...params, limitNum, offset);

    // Parsear JSON fields
    const parsed = rows.map(r => ({
      ...r,
      ingredients: JSON.parse(r.ingredients || '[]'),
      steps: JSON.parse(r.steps || '[]'),
      is_favorite: Boolean(r.is_favorite)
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

// GET /api/recipes/:id
router.get('/:id', (req, res) => {
  const db = getDb();
  try {
    const stmt = db.prepare(`
      SELECT r.*, c.name as category_name 
      FROM recipes r 
      LEFT JOIN categories c ON r.category_id = c.id 
      WHERE r.id = ?
    `);
    const row = stmt.get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Receta no encontrada' });

    res.json({
      ...row,
      ingredients: JSON.parse(row.ingredients || '[]'),
      steps: JSON.parse(row.steps || '[]'),
      is_favorite: Boolean(row.is_favorite)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/recipes
router.post('/', (req, res) => {
  const db = getDb();
  const {
    title, short_description, ingredients, steps, estimated_time,
    servings, category_id, source_platform, source_url, image_url, review_status
  } = req.body;

  if (!title) return res.status(400).json({ error: 'El título es obligatorio' });

  try {
    const stmt = db.prepare(`
      INSERT INTO recipes (
        title, short_description, ingredients, steps, estimated_time,
        servings, category_id, source_platform, source_url, image_url, review_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(
      title,
      short_description || '',
      JSON.stringify(ingredients || []),
      JSON.stringify(steps || []),
      estimated_time || '',
      servings || '',
      category_id || null,
      source_platform || 'Manual',
      source_url || '',
      image_url || '',
      review_status || 'approved'
    );
    res.status(201).json({ id: info.lastInsertRowid, message: 'Receta creada correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/recipes/:id
router.put('/:id', (req, res) => {
  const db = getDb();
  const {
    title, short_description, ingredients, steps, estimated_time,
    servings, category_id, source_platform, source_url, image_url, review_status, is_favorite
  } = req.body;

  try {
    const stmt = db.prepare(`
      UPDATE recipes SET
        title = COALESCE(?, title),
        short_description = COALESCE(?, short_description),
        ingredients = COALESCE(?, ingredients),
        steps = COALESCE(?, steps),
        estimated_time = COALESCE(?, estimated_time),
        servings = COALESCE(?, servings),
        category_id = COALESCE(?, category_id),
        source_platform = COALESCE(?, source_platform),
        source_url = COALESCE(?, source_url),
        image_url = COALESCE(?, image_url),
        review_status = COALESCE(?, review_status),
        is_favorite = COALESCE(?, is_favorite),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    stmt.run(
      title,
      short_description,
      ingredients ? JSON.stringify(ingredients) : null,
      steps ? JSON.stringify(steps) : null,
      estimated_time,
      servings,
      category_id,
      source_platform,
      source_url,
      image_url,
      review_status,
      is_favorite !== undefined ? (is_favorite ? 1 : 0) : null,
      req.params.id
    );
    res.json({ message: 'Receta actualizada correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/recipes/:id
router.delete('/:id', (req, res) => {
  const db = getDb();
  try {
    const stmt = db.prepare('DELETE FROM recipes WHERE id = ?');
    stmt.run(req.params.id);
    res.json({ message: 'Receta eliminada correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
