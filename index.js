require("dotenv").config();
const express = require("express");
const { Pool } = require("pg");

const app = express();
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

app.get("/", (req, res) => {
  res.send("Backend funcionando 🚀");
});

app.get("/db/ping", async (req, res) => {
  try {
    const r = await pool.query("select now() as now");
    res.json({ ok: true, now: r.rows[0].now });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e.message || e) });
  }
});

app.get("/pacientes", async (req, res) => {
  try {
    const q = (req.query.q || "").toString().trim();

    let sql = `
      select id_paciente, nombre, "DNI", telefono, mail
      from datos_pacientes
    `;

    const params = [];

    if (q) {
      params.push(`%${q}%`);
      sql += ` where (nombre ilike $1 or "DNI"::text ilike $1)`;
    }

    sql += ` order by nombre nulls last limit 20`;

    const r = await pool.query(sql, params);
    res.json(r.rows);

  } catch (e) {
    res.status(500).json({
      ok: false,
      error: e.message,
    });
  }
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});