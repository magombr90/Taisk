import { Router } from 'express';
import { pool } from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET /api/sectors
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM sectors ORDER BY name ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sectors/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM sectors WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Setor não encontrado' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sectors
router.post('/', async (req, res) => {
  try {
    const { company_id, name } = req.body;
    const id = uuidv4();
    await pool.query(
      `INSERT INTO sectors (id, company_id, name) VALUES (?, ?, ?)`,
      [id, company_id, name]
    );
    const [rows] = await pool.query('SELECT * FROM sectors WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/sectors/:id
router.put('/:id', async (req, res) => {
  try {
    const { name } = req.body;
    await pool.query(`UPDATE sectors SET name=? WHERE id=?`, [name, req.params.id]);
    const [rows] = await pool.query('SELECT * FROM sectors WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Setor não encontrado' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/sectors/:id
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM sectors WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Setor não encontrado' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
