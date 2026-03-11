import { useState } from 'react';
import { Zap, Play, Pause, Plus, ExternalLink, Clock, CheckCircle2, AlertCircle, RefreshCw, Webhook } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface Workflow {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'inactive' | 'error';
  trigger: string;
  last_run: string;
  runs_today: number;
  created_by: string;
}

interface WebhookEntry {
  id: string;
  url: string;
  event: string;
  status: 'active' | 'inactive';
  last_triggered: string;
}

const mockWorkflows: Workflow[] = [
  { id: 'wf-1', name: 'Nova Tarefa → WhatsApp', description: 'Envia notificação via WhatsApp quando uma tarefa urgente é criada', status: 'active', trigger: 'task.created', last_run: '2026-02-27 14:30', runs_today: 12, created_by: 'Ana Silva' },
  { id: 'wf-2', name: 'Tarefa Atrasada → Email', description: 'Dispara email automático quando tarefa passa do prazo', status: 'active', trigger: 'task.overdue', last_run: '2026-02-27 09:00', runs_today: 3, created_by: 'Ana Silva' },
  { id: 'wf-3', name: 'Relatório Diário', description: 'Gera e envia relatório diário de produtividade por setor', status: 'active', trigger: 'schedule.daily', last_run: '2026-02-27 08:00', runs_today: 1, created_by: 'Eva Mendes' },
  { id: 'wf-4', name: 'Sync CRM → Tarefas', description: 'Importa leads do CRM como tarefas no setor de Vendas', status: 'inactive', trigger: 'webhook.external', last_run: '2026-02-25 16:45', runs_today: 0, created_by: 'Daniel Rocha' },
  { id: 'wf-5', name: 'IA Classificação', description: 'Classifica automaticamente a prioridade de novas tarefas com IA', status: 'error', trigger: 'task.created', last_run: '2026-02-27 13:15', runs_today: 8, created_by: 'Ana Silva' },
];

const mockWebhooks: WebhookEntry[] = [
  { id: 'wh-1', url: 'https://n8n.acme.com/webhook/erp-tasks', event: 'task.created', status: 'active', last_triggered: '2026-02-27 14:30' },
  { id: 'wh-2', url: 'https://n8n.acme.com/webhook/erp-status', event: 'task.status_changed', status: 'active', last_triggered: '2026-02-27 14:28' },
  { id: 'wh-3', url: 'https://zapier.com/hooks/catch/123/erp', event: 'task.completed', status: 'inactive', last_triggered: '2026-02-20 11:00' },
];

const statusConfig = {
  active: { icon: <CheckCircle2 className="h-3.5 w-3.5 text-success" />, label: 'Ativo', style: 'bg-success/15 text-success' },
  inactive: { icon: <Pause className="h-3.5 w-3.5 text-muted-foreground" />, label: 'Inativo', style: 'bg-muted text-muted-foreground' },
  error: { icon: <AlertCircle className="h-3.5 w-3.5 text-destructive" />, label: 'Erro', style: 'bg-destructive/15 text-destructive' },
};

export default function Automations() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formTrigger, setFormTrigger] = useState('task.created');

  const activeCount = mockWorkflows.filter(w => w.status === 'active').length;
  const totalRuns = mockWorkflows.reduce((sum, w) => sum + w.runs_today, 0);

  return (
    <div className="p-6 max-w-[1400px] space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            Automações
          </h1>
          <p className="text-sm text-muted-foreground">Workflows n8n e webhooks integrados</p>
        </div>
        <button onClick={() => setDialogOpen(true)} className="flex items-center gap-2 h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" />
          Novo Workflow
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="glass-card rounded-lg p-4 animate-slide-in">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Workflows</p>
          <p className="text-2xl font-bold text-foreground">{mockWorkflows.length}</p>
        </div>
        <div className="glass-card rounded-lg p-4 animate-slide-in">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Ativos</p>
          <p className="text-2xl font-bold text-success">{activeCount}</p>
        </div>
        <div className="glass-card rounded-lg p-4 animate-slide-in">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Execuções Hoje</p>
          <p className="text-2xl font-bold text-primary">{totalRuns}</p>
        </div>
        <div className="glass-card rounded-lg p-4 animate-slide-in">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Webhooks</p>
          <p className="text-2xl font-bold text-foreground">{mockWebhooks.length}</p>
        </div>
      </div>

      {/* Workflows */}
      <div className="glass-card rounded-lg p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <RefreshCw className="h-4 w-4 text-primary" />
          Workflows
        </h3>
        <div className="space-y-3">
          {mockWorkflows.map(wf => {
            const cfg = statusConfig[wf.status];
            return (
              <div key={wf.id} className="flex items-center gap-4 p-4 rounded-md bg-muted/20 hover:bg-muted/40 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-medium text-foreground">{wf.name}</h4>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${cfg.style}`}>
                      {cfg.icon} {cfg.label}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{wf.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span className="font-mono bg-muted px-1.5 py-0.5 rounded">{wf.trigger}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{wf.last_run}</span>
                    <span>{wf.runs_today} execuções hoje</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {wf.status === 'active' ? (
                    <button className="h-7 px-3 rounded text-xs font-medium bg-muted text-muted-foreground hover:bg-secondary transition-colors flex items-center gap-1">
                      <Pause className="h-3 w-3" /> Pausar
                    </button>
                  ) : (
                    <button className="h-7 px-3 rounded text-xs font-medium bg-success/15 text-success hover:bg-success/25 transition-colors flex items-center gap-1">
                      <Play className="h-3 w-3" /> Ativar
                    </button>
                  )}
                  <button className="text-muted-foreground hover:text-foreground transition-colors p-1">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Webhooks */}
      <div className="glass-card rounded-lg p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <Webhook className="h-4 w-4 text-primary" />
          Webhooks Registrados
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-3 py-2">URL</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-3 py-2">Evento</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-3 py-2">Status</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-3 py-2">Último Disparo</th>
              </tr>
            </thead>
            <tbody>
              {mockWebhooks.map(wh => (
                <tr key={wh.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="px-3 py-2.5 text-xs font-mono text-foreground">{wh.url}</td>
                  <td className="px-3 py-2.5"><span className="text-xs font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded">{wh.event}</span></td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${statusConfig[wh.status].style}`}>
                      {statusConfig[wh.status].label}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-muted-foreground">{wh.last_triggered}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Workflow Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Novo Workflow</DialogTitle>
          </DialogHeader>
          <form onSubmit={e => { e.preventDefault(); setDialogOpen(false); }} className="space-y-4 mt-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Nome</label>
              <input value={formName} onChange={e => setFormName(e.target.value)} placeholder="Ex: Notificação de nova tarefa" className="w-full h-9 px-3 rounded-md bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Descrição</label>
              <textarea value={formDesc} onChange={e => setFormDesc(e.target.value)} placeholder="Descreva o que este workflow faz..." rows={3} className="w-full px-3 py-2 rounded-md bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Trigger</label>
              <select value={formTrigger} onChange={e => setFormTrigger(e.target.value)} className="w-full h-9 px-3 rounded-md bg-secondary border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="task.created">Tarefa Criada</option>
                <option value="task.status_changed">Status Alterado</option>
                <option value="task.overdue">Tarefa Atrasada</option>
                <option value="task.completed">Tarefa Concluída</option>
                <option value="schedule.daily">Agendamento Diário</option>
                <option value="webhook.external">Webhook Externo</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDialogOpen(false)} className="h-9 px-4 rounded-md bg-secondary text-secondary-foreground text-sm font-medium hover:bg-muted transition-colors">Cancelar</button>
              <button type="submit" className="h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">Criar</button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
