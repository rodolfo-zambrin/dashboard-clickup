import type { Task } from '../types';
import TaskCard from './TaskCard';

interface Props {
  tasks: Task[];
}

export default function DeadlineView({ tasks }: Props) {
  const demandas = tasks.filter(
    t => t.list === 'Demandas' && !['concluído', 'aprovado'].includes(t.status)
  );

  const now = Date.now();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayTs = todayStart.getTime();
  const tomorrowTs = todayTs + 86_400_000;
  const weekTs = todayTs + 7 * 86_400_000;

  const sort = (arr: Task[]) => [...arr].sort((a, b) => (a.due_date || 0) - (b.due_date || 0));

  const overdue = sort(demandas.filter(t => t.due_date && t.due_date < todayTs));
  const today = sort(demandas.filter(t => t.due_date && t.due_date >= todayTs && t.due_date < tomorrowTs));
  const week = sort(demandas.filter(t => t.due_date && t.due_date >= tomorrowTs && t.due_date < weekTs));
  const later = sort(demandas.filter(t => t.due_date && t.due_date >= weekTs));
  const noDate = demandas.filter(t => !t.due_date);

  const sections = [
    { label: 'Atrasadas', tasks: overdue, border: 'border-red-500', count: 'bg-red-900/50 text-red-300' },
    { label: 'Hoje', tasks: today, border: 'border-yellow-500', count: 'bg-yellow-900/50 text-yellow-300' },
    { label: 'Esta Semana', tasks: week, border: 'border-blue-500', count: 'bg-blue-900/50 text-blue-300' },
    { label: 'Próximas', tasks: later, border: 'border-slate-500', count: 'bg-slate-700 text-slate-300' },
    { label: 'Sem Prazo', tasks: noDate, border: 'border-slate-700', count: 'bg-slate-800 text-slate-500' },
  ];

  return (
    <div className="space-y-7">
      {sections.map(sec => {
        if (sec.tasks.length === 0) return null;
        return (
          <div key={sec.label}>
            <div className={`flex items-center gap-3 mb-3 pb-2 border-b-2 ${sec.border}`}>
              <h3 className="font-semibold text-slate-200 text-sm">{sec.label}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full ${sec.count}`}>
                {sec.tasks.length}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3">
              {sec.tasks.map(task => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
