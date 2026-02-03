import express from 'express';
import db from './data/db.js';

const PORT = 3321;
const app = express();
app.use(express.json());

app.get('/telepules', (req, res) => {
  const nev = req.query.nev;
  if (!nev) {
    return res.status(400).json({ error: "Missing query parameter 'nev'" });
  }

  const wanted = String(nev).trim().toLowerCase();
  const result = students
    .filter((s) => s.telepules && s.telepules.toLowerCase() === wanted)
    .map((s) => s.nev);

  return res.json(result);
});

app.get('/tanora', (req, res) => {
    const angolOra = db.prepare('SELECT * FROM tanora WHERE tantargy = ?').all('angol');
    res.json(angolOra);

    return res.json(result);
})

app.get('/9-matematika-fizika', (req, res) => {
    const result = db.prepare('SELECT * FROM tanora WHERE evfolyam = ? AND (tantargy = ? OR tantargy = ?)').all(9, 'matematika', 'fizika');
    res.json(result);
})

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});