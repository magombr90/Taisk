import type { Task, User, Sector, Company } from '@/data/mock';

export interface KanbanColumn {
  id: string;
  key_name: string;
  label: string;
  color: string;
  position: number;
}

const BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(error.error || 'Erro na requisição');
  }
  return res.json();
}

// ── Tasks ────────────────────────────────────────────────────────────────────
export const fetchTasks   = ()             => request<Task[]>('/tasks');
export const fetchTask    = (id: string)   => request<Task>(`/tasks/${id}`);
export const createTask   = (data: Omit<Task, 'id' | 'created_at' | 'updated_at'>) =>
  request<Task>('/tasks', { method: 'POST', body: JSON.stringify(data) });
export const updateTask   = (id: string, data: Partial<Task>) =>
  request<Task>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const patchTask    = (id: string, data: Partial<Task>) =>
  request<Task>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
export const deleteTask   = (id: string) =>
  request<{ success: boolean }>(`/tasks/${id}`, { method: 'DELETE' });

// ── Users ────────────────────────────────────────────────────────────────────
export const fetchUsers   = ()             => request<User[]>('/users');
export const fetchUser    = (id: string)   => request<User>(`/users/${id}`);
export const createUser   = (data: Omit<User, 'id'>) =>
  request<User>('/users', { method: 'POST', body: JSON.stringify(data) });
export const updateUser   = (id: string, data: Partial<User>) =>
  request<User>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteUser   = (id: string) =>
  request<{ success: boolean }>(`/users/${id}`, { method: 'DELETE' });

// ── Sectors ──────────────────────────────────────────────────────────────────
export const fetchSectors = ()             => request<Sector[]>('/sectors');
export const fetchSector  = (id: string)   => request<Sector>(`/sectors/${id}`);
export const createSector = (data: Omit<Sector, 'id'>) =>
  request<Sector>('/sectors', { method: 'POST', body: JSON.stringify(data) });
export const updateSector = (id: string, data: Partial<Sector>) =>
  request<Sector>(`/sectors/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteSector = (id: string) =>
  request<{ success: boolean }>(`/sectors/${id}`, { method: 'DELETE' });

// ── Company ──────────────────────────────────────────────────────────────────
export const fetchCompanies = () => request<Company[]>('/companies');

// ── Kanban Columns ────────────────────────────────────────────────────────────
export const fetchKanbanColumns  = ()                                 => request<KanbanColumn[]>('/kanban-columns');
export const createKanbanColumn  = (data: Omit<KanbanColumn, 'id'>)  => request<KanbanColumn>('/kanban-columns', { method: 'POST', body: JSON.stringify(data) });
export const updateKanbanColumn  = (id: string, data: Partial<KanbanColumn>) => request<KanbanColumn>(`/kanban-columns/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteKanbanColumn  = (id: string)                       => request<{ success: boolean }>(`/kanban-columns/${id}`, { method: 'DELETE' });
