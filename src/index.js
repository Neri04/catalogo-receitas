require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(cors());

app.get('/health', (_, res) => res.json({ ok: true }));

app.get('/receitas', async (_, res) => {
  const r = await db.query('SELECT * FROM receitas ORDER BY id DESC');
  res.json(r.rows);
});

app.post('/receitas', async (req, res) => {
  const { nome, ingredientes, modo_preparo } = req.body || {};
  if (!nome || !ingredientes || !modo_preparo) {
    return res.status(400).json({ erro: 'Campos obrigatórios: nome, ingredientes, modo_preparo' });
  }
  await db.query(
    'INSERT INTO receitas (nome, ingredientes, modo_preparo) VALUES ($1,$2,$3)',
    [nome, ingredientes, modo_preparo]
  );
  return res.status(201).json({ mensagem: 'Receita adicionada!' });
});

app.put('/receitas/:id', async (req, res) => {
  const { id } = req.params;
  const { nome } = req.body || {};
  if (!nome) return res.status(400).json({ erro: 'Campo obrigatório: nome' });
  const r = await db.query('UPDATE receitas SET nome=$1 WHERE id=$2', [nome, id]);
  if (r.rowCount === 0) return res.status(404).json({ erro: 'Não encontrada' });
  return res.json({ mensagem: 'Atualizado!' });
});

app.delete('/receitas/:id', async (req, res) => {
  const { id } = req.params;
  const r = await db.query('DELETE FROM receitas WHERE id=$1', [id]);
  if (r.rowCount === 0) return res.status(404).json({ erro: 'Não encontrada' });
  return res.json({ mensagem: 'Deletada!' });
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => console.log(`API de receitas na porta ${PORT}`));