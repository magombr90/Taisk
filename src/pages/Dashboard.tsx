import { CheckCircle2, Clock, AlertTriangle, ListTodo } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import KpiCard from '@/components/KpiCard';
import { fetchTasks, fetchSectors } from '@/api/client';
import type { Task, Sector } from '@/data/mock';

const PIE_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--info))',
  'hsl(var(--success))',
  'hsl(var(--muted-foreground))',
];

const monthlyData = [
  { month: 'Out', concluidas: 18, criadas: 22 },
  { month: 'Nov', concluidas: 24, criadas: 20 },
  { month: 'Dez', concluidas: 20, criadas: 25 },
  { month: 'Jan', concluidas: 28, criadas: 30 },
  { month: 'Fev', concluidas: 22, criadas: 26 },
];

const tooltipStyle = {
  contentStyle: {
    backgroundColor: 'hsl(222 47% 10%)',
    border: '1px solid hsl(222 20% 16%)',
    borderRadius: '8px',
    color: 'hsl(210 40% 96%)',
    fontSize: '12px',
  },
};

export default function Dashboard() {
  const { data: tasks = [] } = useQuery<Task[]>({ queryKey: ['tasks'], queryFn: fetchTasks });
  const { data: sectors = [] } = useQuery<Sector[]>({ queryKey: ['sectors'], queryFn: fetchSectors });

  const openTasks    = tasks.filter(t => t.status !== 'done' && t.status !== 'canceled');
  const overdueTasks = openTasks.filter(t => new Date(t.due_date) < new Date());
  const doneTasks    = tasks.filter(t => t.status === 'done');

  const sectorData = sectors.map(s => ({
    name: s.name,
    total:      tasks.filter(t => t.sector_id === s.id).length,
    abertas:    tasks.filter(t => t.sector_id === s.id && t.status !== 'done' && t.status !== 'canceled').length,
    concluidas: tasks.filter(t => t.sector_id === s.id && t.status === 'done').length,
  }));

  const statusData = [
    { name: 'Backlog',      value: tasks.filter(t => t.status === 'backlog').length },
    { name: 'Em Progresso', value: tasks.filter(t => t.status === 'in_progress').length },
    { name: 'Concluído',    value: tasks.filter(t => t.status === 'done').length },
    { name: 'Cancelado',    value: tasks.filter(t => t.status === 'canceled').length },
  ];

  return (
    <div className="p-6 space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Visão geral da operação</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Abertas" value={openTasks.length} icon={ListTodo} variant="primary" subtitle={`de ${tasks.length} tarefas`} />
        <KpiCard title="Atrasadas" value={overdueTasks.length} icon={AlertTriangle} variant="destructive" trend={{ value: 12, positive: false }} />
        <KpiCard title="Concluídas" value={doneTasks.length} icon={CheckCircle2} variant="default" trend={{ value: 8, positive: true }} />
        <KpiCard title="Tempo Médio" value="3.2d" icon={Clock} subtitle="dias para conclusão" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Bar chart */}
        <div className="lg:col-span-2 glass-card rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Tarefas por Setor</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={sectorData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222 20% 16%)" />
              <XAxis dataKey="name" tick={{ fill: 'hsl(215 20% 55%)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'hsl(215 20% 55%)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="abertas" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Abertas" />
              <Bar dataKey="concluidas" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} name="Concluídas" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="glass-card rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Status Geral</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                {statusData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip {...tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {statusData.map((s, i) => (
              <div key={s.name} className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                {s.name}: {s.value}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Line chart */}
      <div className="glass-card rounded-lg p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4">Produtividade Mensal</h3>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222 20% 16%)" />
            <XAxis dataKey="month" tick={{ fill: 'hsl(215 20% 55%)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'hsl(215 20% 55%)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 12, color: 'hsl(215 20% 55%)' }} />
            <Line type="monotone" dataKey="concluidas" stroke="hsl(var(--success))" strokeWidth={2} dot={false} name="Concluídas" />
            <Line type="monotone" dataKey="criadas" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={false} name="Criadas" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
