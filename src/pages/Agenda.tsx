import { useQuery } from '@tanstack/react-query';
import { fetchTasks, fetchUsers, fetchSectors } from '@/api/client';
import type { Task, User, Sector } from '@/data/mock';
import StatusBadge from '@/components/StatusBadge';
import PriorityBadge from '@/components/PriorityBadge';
import { CalendarDays } from 'lucide-react';
import { useState } from 'react';

export default function Agenda() {
  const [filterSector, setFilterSector] = useState('');

  const { data: tasks   = [] } = useQuery<Task[]>  ({ queryKey: ['tasks'],   queryFn: fetchTasks });
  const { data: users   = [] } = useQuery<User[]>  ({ queryKey: ['users'],   queryFn: fetchUsers });
  const { data: sectors = [] } = useQuery<Sector[]>({ queryKey: ['sectors'], queryFn: fetchSectors });

  const getUserById   = (id: string) => users.find(u => u.id === id);
  const getSectorById = (id: string) => sectors.find(s => s.id === id);

  const activeTasks = tasks
    .filter(t => t.status !== 'canceled')
    .filter(t => !filterSector || t.sector_id === filterSector)
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());

  // Group by date
  const grouped = activeTasks.reduce<Record<string, typeof activeTasks>>((acc, t) => {
    (acc[t.due_date] = acc[t.due_date] || []).push(t);
    return acc;
  }, {});

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="p-6 max-w-[900px]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Agenda</h1>
          <p className="text-sm text-muted-foreground">Tarefas organizadas por prazo</p>
        </div>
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

      <div className="space-y-6">
        {Object.entries(grouped).map(([date, dateTasks]) => {
          const isPast = date < today;
          const isToday = date === today;

          return (
            <div key={date} className="animate-slide-in">
              <div className="flex items-center gap-3 mb-3">
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${
                  isToday ? 'bg-primary/15 text-primary' : isPast ? 'bg-destructive/15 text-destructive' : 'bg-muted text-muted-foreground'
                }`}>
                  <CalendarDays className="h-3 w-3" />
                  {isToday ? 'Hoje' : date}
                  {isPast && !isToday && ' (Atrasado)'}
                </div>
                <div className="flex-1 h-px bg-border" />
              </div>

              <div className="space-y-2 pl-2">
                {dateTasks.map(task => {
                  const assignee = getUserById(task.assigned_to);
                  const sector = getSectorById(task.sector_id);
                  return (
                    <div key={task.id} className="glass-card-hover rounded-md p-4 flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">{task.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{task.description}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge status={task.status} />
                        <PriorityBadge priority={task.priority} />
                        {sector && <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{sector.name}</span>}
                        {assignee && (
                          <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[10px] font-bold" title={assignee.name}>
                            {assignee.name.split(' ').map(n => n[0]).join('')}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
