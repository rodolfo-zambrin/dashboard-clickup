import express from 'express';
import cors from 'cors';
import axios from 'axios';
import NodeCache from 'node-cache';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const cache = new NodeCache({ stdTTL: 120 });
const PORT = 3002;

const TOKEN = process.env.CLICKUP_TOKEN;
const WORKSPACE_ID = '9011803754';
const SPACE_ID = process.env.SPACE_ID || '90114006479';

if (!TOKEN) {
  console.error('❌ CLICKUP_TOKEN não definido no .env');
  process.exit(1);
}

app.use(cors());
app.use(express.json());

interface RawAssignee {
  id: number;
  username: string;
  color: string;
}

interface RawTask {
  id: string;
  name: string;
  status: { status: string; color: string };
  priority: { priority: string } | null;
  assignees: RawAssignee[];
  tags: { name: string }[];
  due_date: string | null;
  url: string;
  list: { id: string; name: string };
  date_updated: string;
}

export interface NormalizedTask {
  id: string;
  name: string;
  status: string;
  statusColor: string;
  priority: string | null;
  assignees: { id: number; username: string; color: string }[];
  tags: string[];
  due_date: number | null;
  url: string;
  list: string;
  updated: number;
}

async function fetchAllTasks(): Promise<NormalizedTask[]> {
  const allTasks: NormalizedTask[] = [];
  let page = 0;

  while (true) {
    const res = await axios.get<{ tasks: RawTask[] }>(
      `https://api.clickup.com/api/v2/team/${WORKSPACE_ID}/task`,
      {
        params: {
          'space_ids[]': SPACE_ID,
          page,
          include_closed: true,
          subtasks: false,
          page_size: 100,
        },
        headers: { Authorization: TOKEN },
      }
    );

    const tasks = res.data.tasks || [];

    const normalized = tasks.map((t): NormalizedTask => ({
      id: t.id,
      name: t.name,
      status: t.status?.status || '',
      statusColor: t.status?.color || '#64748b',
      priority: t.priority?.priority || null,
      assignees: (t.assignees || []).map(a => ({
        id: a.id,
        username: a.username,
        color: a.color || '#475569',
      })),
      tags: (t.tags || []).map(tag => tag.name),
      due_date: t.due_date ? parseInt(t.due_date) : null,
      url: t.url,
      list: t.list?.name || '',
      updated: t.date_updated ? parseInt(t.date_updated) : 0,
    }));

    allTasks.push(...normalized);

    if (tasks.length < 100) break;
    page++;
    if (page > 10) break;
  }

  return allTasks;
}

app.get('/api/tasks', async (req, res) => {
  try {
    const cached = cache.get<NormalizedTask[]>('tasks');
    if (cached) {
      return res.json({ tasks: cached, cached: true, fetchedAt: Date.now() });
    }

    const tasks = await fetchAllTasks();
    cache.set('tasks', tasks);
    res.json({ tasks, cached: false, fetchedAt: Date.now() });
  } catch (err: any) {
    console.error('ClickUp API error:', err?.response?.data || err.message);
    res.status(500).json({ error: 'Erro ao buscar tarefas do ClickUp' });
  }
});

app.delete('/api/cache', (req, res) => {
  cache.flushAll();
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`✅ Backend rodando em http://localhost:${PORT}`);
});
