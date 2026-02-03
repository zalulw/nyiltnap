import express from 'express';
import db from './data/db.js';

const PORT = 3321;
const app = express();
app.use(express.json());


app.get(`/telepules`, (req, res) => {
  const nev = req.query.nev;
  if (!nev) {
    return res.status(400).json({ error: "Missing query parameter 'nev'" });
  }

  const wanted = String(nev).trim();
  const result = db.prepare(`
    SELECT nev FROM diakok WHERE telepules = ?
  `).all(wanted);

  res.json(result.map(r => r.nev));
});

app.get(`/tanora`, (req, res) => {
  const result = db.prepare(`
    SELECT datum, terem, orasorszam 
    FROM orak 
    WHERE targy = 'angol'
    ORDER BY datum, orasorszam
  `).all();

  res.json(result);
});

app.get(`/9-matematika-fizika`, (req, res) => {
  const result = db.prepare(`
    SELECT csoport, targy, datum 
    FROM orak 
    WHERE csoport LIKE '9%' AND (targy = 'matematika' OR targy = 'fizika')
    ORDER BY targy, datum
  `).all();

  res.json(result);
});

app.get(`/telepulesfo`, (req, res) => {
  const result = db.prepare(`
    SELECT telepules, COUNT(*) as darab
    FROM diakok
    GROUP BY telepules
    ORDER BY darab DESC
  `).all();

  res.json(result);
});

app.get(`/tantargyak`, (req, res) => {
  const result = db.prepare(`
    SELECT DISTINCT targy 
    FROM orak 
    ORDER BY targy
  `).all();

  res.json(result.map(r => r.targy));
});

app.get(`/tanar`, (req, res) => {
  const nev = req.query.nev;
  const datum = req.query.datum;

  if (!nev || !datum) {
    return res.status(400).json({ error: "Missing query parameters 'nev' and/or 'datum'" });
  }

  const result = db.prepare(`
    SELECT d.nev, d.email, d.telefon
    FROM diakok d
    JOIN kapcsolo k ON d.id = k.diakid
    JOIN orak o ON k.oraid = o.id
    WHERE o.tanar = ? AND o.datum = ?
  `).all(nev, datum);

  res.json(result);
});

app.get(`/telepulesrol`, (req, res) => {
  const nev = req.query.nev;

  if (!nev) {
    return res.status(400).json({ error: "Missing query parameter 'nev'" });
  }

  const result = db.prepare(`
    SELECT d2.nev
    FROM diakok d1
    JOIN diakok d2 ON d1.telepules = d2.telepules
    WHERE d1.nev = ? AND d2.nev != ?
  `).all(nev, nev);

  res.json(result.map(r => r.nev));
});

app.get(`/szabad`, (req, res) => {
  const result = db.prepare(`
    SELECT 
      o.id,
      o.datum,
      o.targy,
      o.csoport,
      o.terem,
      o.tanar,
      o.orasorszam,
      (o.ferohely - COUNT(k.id)) as szabad
    FROM orak o
    LEFT JOIN kapcsolo k ON o.id = k.oraid
    GROUP BY o.id
    HAVING szabad > 0
    ORDER BY szabad DESC
  `).all();

  res.json(result);
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
