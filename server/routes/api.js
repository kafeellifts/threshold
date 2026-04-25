import express from 'express';
import db from '../db.js';
import { analyzeFrictionAndGenerateZeroMoment } from '../services/ai.js';

const router = express.Router();

function getTodayStr() {
  return new Date().toISOString().split('T')[0];
}

function ensureSession() {
  const today = getTodayStr();
  const session = db.prepare('SELECT id FROM sessions WHERE date = ?').get(today);
  if (!session) {
    db.prepare('INSERT INTO sessions (date) VALUES (?)').run(today);
  }
}

// POST /api/tasks
router.post('/tasks', async (req, res) => {
  const { raw_input } = req.body;
  if (!raw_input) return res.status(400).json({ error: 'raw_input is required' });

  // 1. Get AI analysis
  const analysis = await analyzeFrictionAndGenerateZeroMoment(raw_input);

  // 2. Save to DB
  const stmt = db.prepare(`
    INSERT INTO tasks (
      raw_input, friction_type, friction_reason, zero_moment, 
      zero_moment_type, pre_built_content, energy_score
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  
  const info = stmt.run(
    raw_input,
    analysis.friction_type,
    analysis.friction_reason,
    analysis.zero_moment,
    analysis.zero_moment_type,
    JSON.stringify(analysis.pre_built_content),
    analysis.energy_score
  );

  // Update session
  ensureSession();
  db.prepare('UPDATE sessions SET tasks_added = tasks_added + 1 WHERE date = ?').run(getTodayStr());

  // 3. Return full task
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid);
  // Parse pre_built_content
  task.pre_built_content = JSON.parse(task.pre_built_content);
  
  res.json(task);
});

// GET /api/tasks
router.get('/tasks', (req, res) => {
  const tasks = db.prepare('SELECT * FROM tasks ORDER BY created_at DESC').all();
  
  // Format JSON fields
  const formattedTasks = tasks.map(t => ({
    ...t,
    pre_built_content: JSON.parse(t.pre_built_content || '{}')
  }));

  const counts = {
    pending: formattedTasks.filter(t => t.status === 'pending').length,
    threshold_crossed: formattedTasks.filter(t => t.status === 'threshold_crossed').length,
    done: formattedTasks.filter(t => t.status === 'done').length
  };

  res.json({ tasks: formattedTasks, counts });
});

// PATCH /api/tasks/:id/cross
router.patch('/tasks/:id/cross', (req, res) => {
  const { id } = req.params;
  const stmt = db.prepare(`
    UPDATE tasks 
    SET status = 'threshold_crossed', threshold_crossed_at = CURRENT_TIMESTAMP 
    WHERE id = ? AND status = 'pending'
  `);
  
  const result = stmt.run(id);
  if (result.changes > 0) {
    ensureSession();
    db.prepare('UPDATE sessions SET thresholds_crossed = thresholds_crossed + 1 WHERE date = ?').run(getTodayStr());
  }

  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if(task) task.pre_built_content = JSON.parse(task.pre_built_content);
  res.json(task);
});

// PATCH /api/tasks/:id/done
router.patch('/tasks/:id/done', (req, res) => {
  const { id } = req.params;
  const stmt = db.prepare(`
    UPDATE tasks 
    SET status = 'done', done_at = CURRENT_TIMESTAMP 
    WHERE id = ? AND status != 'done'
  `);
  
  const result = stmt.run(id);
  if (result.changes > 0) {
    ensureSession();
    db.prepare('UPDATE sessions SET tasks_done = tasks_done + 1 WHERE date = ?').run(getTodayStr());
  }

  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if(task) task.pre_built_content = JSON.parse(task.pre_built_content);
  res.json(task);
});

// PATCH /api/tasks/:id/dismiss
router.patch('/tasks/:id/dismiss', (req, res) => {
  const { id } = req.params;
  db.prepare(`UPDATE tasks SET status = 'dismissed' WHERE id = ?`).run(id);
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if(task) task.pre_built_content = JSON.parse(task.pre_built_content);
  res.json(task);
});

// DELETE /api/tasks/:id
router.delete('/tasks/:id', (req, res) => {
  const { id } = req.params;
  db.prepare(`DELETE FROM tasks WHERE id = ?`).run(id);
  res.json({ success: true });
});

// GET /api/stats
router.get('/stats', (req, res) => {
  const total_tasks = db.prepare('SELECT COUNT(*) as c FROM tasks').get().c;
  const total_crossed = db.prepare('SELECT COUNT(*) as c FROM tasks WHERE status IN ("threshold_crossed", "done")').get().c;
  const total_done = db.prepare('SELECT COUNT(*) as c FROM tasks WHERE status = "done"').get().c;
  
  const most_common_friction = db.prepare(`
    SELECT friction_type, COUNT(*) as count 
    FROM tasks 
    GROUP BY friction_type 
    ORDER BY count DESC 
    LIMIT 1
  `).get()?.friction_type || null;

  const avg_energy = db.prepare('SELECT AVG(energy_score) as avg FROM tasks').get().avg || 0;

  // momentum score (ratio of crossed to added, last 7 days)
  const stats7d = db.prepare(`
    SELECT SUM(tasks_added) as added, SUM(thresholds_crossed) as crossed
    FROM sessions
    WHERE date >= date('now', '-7 days')
  `).get();

  let momentum_score = 0;
  if (stats7d && stats7d.added > 0) {
    momentum_score = Math.round((stats7d.crossed / stats7d.added) * 100);
  } else if (total_tasks > 0) {
    momentum_score = Math.round((total_crossed / total_tasks) * 100);
  }

  res.json({
    total_tasks,
    total_thresholds_crossed: total_crossed,
    total_done,
    most_common_friction_type: most_common_friction,
    average_energy_score: Math.round(avg_energy * 10) / 10,
    momentum_score
  });
});

export default router;
