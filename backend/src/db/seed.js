// Dados de exemplo para a API publicada (npm run seed).
// Só insere se o banco estiver vazio, então pode rodar a cada inicialização.
const db = require('./database');

async function semear() {
  await db.pronto;

  const total = db.prepare('SELECT (SELECT COUNT(*) FROM produtos) + (SELECT COUNT(*) FROM fornecedores) AS n').get().n;
  if (total > 0) {
    console.log('Seed: banco já tem dados, nada a fazer.');
    return;
  }

  const inserirFornecedor = db.prepare(
    `INSERT INTO fornecedores (nome_empresa, cnpj, endereco, telefone, email, contato_principal)
     VALUES (@nome_empresa, @cnpj, @endereco, @telefone, @email, @contato_principal)`
  );
  const inserirProduto = db.prepare(
    `INSERT INTO produtos (nome, codigo_barras, descricao, quantidade, categoria, data_validade, preco)
     VALUES (@nome, @codigo_barras, @descricao, @quantidade, @categoria, @data_validade, @preco)`
  );
  const associar = db.prepare('INSERT INTO produto_fornecedor (produto_id, fornecedor_id) VALUES (?, ?)');

  db.transaction(() => {
    const f1 = inserirFornecedor.run({
      nome_empresa: 'Distribuidora Alfa',
      cnpj: '12.345.678/0001-90',
      endereco: 'Rua das Flores, 100 - Centro',
      telefone: '(79) 3333-4444',
      email: 'contato@alfa.com',
      contato_principal: 'Ana',
    }).lastInsertRowid;
    inserirFornecedor.run({
      nome_empresa: 'Beta Suprimentos',
      cnpj: '98.765.432/0001-10',
      endereco: 'Av. Central, 50 - Industrial',
      telefone: '(79) 99999-8888',
      email: 'vendas@beta.com',
      contato_principal: 'Bruno',
    });
    const p1 = inserirProduto.run({
      nome: 'Mouse USB',
      codigo_barras: '7891234567890',
      descricao: 'Mouse óptico com fio',
      quantidade: 10,
      categoria: 'Eletrônicos',
      data_validade: null,
      preco: 49.9,
    }).lastInsertRowid;
    inserirProduto.run({
      nome: 'Arroz 5 kg',
      codigo_barras: '7890000000017',
      descricao: 'Arroz branco tipo 1',
      quantidade: 40,
      categoria: 'Alimentos',
      data_validade: '2027-06-30',
      preco: 27.5,
    });
    associar.run(p1, f1);
  })();

  console.log('Seed: 2 fornecedores, 2 produtos e 1 associação criados.');
}

semear().catch((err) => {
  console.error('Seed falhou:', err);
  process.exit(1);
});
