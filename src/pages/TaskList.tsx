import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchTasks, fetchSectors } from '@/api/client';
import { fetchUsers } from '@/api/client';
import type { Task, Sector, User, TaskStatus } from '@/data/mock';
import StatusBadge from '@/components/StatusBadge';
import PriorityBadge from '@/components/PriorityBadge';
import TaskFormDialog from '@/components/TaskFormDialog';
import { Search, Plus } from 'lucide-react';

export default function TaskList() {
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editingTask,    setEditingTask]    = useState<Partial<Task> | undefined>(undefined);

  const openNewTask  = () => { setEditingTask(undefined); setTaskDialogOpen(true); };
  const openEditTask = (t: Task) => { setEditingTask(t); setTaskDialogOpen(true); };

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<TaskStatus | ''>('');
  const [filterSector, setFilterSector] = useState('');

  const { data: tasks   = [] } = useQuery<Task[]>   ({ queryKey: ['tasks'],   queryFn: fetchTasks });
  const { data: sectors = [] } = useQuery<Sector[]> ({ queryKey: ['sectors'], queryFn: fetchSectors });
  const { data: users   = [] } = useQuery<User[]>   ({ queryKey: ['users'],   queryFn: fetchUsers });

  const getUserById   = (id: string) => users.find(u => u.id === id);
  const getSectorById = (id: string) => sectors.find(s => s.id === id);

  const filtered = tasks.filter(t => {
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus && t.status !== filterStatus) return false;
    if (filterSector && t.sector_id !== filterSector) return false;
    return true;
  });

  return (
    <div className="p-6 max-w-[1400px]">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tarefas</h1>
          <p className="text-sm text-muted-foreground">Lista completa com filtros avançados</p>
        </div>
        <button
          onClick={openNewTask}
          className="flex items-center gap-2 h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="h-4 w-4" />
          Nova Tarefa
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar tarefa..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-md bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value as TaskStatus | '')}
          className="h-9 px-3 rounded-md bg-secondary border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Todos os status</option>
          <option value="backlog">Backlog</option>
          <option value="in_progress">Em Progresso</option>
          <option value="done">Concluído</option>
          <option value="canceled">Cancelado</option>
        </select>
        <select
          value={filterSector}
          onChange={e => setFilterSector(e.target.value)}
          className="h-9 px-3 rounded-md bg-secondary border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Todos os setores</option>
          {sectors.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="glass-card rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-4 py-3">Tarefa</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-4 py-3">Status</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-4 py-3">Prioridade</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-4 py-3">Setor</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-4 py-3">Responsável</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-4 py-3">Prazo</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(task => {
                const assignee = getUserById(task.assigned_to);
                const sector = getSectorById(task.sector_id);
                const isOverdue = new Date(task.due_date) < new Date() && task.status !== 'done' && task.status !== 'canceled';

                return (
                  <tr key={task.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => openEditTask(task)}>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-foreground">{task.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{task.description}</p>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={task.status} /></td>
                    <td className="px-4 py-3"><PriorityBadge priority={task.priority} /></td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{sector?.name}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[10px] font-bold">
                          {assignee?.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="text-sm text-foreground">{assignee?.name}</span>
                      </div>
                    </td>
                    <td className={`px-4 py-3 text-sm ${isOverdue ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                      {task.due_date}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            Nenhuma tarefa encontrada
          </div>
        )}
      </div>

      <TaskFormDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        initialData={editingTask}
      />
    </div>
  );
}
