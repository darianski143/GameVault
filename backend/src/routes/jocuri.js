import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaJoc } from "../validation.js";

const router = Router();

// Etapa 10: utilizator demo fix. În Etapa 11 este înlocuit cu id-ul din token.
const DEMO_USER_ID = 1;

// JOIN cu genuri, ca răspunsul să conțină și numele genului
const SELECT_JOC = `
  SELECT j.id, j.titlu, j.completed, j.platforma, j.gen_id,
         g.nume AS gen_nume, j.dezvoltator, j.an, j.created_at
  FROM jocuri j
  LEFT JOIN genuri g ON g.id = j.gen_id
`;

// MariaDB întoarce BOOLEAN ca 0 sau 1
function mapJoc(row) {
  return { ...row, completed: Boolean(row.completed) };
}

async function getJoc(id, userId) {
  const [rows] = await pool.query(`${SELECT_JOC} WHERE j.id = ? AND j.user_id = ?`, [
    id,
    userId,
  ]);
  return rows.length ? mapJoc(rows[0]) : null;
}

// Validează :id și încarcă jocul, sau răspunde cu 400 / 404
async function loadJoc(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const joc = await getJoc(id, DEMO_USER_ID);
  if (!joc) {
    res.status(404).json({ error: "Jocul nu există" });
    return null;
  }
  return joc;
}

// GET /jocuri
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_JOC} WHERE j.user_id = ? ORDER BY j.completed ASC, j.created_at DESC, j.id DESC`,
    [DEMO_USER_ID]
  );
  res.json(rows.map(mapJoc));
});

// GET /jocuri/:id
router.get("/:id", async (req, res) => {
  const joc = await loadJoc(req, res);
  if (joc) res.json(joc);
});

// POST /jocuri
router.post("/", async (req, res) => {
  const { erori, date } = valideazaJoc(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  // Semnele de întrebare țin datele în afara textului SQL: fără SQL injection
  const [result] = await pool.query(
    `INSERT INTO jocuri (user_id, gen_id, titlu, completed, platforma, dezvoltator, an)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      DEMO_USER_ID,
      date.gen_id,
      date.titlu,
      date.completed,
      date.platforma,
      date.dezvoltator ?? null,
      date.an ?? null,
    ]
  );
  res.status(201).json(await getJoc(result.insertId, DEMO_USER_ID));
});

// PATCH /jocuri/:id (modificare parțială)
router.patch("/:id", async (req, res) => {
  const joc = await loadJoc(req, res);
  if (!joc) return;
  const { erori, date } = valideazaJoc(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  const coloane = Object.keys(date); // doar câmpurile acceptate de valideazaJoc
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }
  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(`UPDATE jocuri SET ${set} WHERE id = ? AND user_id = ?`, [
    ...coloane.map((col) => date[col]),
    joc.id,
    DEMO_USER_ID,
  ]);
  res.json(await getJoc(joc.id, DEMO_USER_ID));
});

// DELETE /jocuri/:id
router.delete("/:id", async (req, res) => {
  const joc = await loadJoc(req, res);
  if (!joc) return;
  await pool.query("DELETE FROM jocuri WHERE id = ? AND user_id = ?", [joc.id, DEMO_USER_ID]);
  res.status(204).end();
});

export default router;
