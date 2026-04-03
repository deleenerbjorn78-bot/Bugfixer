import { type BugStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Circle, CheckCircle2, CircleDotDashed, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: BugStatus;
  className?: string;
}

const statusConfig = {
  New: {
    label: 'New',
    icon: Circle,
    className: 'bg-sky-500/20 text-sky-400 border-sky-500/30 hover:bg-sky-500/30',
  },
  'In Progress': {
    label: 'In Progress',
    icon: CircleDotDashed,
    className: 'bg-amber-500/20 text-amber-400 border-amber-500/30 hover:bg-amber-500/30',
  },
  Fixed: {
    label: 'Fixed',
    icon: CheckCircle2,
    className: 'bg-green-500/20 text-green-400 border-green-500/30 hover:bg-green-500/30',
  },
  Closed: {
    label: 'Closed',
    icon: XCircle,
    className: 'bg-slate-500/20 text-slate-400 border-slate-500/30 hover:bg-slate-500/30',
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.Closed;
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={cn('gap-1.5', config.className, className)}>
      <Icon className="h-3 w-3" />
      <span>{config.label}</span>
    </Badge>
  );
}
