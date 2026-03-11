import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchSectors, fetchUsers, fetchTasks, createSector, updateSector } from '@/api/client';
import type { Sector, User, Task } from '@/data/mock';
import { Plus, Building2, ListTodo, CheckCircle2, Pencil } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function Sectors() {
  const queryClient = useQueryClient();
  const { data: sectors = [] } = useQuery<Sector[]>({ queryKey: ['sectors'], queryFn: fetchSectors });
  const { data: users   = [] } = useQuery<User[]>  ({ queryKey: ['users'],   queryFn: fetchUsers });
  const { data: tasks   = [] } = useQuery<Task[]>  ({ queryKey: ['tasks'],   queryFn: fetchTasks });

  const createMutation = useMutation({
    mutationFn: createSector,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sectors'] }),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => updateSector(id, { name }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sectors'] }),
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSector, setEditingSector] = useState<Sector | null>(null);
  const [formName, setFormName] = useState('');

  const openNew = () => {
    setEditingSector(null);
    setFormName('');
    setDialogOpen(true);
  };

  const openEdit = (sector: Sector) => {
    setEditingSector(sector);
    setFormName(sector.name);
    setDialogOpen(true);
  };

  return (
    <div className="p-6 max-w-[1200px]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Setores</h1>
          <p className="text-sm text-muted-foreground">{sectors.length} setores cadastrados</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" />
          Novo Setor
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sectors.map(sector => {
          const sectorUsers = users.filter(u => u.sector_id === sector.id);
          const sectorTasks = tasks.filter(t => t.sector_id === sector.id);
          const openTasks = sectorTasks.filter(t => t.status !== 'done' && t.status !== 'canceled');
          const doneTasks = sectorTasks.filter(t => t.status === 'done');
          const overdueTasks = openTasks.filter(t => new Date(t.due_date) < new Date());

          return (
            <div key={sector.id} className="glass-card-hover rounded-lg p-5 animate-slide-in">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-foreground">{sector.name}</h3>
                    <p className="text-xs text-muted-foreground">{sectorUsers.length} membros</p>
                  </div>
                </div>
                <button onClick={() => openEdit(sector)} className="text-muted-foreground hover:text-foreground transition-colors p-1">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Members avatars */}
              <div className="flex items-center gap-1 mb-4">
                {sectorUsers.slice(0, 5).map(u => (
                  <div key={u.id} className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[10px] font-bold border-2 border-card -ml-1 first:ml-0" title={u.name}>
                    {u.name.split(' ').map(n => n[0]).join('')}
                  </div>
                ))}
                {sectorUsers.length > 5 && (
                  <span className="text-xs text-muted-foreground ml-1">+{sectorUsers.length - 5}</span>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <ListTodo className="h-3 w-3 text-info" />
                  </div>
                  <p className="text-lg font-bold text-foreground">{openTasks.length}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Abertas</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <CheckCircle2 className="h-3 w-3 text-success" />
                  </div>
                  <p className="text-lg font-bold text-success">{doneTasks.length}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Concluídas</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <span className="text-destructive text-xs">⚠</span>
                  </div>
                  <p className="text-lg font-bold text-destructive">{overdueTasks.length}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Atrasadas</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">{editingSector ? 'Editar Setor' : 'Novo Setor'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={e => {
            e.preventDefault();
            if (editingSector) {
              updateMutation.mutate({ id: editingSector.id, name: formName });
            } else {
              createMutation.mutate({ company_id: '1', name: formName });
            }
            setDialogOpen(false);
          }} className="space-y-4 mt-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Nome do Setor</label>
              <input value={formName} onChange={e => setFormName(e.target.value)} placeholder="Ex: Financeiro" className="w-full h-9 px-3 rounded-md bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDialogOpen(false)} className="h-9 px-4 rounded-md bg-secondary text-secondary-foreground text-sm font-medium hover:bg-muted transition-colors">Cancelar</button>
              <button type="submit" className="h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">{editingSector ? 'Salvar' : 'Criar'}</button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
