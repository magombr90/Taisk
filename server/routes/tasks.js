import { Router } from 'express';
import { pool } from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const dateStr = (v) => v ? (v instanceof Date ? v.toISOString().split('T')[0] : String(v).split('T')[0]) : v;
const formatTask = (t) => ({
  ...t,
  due_date:   dateStr(t.due_date),
  created_at: dateStr(t.created_at),
  updated_at: dateStr(t.updated_at),
});

const router = Router();

// GET /api/tasks
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tasks ORDER BY created_at DESC');
    res.json(rows.map(formatTask));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/tasks/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Tarefa não encontrada' });
    res.json(formatTask(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tasks
router.post('/', async (req, res) => {
  try {
    const { company_id, sector_id, title, description, status, priority, due_date, created_by, assigned_to } = req.body;
    const id = uuidv4();
    const today = new Date().toISOString().split('T')[0];
    await pool.query(
      `INSERT INTO tasks (id, company_id, sector_id, title, description, status, priority, due_date, created_by, assigned_to, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, company_id, sector_id, title, description || '', status || 'backlog', priority || 'medium', due_date, created_by, assigned_to, today, today]
    );
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [id]);
    res.status(201).json(formatTask(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/tasks/:id
router.put('/:id', async (req, res) => {
  try {
    const { title, description, status, priority, due_date, assigned_to, sector_id } = req.body;
    const today = new Date().toISOString().split('T')[0];
    await pool.query(
      `UPDATE tasks SET title=?, description=?, status=?, priority=?, due_date=?, assigned_to=?, sector_id=?, updated_at=? WHERE id=?`,
      [title, description, status, priority, due_date, assigned_to, sector_id, today, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Tarefa não encontrada' });
    res.json(formatTask(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/tasks/:id — atualização parcial
router.patch('/:id', async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (!existing.length) return res.status(404).json({ error: 'Tarefa não encontrada' });
    const t = existing[0];
    const { title, description, status, priority, due_date, assigned_to, sector_id } = req.body;
    const today = new Date().toISOString().split('T')[0];
    await pool.query(
      `UPDATE tasks SET title=?, description=?, status=?, priority=?, due_date=?, assigned_to=?, sector_id=?, updated_at=? WHERE id=?`,
      [
        title       ?? t.title,
        description ?? t.description,
        status      ?? t.status,
        priority    ?? t.priority,
        due_date    ?? dateStr(t.due_date),
        assigned_to ?? t.assigned_to,
        sector_id   ?? t.sector_id,
        today,
        req.params.id,
      ]
    );
    const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    res.json(formatTask(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Tarefa não encontrada' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
