import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchUsers, fetchSectors, fetchTasks, createUser, updateUser } from '@/api/client';
import type { User, Sector, Task, UserRole } from '@/data/mock';
import { UserPlus, Mail, Shield, Briefcase, Search, Pencil } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const roleLabels: Record<UserRole, string> = {
  admin: 'Administrador',
  master: 'Gestor',
  user: 'Usuário',
};

const roleStyles: Record<UserRole, string> = {
  admin: 'bg-primary/15 text-primary',
  master: 'bg-warning/15 text-warning',
  user: 'bg-muted text-muted-foreground',
};

export default function Team() {
  const queryClient = useQueryClient();
  const { data: users   = [] } = useQuery<User[]>  ({ queryKey: ['users'],   queryFn: fetchUsers });
  const { data: sectors = [] } = useQuery<Sector[]>({ queryKey: ['sectors'], queryFn: fetchSectors });
  const { data: tasks   = [] } = useQuery<Task[]>  ({ queryKey: ['tasks'],   queryFn: fetchTasks });

  const getSectorById = (id: string) => sectors.find(s => s.id === id);

  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<User> }) => updateUser(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });

  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<UserRole | ''>('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('user');
  const [formSector, setFormSector] = useState('');

  const filtered = users.filter(u => {
    if (search && !u.name.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterRole && u.role !== filterRole) return false;
    return true;
  });

  const openNew = () => {
    setEditingUser(null);
    setFormName('');
    setFormEmail('');
    setFormRole('user');
    setFormSector(sectors[0]?.id || '');
    setDialogOpen(true);
  };

  const openEdit = (user: User) => {
    setEditingUser(user);
    setFormName(user.name);
    setFormEmail(user.email);
    setFormRole(user.role);
    setFormSector(user.sector_id);
    setDialogOpen(true);
  };

  const getUserTaskCount = (userId: string) => tasks.filter(t => t.assigned_to === userId && t.status !== 'done' && t.status !== 'canceled').length;
  const getUserDoneCount = (userId: string) => tasks.filter(t => t.assigned_to === userId && t.status === 'done').length;

  return (
    <div className="p-6 max-w-[1200px]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Equipe</h1>
          <p className="text-sm text-muted-foreground">{users.length} membros na organização</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
          <UserPlus className="h-4 w-4" />
          Novo Membro
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar por nome ou email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-md bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <select
          value={filterRole}
          onChange={e => setFilterRole(e.target.value as UserRole | '')}
          className="h-9 px-3 rounded-md bg-secondary border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Todos os papéis</option>
          <option value="admin">Administrador</option>
          <option value="master">Gestor</option>
          <option value="user">Usuário</option>
        </select>
      </div>

      {/* User Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(user => {
          const sector = getSectorById(user.sector_id);
          const openCount = getUserTaskCount(user.id);
          const doneCount = getUserDoneCount(user.id);

          return (
            <div key={user.id} className="glass-card-hover rounded-lg p-5 animate-slide-in">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">{user.name}</h3>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                      <Mail className="h-3 w-3" />
                      {user.email}
                    </div>
                  </div>
                </div>
                <button onClick={() => openEdit(user)} className="text-muted-foreground hover:text-foreground transition-colors p-1">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${roleStyles[user.role]}`}>
                  <Shield className="h-3 w-3" />
                  {roleLabels[user.role]}
                </span>
                {sector && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-muted text-muted-foreground">
                    <Briefcase className="h-3 w-3" />
                    {sector.name}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 pt-3 border-t border-border">
                <div className="text-center flex-1">
                  <p className="text-lg font-bold text-foreground">{openCount}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Abertas</p>
                </div>
                <div className="w-px h-8 bg-border" />
                <div className="text-center flex-1">
                  <p className="text-lg font-bold text-success">{doneCount}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Concluídas</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-muted-foreground text-sm">Nenhum membro encontrado</div>
      )}

      {/* Dialog - New/Edit User */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">{editingUser ? 'Editar Membro' : 'Novo Membro'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={e => {
            e.preventDefault();
            const payload = { sector_id: formSector, name: formName, email: formEmail, role: formRole };
            if (editingUser) {
              updateMutation.mutate({ id: editingUser.id, data: payload });
            } else {
              createMutation.mutate({ ...payload, company_id: '1', avatar: undefined });
            }
            setDialogOpen(false);
          }} className="space-y-4 mt-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Nome</label>
              <input value={formName} onChange={e => setFormName(e.target.value)} placeholder="Nome completo" className="w-full h-9 px-3 rounded-md bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Email</label>
              <input type="email" value={formEmail} onChange={e => setFormEmail(e.target.value)} placeholder="email@empresa.com" className="w-full h-9 px-3 rounded-md bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Papel</label>
                <select value={formRole} onChange={e => setFormRole(e.target.value as UserRole)} className="w-full h-9 px-3 rounded-md bg-secondary border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
                  <option value="user">Usuário</option>
                  <option value="master">Gestor</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Setor</label>
                <select value={formSector} onChange={e => setFormSector(e.target.value)} className="w-full h-9 px-3 rounded-md bg-secondary border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
                  {sectors.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDialogOpen(false)} className="h-9 px-4 rounded-md bg-secondary text-secondary-foreground text-sm font-medium hover:bg-muted transition-colors">
                Cancelar
              </button>
              <button type="submit" className="h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
                {editingUser ? 'Salvar' : 'Criar'}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
