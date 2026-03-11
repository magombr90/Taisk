import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchTasks, fetchUsers, fetchSectors, updateTask } from '@/api/client';
import type { Task, TaskStatus, User, Sector } from '@/data/mock';
import { statusLabels } from '@/data/mock';
import PriorityBadge from '@/components/PriorityBadge';
import { GripVertical, CalendarDays } from 'lucide-react';

const columns: TaskStatus[] = ['backlog', 'in_progress', 'done', 'canceled'];

const columnColors: Record<TaskStatus, string> = {
  backlog: 'bg-muted-foreground',
  in_progress: 'bg-info',
  done: 'bg-success',
  canceled: 'bg-destructive',
};

export default function Kanban() {
  const queryClient = useQueryClient();
  const { data: taskList = [] } = useQuery<Task[]>({ queryKey: ['tasks'],   queryFn: fetchTasks });
  const { data: users    = [] } = useQuery<User[]>({ queryKey: ['users'],   queryFn: fetchUsers });
  const { data: sectors  = [] } = useQuery<Sector[]>({ queryKey: ['sectors'], queryFn: fetchSectors });

  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
      updateTask(id, { status, updated_at: new Date().toISOString().split('T')[0] }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const getUserById   = (id: string) => users.find(u => u.id === id);
  const getSectorById = (id: string) => sectors.find(s => s.id === id);

  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<TaskStatus | null>(null);

  const handleDragStart = (taskId: string) => {
    setDragging(taskId);
  };

  const handleDrop = (status: TaskStatus) => {
    if (dragging) {
      mutation.mutate({ id: dragging, status });
    }
    setDragging(null);
    setDragOver(null);
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Kanban</h1>
        <p className="text-sm text-muted-foreground">Arraste e solte para mover tarefas entre colunas</p>
      </div>

      <div className="flex-1 flex gap-4 overflow-x-auto pb-4">
        {columns.map(status => {
          const columnTasks = taskList.filter(t => t.status === status);
          return (
            <div
              key={status}
              className={`flex-1 min-w-[280px] flex flex-col rounded-lg transition-colors ${
                dragOver === status ? 'bg-primary/5 ring-1 ring-primary/20' : 'bg-muted/30'
              }`}
              onDragOver={e => { e.preventDefault(); setDragOver(status); }}
              onDragLeave={() => setDragOver(null)}
              onDrop={() => handleDrop(status)}
            >
              {/* Column Header */}
              <div className="flex items-center gap-2 p-3 border-b border-border">
                <div className={`w-2 h-2 rounded-full ${columnColors[status]}`} />
                <span className="text-sm font-semibold text-foreground">{statusLabels[status]}</span>
                <span className="ml-auto text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                  {columnTasks.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex-1 p-2 space-y-2 overflow-y-auto">
                {columnTasks.map(task => {
                  const assignee = getUserById(task.assigned_to);
                  const sector = getSectorById(task.sector_id);
                  const isOverdue = new Date(task.due_date) < new Date() && task.status !== 'done' && task.status !== 'canceled';

                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => handleDragStart(task.id)}
                      onDragEnd={() => { setDragging(null); setDragOver(null); }}
                      className={`glass-card-hover rounded-md p-3 cursor-grab active:cursor-grabbing transition-all ${
                        dragging === task.id ? 'opacity-40 scale-95' : 'opacity-100'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="text-sm font-medium text-foreground leading-snug">{task.title}</h4>
                        <GripVertical className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      </div>

                      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{task.description}</p>

                      <div className="flex items-center gap-2 flex-wrap">
                        <PriorityBadge priority={task.priority} />
                        {sector && (
                          <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{sector.name}</span>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-border">
                        <div className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-destructive' : 'text-muted-foreground'}`}>
                          <CalendarDays className="h-3 w-3" />
                          {task.due_date}
                        </div>
                        {assignee && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[10px] font-bold">
                              {assignee.name.split(' ').map(n => n[0]).join('')}
                            </div>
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
