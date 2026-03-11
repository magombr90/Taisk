import { type LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: number; positive: boolean };
  variant?: 'default' | 'primary' | 'warning' | 'destructive';
}

const variantStyles = {
  default: 'text-foreground',
  primary: 'text-primary',
  warning: 'text-warning',
  destructive: 'text-destructive',
};

const iconBg = {
  default: 'bg-muted',
  primary: 'bg-primary/10',
  warning: 'bg-warning/10',
  destructive: 'bg-destructive/10',
};

export default function KpiCard({ title, value, subtitle, icon: Icon, trend, variant = 'default' }: KpiCardProps) {
  return (
    <div className="glass-card-hover rounded-lg p-5 animate-slide-in">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
          <p className={`text-2xl font-bold ${variantStyles[variant]}`}>{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          {trend && (
            <p className={`text-xs font-medium ${trend.positive ? 'text-success' : 'text-destructive'}`}>
              {trend.positive ? '↑' : '↓'} {Math.abs(trend.value)}% vs mês anterior
            </p>
          )}
        </div>
        <div className={`p-2.5 rounded-lg ${iconBg[variant]}`}>
          <Icon className={`h-5 w-5 ${variantStyles[variant]}`} />
        </div>
      </div>
    </div>
  );
}
