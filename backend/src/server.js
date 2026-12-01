// API de controle de estoque — Express + SQLite, porta 3001.
const express = require('express');
const cors = require('cors');

const db = require('./db/database'); // cria o banco e as tabelas na primeira execução

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' })); // imagens podem chegar em base64

app.get('/', (req, res) => res.json({ mensagem: 'API de Controle de Estoque no ar.' }));
app.use('/fornecedores', require('./routes/fornecedores'));
app.use('/produtos', require('./routes/produtos'));

app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada!' }));

// JSON malformado ou corpo grande demais
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ erro: 'Imagem muito grande (máx. 5 MB).' });
  console.error(err);
  res.status(500).json({ erro: 'Erro interno no servidor.' });
});

const PORT = process.env.PORT || 3001;
db.pronto
  .then(() => app.listen(PORT, () => console.log(`API rodando em http://localhost:${PORT}/`)))
  .catch((err) => {
    console.error('Falha ao abrir o banco:', err);
    process.exit(1);
  });
