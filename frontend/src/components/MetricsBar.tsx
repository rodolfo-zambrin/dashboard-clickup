import type { Task } from '../types';

interface Props {
  tasks: Task[];
}

const now = Date.now();

export default function MetricsBar({ tasks }: Props) {
  const demandas = tasks.filter(t => t.list === 'Demandas');

  const total = demandas.length;
  const emProgresso = demandas.filter(t =>
    ['backlog', 'a fazer', 'fazendo'].includes(t.status)
  ).length;
  const emRevisao = demandas.filter(t =>
    ['em revisão', 'revisão', 'aprovado'].includes(t.status)
  ).length;
  const concluidas = demandas.filter(t => t.status === 'concluído').length;
  const atrasadas = demandas.filter(
    t => t.due_date && t.due_date < now && !['concluído', 'aprovado'].includes(t.status)
  ).length;
  const bloqueadas = demandas.filter(t => t.status === 'bloqueado').length;

  const metrics = [
    { label: 'Total de Demandas', value: total, border: 'border-slate-600', text: 'text-white' },
    { label: 'Em Progresso', value: emProgresso, border: 'border-blue-500', text: 'text-blue-400' },
    { label: 'Em Revisão', value: emRevisao, border: 'border-purple-500', text: 'text-purple-400' },
    { label: 'Concluídas', value: concluidas, border: 'border-green-500', text: 'text-green-400' },
    { label: 'Atrasadas', value: atrasadas, border: 'border-red-500', text: 'text-red-400' },
    { label: 'Bloqueadas', value: bloqueadas, border: 'border-orange-500', text: 'text-orange-400' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
      {metrics.map(m => (
        <div
          key={m.label}
          className={`bg-slate-800/50 border border-slate-700 border-l-4 ${m.border} rounded-lg px-4 py-3`}
        >
          <div className={`text-2xl font-bold ${m.text}`}>{m.value}</div>
          <div className="text-xs text-slate-400 mt-0.5 leading-tight">{m.label}</div>
        </div>
      ))}
    </div>
  );
}
