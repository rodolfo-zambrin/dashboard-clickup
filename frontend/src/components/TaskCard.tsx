import type { Task } from '../types';

interface Props {
  task: Task;
  compact?: boolean;
}

const PRIORITY_STYLES: Record<string, string> = {
  urgent: 'bg-red-500/20 text-red-400 border border-red-500/30',
  high: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  normal: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  low: 'bg-slate-600/30 text-slate-400 border border-slate-600/30',
};

const PRIORITY_LABELS: Record<string, string> = {
  urgent: 'Urgente',
  high: 'Alta',
  normal: 'Normal',
  low: 'Baixa',
};

const STATUS_STYLES: Record<string, string> = {
  backlog: 'bg-slate-600/20 text-slate-400',
  'a fazer': 'bg-blue-500/20 text-blue-400',
  fazendo: 'bg-amber-500/20 text-amber-400',
  'em revisão': 'bg-purple-500/20 text-purple-400',
  revisão: 'bg-purple-400/20 text-purple-300',
  aprovado: 'bg-teal-500/20 text-teal-400',
  bloqueado: 'bg-red-500/20 text-red-400',
  'concluído': 'bg-green-500/20 text-green-400',
};

function formatDueDate(ts: number): { label: string; color: string } {
  const now = Date.now();
  const diff = ts - now;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const date = new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

  if (diff < 0) return { label: `${date} ⚠`, color: 'text-red-400' };
  if (days === 0) return { label: 'Hoje', color: 'text-yellow-400' };
  if (days === 1) return { label: 'Amanhã', color: 'text-yellow-300' };
  if (days <= 3) return { label: date, color: 'text-yellow-300' };
  return { label: date, color: 'text-slate-500' };
}

function extractClient(name: string): string | null {
  const match = name.match(/^\[([^\]]+)\]/);
  return match ? match[1] : null;
}

export default function TaskCard({ task, compact = false }: Props) {
  const client = extractClient(task.name);
  const taskName = client ? task.name.replace(/^\[[^\]]+\]\s*[-–]?\s*/, '') : task.name;
  const dueInfo = task.due_date ? formatDueDate(task.due_date) : null;
  const priorityStyle = task.priority ? PRIORITY_STYLES[task.priority] : null;
  const statusStyle = STATUS_STYLES[task.status] || 'bg-slate-700/30 text-slate-400';

  return (
    <a
      href={task.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-slate-800 hover:bg-slate-700/80 border border-slate-700 hover:border-slate-500 rounded-lg p-3 transition-all group"
    >
      {client && (
        <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
          {client}
        </div>
      )}

      <div className="text-sm text-slate-200 leading-snug mb-2 group-hover:text-white transition-colors line-clamp-2">
        {taskName}
      </div>

      {!compact && (
        <div className="flex items-center gap-1.5 flex-wrap mb-2">
          <span className={`text-[10px] px-1.5 py-0.5 rounded ${statusStyle}`}>
            {task.status}
          </span>
          {priorityStyle && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded ${priorityStyle}`}>
              {PRIORITY_LABELS[task.priority!]}
            </span>
          )}
          {task.tags.map(tag => (
            <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">
              {tag}
            </span>
          ))}
          {dueInfo && (
            <span className={`text-[10px] ml-auto ${dueInfo.color}`}>
              {dueInfo.label}
            </span>
          )}
        </div>
      )}

      {task.assignees.length > 0 && (
        <div className="flex items-center gap-1">
          {task.assignees.slice(0, 4).map(a => (
            <div
              key={a.id}
              className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white flex-shrink-0"
              style={{ backgroundColor: a.color || '#475569' }}
              title={a.username}
            >
              {a.username[0]?.toUpperCase()}
            </div>
          ))}
          {task.assignees.length > 4 && (
            <span className="text-[10px] text-slate-500">+{task.assignees.length - 4}</span>
          )}
          {compact && dueInfo && (
            <span className={`text-[10px] ml-auto ${dueInfo.color}`}>
              {dueInfo.label}
            </span>
          )}
        </div>
      )}
    </a>
  );
}
