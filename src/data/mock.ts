export type TaskStatus = 'backlog' | 'in_progress' | 'done' | 'canceled';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type UserRole = 'admin' | 'master' | 'user';

export interface Company {
  id: string;
  name: string;
}

export interface Sector {
  id: string;
  company_id: string;
  name: string;
}

export interface User {
  id: string;
  company_id: string;
  sector_id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Task {
  id: string;
  company_id: string;
  sector_id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string;
  created_by: string;
  assigned_to: string;
  created_at: string;
  updated_at: string;
}

export const company: Company = { id: '1', name: 'Acme Corp' };

export const sectors: Sector[] = [
  { id: '1', company_id: '1', name: 'Engenharia' },
  { id: '2', company_id: '1', name: 'Marketing' },
  { id: '3', company_id: '1', name: 'Vendas' },
  { id: '4', company_id: '1', name: 'Suporte' },
];

export const users: User[] = [
  { id: '1', company_id: '1', sector_id: '1', name: 'Ana Silva', email: 'ana@acme.com', role: 'admin' },
  { id: '2', company_id: '1', sector_id: '1', name: 'Bruno Costa', email: 'bruno@acme.com', role: 'master' },
  { id: '3', company_id: '1', sector_id: '2', name: 'Carla Dias', email: 'carla@acme.com', role: 'user' },
  { id: '4', company_id: '1', sector_id: '3', name: 'Daniel Rocha', email: 'daniel@acme.com', role: 'user' },
  { id: '5', company_id: '1', sector_id: '4', name: 'Eva Mendes', email: 'eva@acme.com', role: 'master' },
];

export const tasks: Task[] = [
  { id: '1', company_id: '1', sector_id: '1', title: 'Refatorar módulo de autenticação', description: 'Migrar para JWT com refresh token', status: 'in_progress', priority: 'high', due_date: '2026-03-05', created_by: '1', assigned_to: '2', created_at: '2026-02-20', updated_at: '2026-02-25' },
  { id: '2', company_id: '1', sector_id: '1', title: 'Implementar WebSocket', description: 'Atualização em tempo real do Kanban', status: 'backlog', priority: 'medium', due_date: '2026-03-10', created_by: '1', assigned_to: '2', created_at: '2026-02-22', updated_at: '2026-02-22' },
  { id: '3', company_id: '1', sector_id: '2', title: 'Campanha lançamento Q2', description: 'Preparar materiais para campanha do segundo trimestre', status: 'in_progress', priority: 'urgent', due_date: '2026-03-01', created_by: '3', assigned_to: '3', created_at: '2026-02-18', updated_at: '2026-02-26' },
  { id: '4', company_id: '1', sector_id: '2', title: 'Redesign do site', description: 'Nova landing page com métricas', status: 'backlog', priority: 'low', due_date: '2026-03-15', created_by: '1', assigned_to: '3', created_at: '2026-02-20', updated_at: '2026-02-20' },
  { id: '5', company_id: '1', sector_id: '3', title: 'Follow-up leads Enterprise', description: 'Contatar 15 leads qualificados', status: 'done', priority: 'high', due_date: '2026-02-28', created_by: '4', assigned_to: '4', created_at: '2026-02-15', updated_at: '2026-02-27' },
  { id: '6', company_id: '1', sector_id: '3', title: 'Proposta comercial TechCo', description: 'Elaborar proposta para cliente TechCo', status: 'in_progress', priority: 'urgent', due_date: '2026-02-28', created_by: '4', assigned_to: '4', created_at: '2026-02-24', updated_at: '2026-02-26' },
  { id: '7', company_id: '1', sector_id: '4', title: 'Documentar API v2', description: 'Swagger completo da nova API', status: 'backlog', priority: 'medium', due_date: '2026-03-08', created_by: '5', assigned_to: '5', created_at: '2026-02-21', updated_at: '2026-02-21' },
  { id: '8', company_id: '1', sector_id: '4', title: 'Resolver tickets críticos', description: 'Priorizar e resolver 8 tickets P0', status: 'done', priority: 'urgent', due_date: '2026-02-26', created_by: '5', assigned_to: '5', created_at: '2026-02-19', updated_at: '2026-02-26' },
  { id: '9', company_id: '1', sector_id: '1', title: 'Setup CI/CD pipeline', description: 'GitHub Actions com deploy automático', status: 'done', priority: 'high', due_date: '2026-02-25', created_by: '1', assigned_to: '2', created_at: '2026-02-10', updated_at: '2026-02-25' },
  { id: '10', company_id: '1', sector_id: '2', title: 'Analytics dashboard interno', description: 'Painel de métricas para marketing', status: 'canceled', priority: 'low', due_date: '2026-03-20', created_by: '3', assigned_to: '3', created_at: '2026-02-12', updated_at: '2026-02-23' },
  { id: '11', company_id: '1', sector_id: '3', title: 'Treinamento equipe CRM', description: 'Workshop de uso do novo CRM', status: 'backlog', priority: 'medium', due_date: '2026-03-12', created_by: '4', assigned_to: '4', created_at: '2026-02-25', updated_at: '2026-02-25' },
  { id: '12', company_id: '1', sector_id: '1', title: 'Migração banco de dados', description: 'Migrar de MySQL para PostgreSQL', status: 'in_progress', priority: 'high', due_date: '2026-03-03', created_by: '1', assigned_to: '2', created_at: '2026-02-23', updated_at: '2026-02-27' },
];

export const statusLabels: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  in_progress: 'Em Progresso',
  done: 'Concluído',
  canceled: 'Cancelado',
};

export const priorityLabels: Record<TaskPriority, string> = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
  urgent: 'Urgente',
};

export function getUserById(id: string) {
  return users.find(u => u.id === id);
}

export function getSectorById(id: string) {
  return sectors.find(s => s.id === id);
}
