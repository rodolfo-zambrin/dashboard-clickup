import type { Task } from '../types';
import TaskCard from './TaskCard';

interface Props {
  tasks: Task[];
}

const COLUMNS = [
  { key: 'backlog', label: 'Backlog', color: 'border-slate-500', badge: 'bg-slate-700 text-slate-300' },
  { key: 'a fazer', label: 'A Fazer', color: 'border-blue-500', badge: 'bg-blue-900/50 text-blue-300' },
  { key: 'fazendo', label: 'Fazendo', color: 'border-amber-500', badge: 'bg-amber-900/50 text-amber-300' },
  { key: 'em revisão', label: 'Em Revisão', color: 'border-purple-500', badge: 'bg-purple-900/50 text-purple-300' },
  { key: 'revisão', label: 'Revisão', color: 'border-purple-400', badge: 'bg-purple-900/50 text-purple-300' },
  { key: 'aprovado', label: 'Aprovado', color: 'border-teal-500', badge: 'bg-teal-900/50 text-teal-300' },
  { key: 'bloqueado', label: 'Bloqueado', color: 'border-red-500', badge: 'bg-red-900/50 text-red-300' },
  { key: 'concluído', label: 'Concluído', color: 'border-green-500', badge: 'bg-green-900/50 text-green-300' },
];

export default function KanbanBoard({ tasks }: Props) {
  const demandas = tasks.filter(t => t.list === 'Demandas');

  const activeColumns = COLUMNS.filter(
    col => demandas.some(t => t.status === col.key)
  );

  return (
    <div className="overflow-x-auto pb-4">
      <div
        className="flex gap-4"
        style={{ minWidth: `${activeColumns.length * 272}px` }}
      >
        {activeColumns.map(col => {
          const colTasks = demandas.filter(t => t.status === col.key);
          return (
            <div key={col.key} className="flex-shrink-0 w-64">
              <div className={`flex items-center justify-between mb-3 pb-2 border-b-2 ${col.color}`}>
                <span className="font-semibold text-slate-200 text-sm">{col.label}</span>
                <span className={`text-xs rounded-full px-2 py-0.5 ${col.badge}`}>
                  {colTasks.length}
                </span>
              </div>
              <div className="space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
                {colTasks.map(task => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
