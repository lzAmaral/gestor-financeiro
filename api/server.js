import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import morgan from 'morgan';

const app = express();
app.use(express.json()); // API aceita JSON
app.use(cors());
app.use(morgan('dev'));

// Conectar no MongoDB Atlas
mongoose.connect(process.env.MONGODB_URI, { dbName: 'GestorFinanceiro' })
  .then(() => console.log('Conectado ao MongoDB'))
  .catch(err => console.error('Erro na conexão:', err.message));

// Modelo Movimentacao
const movimentacaoSchema = new mongoose.Schema({
  descricao: { type: String, required: true, trim: true },
  valor:     { type: Number, required: true, min: 0.01 },
  tipo:      { type: String, required: true, enum: ['entrada', 'saida'] },
  categoria: { type: String, required: true, trim: true },
  data:      { type: Date, required: true },
}, { collection: 'Movimentacoes', timestamps: true });
const Movimentacao = mongoose.model('Movimentacao', movimentacaoSchema, 'Movimentacoes');

// Rota inicial
app.get('/', (req, res) => res.json({ msg: 'API rodando' }));

// Listar movimentações
app.get('/movimentacoes', async (req, res) => {
  const movimentacoes = await Movimentacao.find().sort({ data: -1 });
  res.json(movimentacoes);
});

// Consulta pelo ID
app.get('/movimentacoes/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const movimentacao = await Movimentacao.findById(req.params.id);
    if (!movimentacao) return res.status(404).json({ error: 'Movimentação não encontrada' });
    res.json(movimentacao);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Criar movimentação
app.post('/movimentacoes', async (req, res) => {
  try {
    const movimentacao = await Movimentacao.create(req.body);
    res.status(201).json(movimentacao);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Editar movimentação
app.put('/movimentacoes/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const movimentacao = await Movimentacao.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!movimentacao) return res.status(404).json({ error: 'Movimentação não encontrada' });
    res.json(movimentacao);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Excluir movimentação
app.delete('/movimentacoes/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const movimentacao = await Movimentacao.findByIdAndDelete(req.params.id);
    if (!movimentacao) return res.status(404).json({ error: 'Movimentação não encontrada' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Iniciar servidor
app.listen(process.env.PORT, () =>
  console.log(`Servidor rodando em http://localhost:${process.env.PORT}`)
);
