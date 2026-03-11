import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchTasks, fetchUsers, fetchSectors, fetchKanbanColumns,
  patchTask, createKanbanColumn, updateKanbanColumn, deleteKanbanColumn,
} from '@/api/client';
import type { Task, User, Sector } from '@/data/mock';
import type { KanbanColumn } from '@/api/client';
import PriorityBadge from '@/components/PriorityBadge';
import TaskFormDialog from '@/components/TaskFormDialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { GripVertical, CalendarDays, Plus, Pencil, Trash2, Settings2 } from 'lucide-react';
import { toast } from 'sonner';

// ── Paleta de cores disponíveis para colunas ──────────────────────────────────
const COLUMN_COLORS = [
  { label: 'Cinza',    value: '#94a3b8' },
  { label: 'Azul',     value: '#3b82f6' },
  { label: 'Verde',    value: '#22c55e' },
  { label: 'Vermelho', value: '#ef4444' },
  { label: 'Amarelo',  value: '#f59e0b' },
  { label: 'Roxo',     value: '#8b5cf6' },
  { label: 'Rosa',     value: '#ec4899' },
  { label: 'Laranja',  value: '#f97316' },
];

const toKeyName = (label: string) =>
  label.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');

// ── Componente ────────────────────────────────────────────────────────────────
export default function Kanban() {
  const queryClient = useQueryClient();

  const { data: columns  = [] } = useQuery<KanbanColumn[]>({ queryKey: ['kanban-columns'], queryFn: fetchKanbanColumns });
  const { data: taskList = [] } = useQuery<Task[]>         ({ queryKey: ['tasks'],          queryFn: fetchTasks });
  const { data: users    = [] } = useQuery<User[]>         ({ queryKey: ['users'],          queryFn: fetchUsers });
  const { data: sectors  = [] } = useQuery<Sector[]>       ({ queryKey: ['sectors'],        queryFn: fetchSectors });

  const getUserById   = (id: string) => users.find(u => u.id === id);
  const getSectorById = (id: string) => sectors.find(s => s.id === id);

  // ── Drag & drop ──────────────────────────────────────────────────────────────
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);

  const moveMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => patchTask(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const handleDrop = (keyName: string) => {
    if (dragging) moveMutation.mutate({ id: dragging, status: keyName });
    setDragging(null);
    setDragOver(null);
  };

  // ── Task form ─────────────────────────────────────────────────────────────────
  const [taskDialogOpen,   setTaskDialogOpen]   = useState(false);
  const [editingTask,      setEditingTask]       = useState<Partial<Task> | undefined>(undefined);
  const [defaultColStatus, setDefaultColStatus]  = useState('');

  const openNewTask = (colKeyName: string) => {
    setEditingTask(undefined);
    setDefaultColStatus(colKeyName);
    setTaskDialogOpen(true);
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setDefaultColStatus(task.status);
    setTaskDialogOpen(true);
  };

  // ── Column form ───────────────────────────────────────────────────────────────
  const [colDialogOpen,  setColDialogOpen]  = useState(false);
  const [editingCol,     setEditingCol]     = useState<KanbanColumn | null>(null);
  const [colLabel,       setColLabel]       = useState('');
  const [colKeyName,     setColKeyName]     = useState('');
  const [colColor,       setColColor]       = useState('#94a3b8');
  const [keyNameEdited,  setKeyNameEdited]  = useState(false);

  const createColMutation = useMutation({
    mutationFn: createKanbanColumn,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['kanban-columns'] }); setColDialogOpen(false); },
    onError: (e: Error) => toast.error(e.message),
  });
  const updateColMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<KanbanColumn> }) => updateKanbanColumn(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['kanban-columns'] }); setColDialogOpen(false); },
    onError: (e: Error) => toast.error(e.message),
  });
  const deleteColMutation = useMutation({
    mutationFn: deleteKanbanColumn,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['kanban-columns'] }); setColDialogOpen(false); },
    onError: (e: Error) => toast.error(e.message),
  });

  const openNewColumn = () => {
    setEditingCol(null);
    setColLabel('');
    setColKeyName('');
    setColColor('#94a3b8');
    setKeyNameEdited(false);
    setColDialogOpen(true);
  };

  const openEditColumn = (col: KanbanColumn, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingCol(col);
    setColLabel(col.label);
    setColKeyName(col.key_name);
    setColColor(col.color);
    setKeyNameEdited(true);
    setColDialogOpen(true);
  };

  const handleLabelChange = (val: string) => {
    setColLabel(val);
    if (!keyNameEdited) setColKeyName(toKeyName(val));
  };

  const handleColSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!colLabel.trim() || !colKeyName.trim()) return;
    if (editingCol) {
      updateColMutation.mutate({
        id: editingCol.id,
        data: { label: colLabel, key_name: colKeyName, color: colColor, position: editingCol.position },
      });
    } else {
      createColMutation.mutate({ label: colLabel, key_name: colKeyName, color: colColor, position: columns.length });
    }
  };

  const handleDeleteColumn = () => {
    if (editingCol) deleteColMutation.mutate(editingCol.id);
  };

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Kanban</h1>
          <p className="text-sm text-muted-foreground">Arraste e solte para mover tarefas entre colunas</p>
        </div>
        <button
          onClick={() => openNewTask(columns[0]?.key_name ?? 'backlog')}
          className="flex items-center gap-2 h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="h-4 w-4" />
          Nova Tarefa
        </button>
      </div>

      {/* Board */}
      <div className="flex-1 flex gap-3 overflow-x-auto pb-4">
        {columns.map(col => {
          const colTasks = taskList.filter(t => t.status === col.key_name);
          return (
            <div
              key={col.id}
              className={`flex-1 min-w-[280px] max-w-[320px] flex flex-col rounded-lg transition-colors ${
                dragOver === col.key_name ? 'bg-primary/5 ring-1 ring-primary/30' : 'bg-muted/30'
              }`}
              onDragOver={e => { e.preventDefault(); setDragOver(col.key_name); }}
              onDragLeave={() => setDragOver(null)}
              onDrop={() => handleDrop(col.key_name)}
            >
              {/* Column header */}
              <div className="flex items-center gap-2 px-3 py-2.5 border-b border-border">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: col.color }} />
                <span className="text-sm font-semibold text-foreground flex-1 truncate">{col.label}</span>
                <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{colTasks.length}</span>
                <button
                  onClick={e => openEditColumn(col, e)}
                  className="text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded"
                  title="Editar coluna"
                >
                  <Pencil className="h-3 w-3" />
                </button>
              </div>

              {/* Cards */}
              <div className="flex-1 p-2 space-y-2 overflow-y-auto min-h-[80px]">
                {colTasks.map(task => {
                  const assignee = getUserById(task.assigned_to);
                  const sector   = getSectorById(task.sector_id);
                  const isOverdue = new Date(task.due_date) < new Date()
                    && task.status !== columns.find(c => c.key_name === 'done')?.key_name
                    && task.status !== columns.find(c => c.key_name === 'canceled')?.key_name;

                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => setDragging(task.id)}
                      onDragEnd={() => { setDragging(null); setDragOver(null); }}
                      className={`glass-card-hover rounded-md p-3 cursor-grab active:cursor-grabbing transition-all ${
                        dragging === task.id ? 'opacity-40 scale-95' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <button
                          onClick={() => openEditTask(task)}
                          className="text-sm font-medium text-foreground leading-snug text-left hover:text-primary transition-colors"
                        >
                          {task.title}
                        </button>
                        <GripVertical className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      </div>

                      {task.description && (
                        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{task.description}</p>
                      )}

                      <div className="flex items-center gap-1.5 flex-wrap mb-2">
                        <PriorityBadge priority={task.priority as any} />
                        {sector && (
                          <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                            {sector.name}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-border/50">
                        <div className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-destructive' : 'text-muted-foreground'}`}>
                          <CalendarDays className="h-3 w-3" />
                          {task.due_date}
                        </div>
                        {assignee && (
                          <div
                            className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[10px] font-bold"
                            title={assignee.name}
                          >
                            {assignee.name.split(' ').map((n: string) => n[0]).join('')}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add task button */}
              <button
                onClick={() => openNewTask(col.key_name)}
                className="flex items-center gap-1.5 w-full px-3 py-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors border-t border-border/50 rounded-b-lg"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar tarefa
              </button>
            </div>
          );
        })}

        {/* Add column button */}
        <div className="flex-none">
          <button
            onClick={openNewColumn}
            className="flex flex-col items-center justify-center gap-2 w-[220px] h-24 rounded-lg border-2 border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors"
          >
            <Settings2 className="h-5 w-5" />
            <span className="text-xs font-medium">Nova Coluna</span>
          </button>
        </div>
      </div>

      {/* ── Task Dialog ─────────────────────────────────────────────────────── */}
      <TaskFormDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        initialData={editingTask}
        defaultStatus={defaultColStatus}
      />

      {/* ── Column Dialog ────────────────────────────────────────────────────── */}
      <Dialog open={colDialogOpen} onOpenChange={setColDialogOpen}>
        <DialogContent className="bg-card border-border max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {editingCol ? 'Editar Coluna' : 'Nova Coluna'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleColSubmit} className="space-y-4 mt-2">
            {/* Label */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                Nome da Coluna <span className="text-destructive">*</span>
              </label>
              <input
                required
                value={colLabel}
                onChange={e => handleLabelChange(e.target.value)}
                placeholder="Ex: Em Revisão"
                className="w-full h-9 px-3 rounded-md bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Key name */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                Identificador (key)
                <span className="ml-1 text-[10px] text-muted-foreground/60">auto-gerado</span>
              </label>
              <input
                required
                value={colKeyName}
                onChange={e => { setColKeyName(e.target.value); setKeyNameEdited(true); }}
                placeholder="em_revisao"
                className="w-full h-9 px-3 rounded-md bg-secondary border border-border text-sm text-foreground font-mono placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Color */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">Cor</label>
              <div className="flex gap-2 flex-wrap">
                {COLUMN_COLORS.map(c => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    onClick={() => setColColor(c.value)}
                    className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${
                      colColor === c.value ? 'border-foreground scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
            </div>

            {/* Ações */}
            <div className="flex items-center justify-between pt-2 border-t border-border">
              {editingCol ? (
                <button
                  type="button"
                  onClick={handleDeleteColumn}
                  disabled={deleteColMutation.isPending}
                  className="flex items-center gap-1.5 h-9 px-3 rounded-md text-destructive hover:bg-destructive/10 text-sm font-medium transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Excluir
                </button>
              ) : <div />}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setColDialogOpen(false)}
                  className="h-9 px-4 rounded-md bg-secondary text-secondary-foreground text-sm font-medium hover:bg-muted transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={createColMutation.isPending || updateColMutation.isPending}
                  className="h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {editingCol ? 'Salvar' : 'Criar'}
                </button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
