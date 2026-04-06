import { useState } from 'react';
import { useTasks, useRefreshTasks } from './hooks/useTasks';
import MetricsBar from './components/MetricsBar';
import KanbanBoard from './components/KanbanBoard';
import AssigneeView from './components/AssigneeView';
import DeadlineView from './components/DeadlineView';
import type { ViewMode } from './types';

const TABS: { key: ViewMode; label: string }[] = [
  { key: 'kanban', label: 'Kanban' },
  { key: 'assignee', label: 'Por Responsável' },
  { key: 'deadline', label: 'Prazos' },
];

function RefreshIcon({ spinning }: { spinning: boolean }) {
  return (
    <svg
      className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
      />
    </svg>
  );
}

export default function App() {
  const [view, setView] = useState<ViewMode>('kanban');
  const [refreshing, setRefreshing] = useState(false);
  const { data, isLoading, error, isFetching } = useTasks();
  const refresh = useRefreshTasks();

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  };

  const fetchedAt = data?.fetchedAt
    ? new Date(data.fetchedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : null;

  const loading = isLoading || isFetching;

  return (
    <div className="min-h-screen bg-[#0F172A] text-white">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-[#0F172A]/95 backdrop-blur border-b border-slate-800 px-6 py-4">
        <div className="max-w-[1800px] mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Guia-se Maringá</h1>
            <p className="text-xs text-slate-500">Dashboard de Demandas do Time</p>
          </div>

          <div className="flex items-center gap-4">
            {fetchedAt && (
              <span className="text-xs text-slate-600 hidden sm:block">
                Atualizado às {fetchedAt}
                {data?.cached && (
                  <span className="ml-1 text-slate-700">(cache)</span>
                )}
              </span>
            )}
            <button
              onClick={handleRefresh}
              disabled={refreshing || loading}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-sm text-slate-300 transition-colors disabled:opacity-40"
            >
              <RefreshIcon spinning={refreshing || (loading && !isLoading)} />
              <span className="hidden sm:inline">
                {refreshing ? 'Atualizando...' : 'Atualizar'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="px-6 py-6 max-w-[1800px] mx-auto">
        {/* Loading state */}
        {isLoading && (
          <div className="flex items-center justify-center h-64 gap-3 text-slate-500">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Carregando tarefas...</span>
          </div>
        )}

        {/* Error state */}
        {error && !isLoading && (
          <div className="bg-red-900/20 border border-red-800/50 rounded-xl p-6 text-center">
            <p className="text-red-400 font-medium mb-1">Erro ao conectar com o backend</p>
            <p className="text-red-600 text-sm">
              Verifique se o servidor está rodando em http://localhost:3002
            </p>
          </div>
        )}

        {/* Dashboard */}
        {data && !isLoading && (
          <>
            <MetricsBar tasks={data.tasks} />

            {/* Tab navigation */}
            <div className="flex gap-1 mb-6 bg-slate-800/40 border border-slate-700/50 rounded-lg p-1 w-fit">
              {TABS.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setView(tab.key)}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                    view === tab.key
                      ? 'bg-blue-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {view === 'kanban' && <KanbanBoard tasks={data.tasks} />}
            {view === 'assignee' && <AssigneeView tasks={data.tasks} />}
            {view === 'deadline' && <DeadlineView tasks={data.tasks} />}
          </>
        )}
      </main>
    </div>
  );
}
