import { TaskStatus, statusLabels } from '@/data/mock';

const statusStyles: Record<TaskStatus, string> = {
  backlog: 'bg-muted text-muted-foreground',
  in_progress: 'bg-info/15 text-info',
  done: 'bg-success/15 text-success',
  canceled: 'bg-destructive/15 text-destructive',
};

export default function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusStyles[status]}`}>
      {statusLabels[status]}
    </span>
  );
}
