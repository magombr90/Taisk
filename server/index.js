import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase, pool } from './db.js';

import tasksRouter from './routes/tasks.js';
import usersRouter from './routes/users.js';
import sectorsRouter from './routes/sectors.js';
import kanbanColumnsRouter from './routes/kanban-columns.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:8080', 'http://127.0.0.1:5173', 'http://127.0.0.1:8080'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// Rotas da API
app.use('/api/tasks',          tasksRouter);
app.use('/api/users',          usersRouter);
app.use('/api/sectors',        sectorsRouter);
app.use('/api/kanban-columns', kanbanColumnsRouter);

// GET /api/companies — retorna a empresa principal
app.get('/api/companies', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM companies');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/seed — popula o banco com os dados iniciais (mock)
app.post('/api/seed', async (req, res) => {
  try {
    const conn = await pool.getConnection();
    try {
      // Seed kanban_columns independente do restante
      const [existingCols] = await conn.query('SELECT COUNT(*) AS cnt FROM kanban_columns');
      if (existingCols[0].cnt === 0) {
        const kanbanCols = [
          ['col-1', 'backlog',     'Backlog',        '#94a3b8', 0],
          ['col-2', 'in_progress', 'Em Progresso',   '#3b82f6', 1],
          ['col-3', 'done',        'Concluído',       '#22c55e', 2],
          ['col-4', 'canceled',    'Cancelado',      '#ef4444', 3],
        ];
        for (const [id, key_name, label, color, position] of kanbanCols) {
          await conn.query(
            `INSERT INTO kanban_columns (id, key_name, label, color, position) VALUES (?, ?, ?, ?, ?)`,
            [id, key_name, label, color, position]
          );
        }
      }

      // Verifica se já existe dados principais
      const [existing] = await conn.query('SELECT COUNT(*) AS cnt FROM companies');
      if (existing[0].cnt > 0) {
        return res.json({ message: 'Banco já populado, seed ignorado.' });
      }

      // Empresa
      await conn.query(
        `INSERT INTO companies (id, name) VALUES ('1', 'Acme Corp')`
      );

      // Setores
      const sectors = [
        ['1', '1', 'Engenharia'],
        ['2', '1', 'Marketing'],
        ['3', '1', 'Vendas'],
        ['4', '1', 'Suporte'],
      ];
      for (const [id, company_id, name] of sectors) {
        await conn.query(
          `INSERT INTO sectors (id, company_id, name) VALUES (?, ?, ?)`,
          [id, company_id, name]
        );
      }

      // Usuários
      const users = [
        ['1', '1', '1', 'Ana Silva',    'ana@acme.com',    'admin'],
        ['2', '1', '1', 'Bruno Costa',  'bruno@acme.com',  'master'],
        ['3', '1', '2', 'Carla Dias',   'carla@acme.com',  'user'],
        ['4', '1', '3', 'Daniel Rocha', 'daniel@acme.com', 'user'],
        ['5', '1', '4', 'Eva Mendes',   'eva@acme.com',    'master'],
      ];
      for (const [id, company_id, sector_id, name, email, role] of users) {
        await conn.query(
          `INSERT INTO users (id, company_id, sector_id, name, email, role) VALUES (?, ?, ?, ?, ?, ?)`,
          [id, company_id, sector_id, name, email, role]
        );
      }

      // Tarefas
      const tasks = [
        ['1',  '1', '1', 'Refatorar módulo de autenticação',  'Migrar para JWT com refresh token',                    'in_progress', 'high',   '2026-03-05', '1', '2', '2026-02-20', '2026-02-25'],
        ['2',  '1', '1', 'Implementar WebSocket',             'Atualização em tempo real do Kanban',                  'backlog',     'medium', '2026-03-10', '1', '2', '2026-02-22', '2026-02-22'],
        ['3',  '1', '2', 'Campanha lançamento Q2',            'Preparar materiais para campanha do segundo trimestre', 'in_progress', 'urgent', '2026-03-01', '3', '3', '2026-02-18', '2026-02-26'],
        ['4',  '1', '2', 'Redesign do site',                  'Nova landing page com métricas',                       'backlog',     'low',    '2026-03-15', '1', '3', '2026-02-20', '2026-02-20'],
        ['5',  '1', '3', 'Follow-up leads Enterprise',        'Contatar 15 leads qualificados',                       'done',        'high',   '2026-02-28', '4', '4', '2026-02-15', '2026-02-27'],
        ['6',  '1', '3', 'Proposta comercial TechCo',         'Elaborar proposta para cliente TechCo',                'in_progress', 'urgent', '2026-02-28', '4', '4', '2026-02-24', '2026-02-26'],
        ['7',  '1', '4', 'Documentar API v2',                 'Swagger completo da nova API',                         'backlog',     'medium', '2026-03-08', '5', '5', '2026-02-21', '2026-02-21'],
        ['8',  '1', '4', 'Resolver tickets críticos',         'Priorizar e resolver 8 tickets P0',                    'done',        'urgent', '2026-02-26', '5', '5', '2026-02-19', '2026-02-26'],
        ['9',  '1', '1', 'Setup CI/CD pipeline',              'GitHub Actions com deploy automático',                 'done',        'high',   '2026-02-25', '1', '2', '2026-02-10', '2026-02-25'],
        ['10', '1', '2', 'Analytics dashboard interno',       'Painel de métricas para marketing',                    'canceled',    'low',    '2026-03-20', '3', '3', '2026-02-12', '2026-02-23'],
        ['11', '1', '3', 'Treinamento equipe CRM',            'Workshop de uso do novo CRM',                          'backlog',     'medium', '2026-03-12', '4', '4', '2026-02-25', '2026-02-25'],
        ['12', '1', '1', 'Migração banco de dados',           'Migrar de MySQL para PostgreSQL',                      'in_progress', 'high',   '2026-03-03', '1', '2', '2026-02-23', '2026-02-27'],
      ];
      for (const [id, company_id, sector_id, title, description, status, priority, due_date, created_by, assigned_to, created_at, updated_at] of tasks) {
        await conn.query(
          `INSERT INTO tasks (id, company_id, sector_id, title, description, status, priority, due_date, created_by, assigned_to, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [id, company_id, sector_id, title, description, status, priority, due_date, created_by, assigned_to, created_at, updated_at]
        );
      }

      res.json({ message: 'Seed executado com sucesso! Banco populado com dados iniciais.' });
    } finally {
      conn.release();
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Inicializa o banco e sobe o servidor
initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[Server] Rodando em http://localhost:${PORT}`);
      console.log(`[Server] Para popular o banco: POST http://localhost:${PORT}/api/seed`);
    });
  })
  .catch(err => {
    console.error('[Server] Falha ao inicializar banco de dados:', err.message);
    process.exit(1);
  });
