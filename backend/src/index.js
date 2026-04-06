require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const NodeCache = require('node-cache');

const app = express();
const cache = new NodeCache({ stdTTL: 120 });
const PORT = 3002;

const TOKEN = process.env.CLICKUP_TOKEN;
const WORKSPACE_ID = '9011803754';
const SPACE_ID = process.env.SPACE_ID || '90114006479';

if (!TOKEN) {
  console.error('CLICKUP_TOKEN nao definido no .env');
  process.exit(1);
}

app.use(cors());
app.use(express.json());

async function fetchAllTasks() {
  const allTasks = [];
  let page = 0;

  while (true) {
    const res = await axios.get(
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

    const normalized = tasks.map(t => ({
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
    const cached = cache.get('tasks');
    if (cached) {
      return res.json({ tasks: cached, cached: true, fetchedAt: Date.now() });
    }
    const tasks = await fetchAllTasks();
    cache.set('tasks', tasks);
    res.json({ tasks, cached: false, fetchedAt: Date.now() });
  } catch (err) {
    console.error('Erro:', err?.response?.data || err.message);
    res.status(500).json({ error: 'Erro ao buscar tarefas do ClickUp' });
  }
});

app.delete('/api/cache', (req, res) => {
  cache.flushAll();
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Backend rodando em http://localhost:${PORT}`);
});
