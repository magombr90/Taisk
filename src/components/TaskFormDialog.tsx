import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchSectors, fetchUsers, fetchKanbanColumns,
  createTask, updateTask,
} from '@/api/client';
import type { Task, Sector, User } from '@/data/mock';
import type { KanbanColumn } from '@/api/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { X } from 'lucide-react';

interface TaskFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: Partial<Task>;
  defaultStatus?: string;
}

const PRIORITY_OPTIONS = [
  { value: 'low',    label: 'Baixa' },
  { value: 'medium', label: 'Média' },
  { value: 'high',   label: 'Alta' },
  { value: 'urgent', label: 'Urgente' },
];

const inputCls = 'w-full h-9 px-3 rounded-md bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary';
const selectCls = `${inputCls} cursor-pointer`;
const labelCls  = 'text-xs font-medium text-muted-foreground mb-1.5 block';

export default function TaskFormDialog({
  open, onOpenChange, initialData, defaultStatus,
}: TaskFormDialogProps) {
  const queryClient = useQueryClient();
  const isEditing = !!initialData?.id;

  const { data: sectors = [] } = useQuery<Sector[]>({ queryKey: ['sectors'], queryFn: fetchSectors });
  const { data: allUsers = [] } = useQuery<User[]>  ({ queryKey: ['users'],   queryFn: fetchUsers });
  const { data: columns = [] }  = useQuery<KanbanColumn[]>({ queryKey: ['kanban-columns'], queryFn: fetchKanbanColumns });

  const [title,       setTitle]       = useState('');
  const [description, setDescription] = useState('');
  const [priority,    setPriority]    = useState<Task['priority']>('medium');
  const [sectorId,    setSectorId]    = useState('');
  const [assignedTo,  setAssignedTo]  = useState('');
  const [dueDate,     setDueDate]     = useState('');
  const [status,      setStatus]      = useState('');

  useEffect(() => {
    if (open) {
      setTitle(initialData?.title ?? '');
      setDescription(initialData?.description ?? '');
      setPriority((initialData?.priority as Task['priority']) ?? 'medium');
      setSectorId(initialData?.sector_id ?? sectors[0]?.id ?? '');
      setAssignedTo(initialData?.assigned_to ?? '');
      setDueDate(initialData?.due_date ?? '');
      setStatus(initialData?.status ?? defaultStatus ?? columns[0]?.key_name ?? 'backlog');
    }
  }, [open]);

  const filteredUsers = sectorId
    ? allUsers.filter(u => u.sector_id === sectorId)
    : allUsers;

  const mutation = useMutation({
    mutationFn: (data: Parameters<typeof createTask>[0]) =>
      isEditing ? updateTask(initialData!.id!, data) : createTask(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      onOpenChange(false);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;
    mutation.mutate({
      company_id:  '1',
      sector_id:   sectorId || sectors[0]?.id || '1',
      title:       title.trim(),
      description: description.trim(),
      priority,
      status:      status || columns[0]?.key_name || 'backlog',
      due_date:    dueDate,
      created_by:  '1',
      assigned_to: assignedTo || allUsers[0]?.id || '1',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-w-lg w-full">
        <DialogHeader>
          <DialogTitle className="text-foreground text-base">
            {isEditing ? 'Editar Tarefa' : 'Nova Tarefa'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-1">
          {/* Título */}
          <div>
            <label className={labelCls}>Título <span className="text-destructive">*</span></label>
            <input
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Ex: Revisar contrato com cliente..."
              className={inputCls}
            />
          </div>

          {/* Descrição */}
          <div>
            <label className={labelCls}>Descrição</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Detalhes da tarefa..."
              rows={3}
              className="w-full px-3 py-2 rounded-md bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            />
          </div>

          {/* Prioridade + Coluna */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Prioridade</label>
              <select value={priority} onChange={e => setPriority(e.target.value as Task['priority'])} className={selectCls}>
                {PRIORITY_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Coluna / Status</label>
              <select value={status} onChange={e => setStatus(e.target.value)} className={selectCls}>
                {columns.map(c => (
                  <option key={c.id} value={c.key_name}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Setor + Responsável */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Setor</label>
              <select
                value={sectorId}
                onChange={e => { setSectorId(e.target.value); setAssignedTo(''); }}
                className={selectCls}
              >
                <option value="">Todos os setores</option>
                {sectors.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Responsável</label>
              <select value={assignedTo} onChange={e => setAssignedTo(e.target.value)} className={selectCls}>
                <option value="">Selecione...</option>
                {filteredUsers.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Prazo */}
          <div>
            <label className={labelCls}>Prazo de Entrega <span className="text-destructive">*</span></label>
            <input
              required
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              className={inputCls}
            />
          </div>

          {/* Ações */}
          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-9 px-4 rounded-md bg-secondary text-secondary-foreground text-sm font-medium hover:bg-muted transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {mutation.isPending ? 'Salvando...' : (isEditing ? 'Salvar Alterações' : 'Criar Tarefa')}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
