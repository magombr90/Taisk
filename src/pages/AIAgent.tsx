import { useState } from 'react';
import { Bot, Send, Activity, Clock, CheckCircle2, AlertTriangle, Code, Terminal, Zap } from 'lucide-react';

interface AgentLog {
  id: string;
  timestamp: string;
  action: string;
  payload: string;
  status: 'success' | 'error' | 'pending';
  response_time: string;
}

const mockLogs: AgentLog[] = [
  { id: '1', timestamp: '2026-02-27 14:32:10', action: 'create_task', payload: '{"title":"Revisar relatório Q1","sector_id":"2","priority":"high"}', status: 'success', response_time: '120ms' },
  { id: '2', timestamp: '2026-02-27 14:28:05', action: 'move_task', payload: '{"task_id":"6","status":"done"}', status: 'success', response_time: '85ms' },
  { id: '3', timestamp: '2026-02-27 14:15:33', action: 'reassign_task', payload: '{"task_id":"3","assigned_to":"4"}', status: 'error', response_time: '340ms' },
  { id: '4', timestamp: '2026-02-27 13:50:12', action: 'create_task', payload: '{"title":"Deploy hotfix v2.1.3","sector_id":"1","priority":"urgent"}', status: 'success', response_time: '98ms' },
  { id: '5', timestamp: '2026-02-27 13:22:00', action: 'update_task', payload: '{"task_id":"7","description":"Incluir endpoints de autenticação"}', status: 'success', response_time: '105ms' },
  { id: '6', timestamp: '2026-02-27 12:45:18', action: 'create_task', payload: '{"title":"Análise de churn mensal","sector_id":"3","priority":"medium"}', status: 'pending', response_time: '—' },
];

const endpoints = [
  { method: 'POST', path: '/api/ai/action', desc: 'Executa ação do agente (create_task, update_task, move_task, reassign_task)' },
  { method: 'POST', path: '/api/tasks', desc: 'Criar tarefa' },
  { method: 'PUT', path: '/api/tasks/:id', desc: 'Atualizar tarefa' },
  { method: 'PATCH', path: '/api/tasks/:id/status', desc: 'Mover status da tarefa' },
  { method: 'GET', path: '/api/tasks', desc: 'Buscar tarefas com filtros' },
  { method: 'GET', path: '/api/logs', desc: 'Consultar logs de auditoria' },
];

const methodColors: Record<string, string> = {
  GET: 'text-success',
  POST: 'text-primary',
  PUT: 'text-warning',
  PATCH: 'text-info',
};

const statusIcon = {
  success: <CheckCircle2 className="h-3.5 w-3.5 text-success" />,
  error: <AlertTriangle className="h-3.5 w-3.5 text-destructive" />,
  pending: <Clock className="h-3.5 w-3.5 text-warning animate-pulse" />,
};

export default function AIAgent() {
  const [testPayload, setTestPayload] = useState('{\n  "action": "create_task",\n  "payload": {\n    "title": "Nova tarefa via IA",\n    "sector_id": "1",\n    "assigned_to": "2",\n    "due_date": "2026-03-15",\n    "priority": "medium"\n  }\n}');
  const [testResult, setTestResult] = useState<string | null>(null);

  const handleTest = () => {
    setTestResult(JSON.stringify({ success: true, message: 'Tarefa criada com sucesso', task_id: '13', timestamp: new Date().toISOString() }, null, 2));
  };

  const successCount = mockLogs.filter(l => l.status === 'success').length;
  const errorCount = mockLogs.filter(l => l.status === 'error').length;

  return (
    <div className="p-6 max-w-[1400px] space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Bot className="h-6 w-6 text-primary" />
          Agente IA
        </h1>
        <p className="text-sm text-muted-foreground">Gerencie a integração do agente inteligente com o ERP</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="glass-card rounded-lg p-4 animate-slide-in">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Total de Ações</p>
          <p className="text-2xl font-bold text-foreground">{mockLogs.length}</p>
        </div>
        <div className="glass-card rounded-lg p-4 animate-slide-in">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Sucesso</p>
          <p className="text-2xl font-bold text-success">{successCount}</p>
        </div>
        <div className="glass-card rounded-lg p-4 animate-slide-in">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Erros</p>
          <p className="text-2xl font-bold text-destructive">{errorCount}</p>
        </div>
        <div className="glass-card rounded-lg p-4 animate-slide-in">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Tempo Médio</p>
          <p className="text-2xl font-bold text-foreground">150ms</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* API Endpoints */}
        <div className="glass-card rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Code className="h-4 w-4 text-primary" />
            Endpoints da API
          </h3>
          <div className="space-y-2">
            {endpoints.map((ep, i) => (
              <div key={i} className="flex items-start gap-3 p-2.5 rounded-md bg-muted/30 hover:bg-muted/50 transition-colors">
                <span className={`text-xs font-mono font-bold min-w-[48px] ${methodColors[ep.method]}`}>{ep.method}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-mono text-foreground">{ep.path}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{ep.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Test Console */}
        <div className="glass-card rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Terminal className="h-4 w-4 text-primary" />
            Console de Teste
          </h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">POST /api/ai/action</label>
              <textarea
                value={testPayload}
                onChange={e => setTestPayload(e.target.value)}
                rows={8}
                className="w-full px-3 py-2 rounded-md bg-background border border-border text-xs font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>
            <button onClick={handleTest} className="flex items-center gap-2 h-8 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
              <Send className="h-3.5 w-3.5" />
              Enviar
            </button>
            {testResult && (
              <div className="mt-3">
                <label className="text-xs text-muted-foreground mb-1.5 block">Resposta</label>
                <pre className="px-3 py-2 rounded-md bg-success/5 border border-success/20 text-xs font-mono text-success overflow-x-auto">
                  {testResult}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Logs */}
      <div className="glass-card rounded-lg p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          Log de Atividades do Agente
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-3 py-2">Horário</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-3 py-2">Ação</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-3 py-2">Payload</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-3 py-2">Status</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-3 py-2">Tempo</th>
              </tr>
            </thead>
            <tbody>
              {mockLogs.map(log => (
                <tr key={log.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="px-3 py-2.5 text-xs font-mono text-muted-foreground whitespace-nowrap">{log.timestamp}</td>
                  <td className="px-3 py-2.5">
                    <span className="text-xs font-mono font-medium text-primary bg-primary/10 px-1.5 py-0.5 rounded">{log.action}</span>
                  </td>
                  <td className="px-3 py-2.5 text-xs font-mono text-muted-foreground max-w-[300px] truncate">{log.payload}</td>
                  <td className="px-3 py-2.5">{statusIcon[log.status]}</td>
                  <td className="px-3 py-2.5 text-xs text-muted-foreground">{log.response_time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
