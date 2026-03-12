const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper: read data
function readData() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

// Helper: write data
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// GET all workouts
app.get('/api/workouts', (req, res) => {
  const data = readData();
  res.json(data);
});

// GET specific workout day
app.get('/api/workouts/:day', (req, res) => {
  const data = readData();
  const day = req.params.day.toUpperCase();
  if (!data.workouts[day]) return res.status(404).json({ error: 'Day not found' });
  res.json({ day, ...data.workouts[day] });
});

// PUT update an exercise (weight, reps, sets)
app.put('/api/workouts/:day/exercises/:id', (req, res) => {
  const data = readData();
  const day = req.params.day.toUpperCase();
  const { id } = req.params;
  const { weight, reps, sets, name, rest } = req.body;

  if (!data.workouts[day]) return res.status(404).json({ error: 'Day not found' });

  const exercise = data.workouts[day].exercises.find(e => e.id === id);
  if (!exercise) return res.status(404).json({ error: 'Exercise not found' });

  if (weight !== undefined) exercise.weight = weight;
  if (reps !== undefined) exercise.reps = reps;
  if (sets !== undefined) exercise.sets = sets;
  if (name !== undefined) exercise.name = name;
  if (rest !== undefined) exercise.rest = rest;

  writeData(data);
  res.json(exercise);
});

// POST add new exercise to a day
app.post('/api/workouts/:day/exercises', (req, res) => {
  const data = readData();
  const day = req.params.day.toUpperCase();
  const { name, sets, rest, weight, reps } = req.body;

  if (!data.workouts[day]) return res.status(404).json({ error: 'Day not found' });
  if (!name) return res.status(400).json({ error: 'Exercise name required' });

  const id = `${day.toLowerCase()}-${Date.now()}`;
  const exercise = {
    id,
    name,
    sets: sets || 3,
    rest: rest || '60s rest',
    weight: weight || 0,
    reps: reps || 10
  };

  data.workouts[day].exercises.push(exercise);
  writeData(data);
  res.status(201).json(exercise);
});

// PUT reorder exercises in a day
app.put('/api/workouts/:day/reorder', (req, res) => {
  const data = readData();
  const day = req.params.day.toUpperCase();
  const { exercises } = req.body;

  if (!data.workouts[day]) return res.status(404).json({ error: 'Day not found' });
  if (!Array.isArray(exercises)) return res.status(400).json({ error: 'exercises array required' });

  data.workouts[day].exercises = exercises;
  writeData(data);
  res.json({ success: true });
});

// DELETE exercise from a day
app.delete('/api/workouts/:day/exercises/:id', (req, res) => {
  const data = readData();
  const day = req.params.day.toUpperCase();
  const { id } = req.params;

  if (!data.workouts[day]) return res.status(404).json({ error: 'Day not found' });

  const idx = data.workouts[day].exercises.findIndex(e => e.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Exercise not found' });

  data.workouts[day].exercises.splice(idx, 1);
  writeData(data);
  res.json({ success: true });
});

// GET PRs
app.get('/api/prs', (req, res) => {
  const data = readData();
  res.json(data.prs);
});

// POST add PR
app.post('/api/prs', (req, res) => {
  const data = readData();
  const { exercise, weight, unit, date } = req.body;
  const pr = { exercise, weight, unit: unit || 'kg', date: date || 'Just now' };
  data.prs.unshift(pr);
  if (data.prs.length > 10) data.prs = data.prs.slice(0, 10);
  writeData(data);
  res.status(201).json(pr);
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n💪 GYM TRACKER API running at http://127.0.0.1:${PORT}`);
  console.log(`📡 API endpoints:`);
  console.log(`   GET    /api/workouts`);
  console.log(`   GET    /api/workouts/:day`);
  console.log(`   PUT    /api/workouts/:day/exercises/:id`);
  console.log(`   POST   /api/workouts/:day/exercises`);
  console.log(`   DELETE /api/workouts/:day/exercises/:id`);
  console.log(`   GET    /api/prs`);
  console.log(`\n🌐 Open http://127.0.0.1:${PORT} in your browser\n`);
});
