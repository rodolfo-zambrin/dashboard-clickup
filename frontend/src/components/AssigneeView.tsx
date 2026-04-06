import type { Task } from '../types';
import TaskCard from './TaskCard';

interface Props {
  tasks: Task[];
}

const STATUS_ORDER = [
  'bloqueado', 'fazendo', 'a fazer', 'em revisão', 'revisão', 'aprovado', 'backlog', 'concluído',
];

export default function AssigneeView({ tasks }: Props) {
  const demandas = tasks.filter(t => t.list === 'Demandas');

  const assigneeMap = new Map<string, { name: string; color: string; tasks: Task[] }>();

  demandas.forEach(task => {
    if (task.assignees.length === 0) {
      const key = '__none__';
      if (!assigneeMap.has(key)) {
        assigneeMap.set(key, { name: 'Sem Responsável', color: '#475569', tasks: [] });
      }
      assigneeMap.get(key)!.tasks.push(task);
    } else {
      task.assignees.forEach(a => {
        const key = String(a.id);
        if (!assigneeMap.has(key)) {
          assigneeMap.set(key, { name: a.username, color: a.color || '#475569', tasks: [] });
        }
        assigneeMap.get(key)!.tasks.push(task);
      });
    }
  });

  const assignees = Array.from(assigneeMap.entries()).sort(([ka, a], [kb, b]) => {
    if (ka === '__none__') return 1;
    if (kb === '__none__') return -1;
    const aActive = a.tasks.filter(t => t.status !== 'concluído').length;
    const bActive = b.tasks.filter(t => t.status !== 'concluído').length;
    return bActive - aActive;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
      {assignees.map(([key, { name, color, tasks: memberTasks }]) => {
        const active = memberTasks.filter(t => t.status !== 'concluído');
        const done = memberTasks.filter(t => t.status === 'concluído');
        const sorted = [...active].sort(
          (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)
        );

        return (
          <div key={key} className="bg-slate-800/30 border border-slate-700 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                style={{ backgroundColor: color }}
              >
                {name[0]?.toUpperCase()}
              </div>
              <div>
                <div className="font-semibold text-white text-sm">{name}</div>
                <div className="text-xs text-slate-400">
                  {active.length} ativas · {done.length} concluídas
                </div>
              </div>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {sorted.map(task => (
                <TaskCard key={task.id} task={task} compact />
              ))}
              {sorted.length === 0 && (
                <p className="text-slate-600 text-xs text-center py-6">
                  Nenhuma tarefa ativa
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
