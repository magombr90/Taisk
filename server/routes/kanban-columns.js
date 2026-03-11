import { Router } from 'express';
import { pool } from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET /api/kanban-columns
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM kanban_columns ORDER BY position ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/kanban-columns
router.post('/', async (req, res) => {
  try {
    const { key_name, label, color } = req.body;
    const id = uuidv4();
    const [maxPos] = await pool.query(
      'SELECT COALESCE(MAX(position), -1) + 1 AS next_pos FROM kanban_columns'
    );
    const position = maxPos[0].next_pos;
    await pool.query(
      `INSERT INTO kanban_columns (id, key_name, label, color, position) VALUES (?, ?, ?, ?, ?)`,
      [id, key_name, label, color || '#94a3b8', position]
    );
    const [rows] = await pool.query('SELECT * FROM kanban_columns WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/kanban-columns/:id
router.put('/:id', async (req, res) => {
  try {
    const { key_name, label, color, position } = req.body;
    const [existing] = await pool.query('SELECT * FROM kanban_columns WHERE id = ?', [req.params.id]);
    if (!existing.length) return res.status(404).json({ error: 'Coluna não encontrada' });
    await pool.query(
      `UPDATE kanban_columns SET key_name=?, label=?, color=?, position=? WHERE id=?`,
      [
        key_name  ?? existing[0].key_name,
        label     ?? existing[0].label,
        color     ?? existing[0].color,
        position  ?? existing[0].position,
        req.params.id,
      ]
    );
    const [rows] = await pool.query('SELECT * FROM kanban_columns WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/kanban-columns/:id
router.delete('/:id', async (req, res) => {
  try {
    const [col] = await pool.query('SELECT * FROM kanban_columns WHERE id = ?', [req.params.id]);
    if (!col.length) return res.status(404).json({ error: 'Coluna não encontrada' });

    const [tasks] = await pool.query(
      'SELECT COUNT(*) AS cnt FROM tasks WHERE status = ?',
      [col[0].key_name]
    );
    if (tasks[0].cnt > 0) {
      return res.status(400).json({
        error: `Existem ${tasks[0].cnt} tarefa(s) nesta coluna. Mova-as para outra coluna antes de excluir.`,
      });
    }

    await pool.query('DELETE FROM kanban_columns WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
