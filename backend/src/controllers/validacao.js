// Funções de validação compartilhadas pelos controllers.

const vazio = (v) => v === undefined || v === null || String(v).trim() === '';

const CNPJ_RE = /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// (00) 0000-0000 fixo ou (00) 00000-0000 celular
const TELEFONE_RE = /^\(\d{2}\) \d{4,5}-\d{4}$/;
const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;

function dataValida(s) {
  if (!DATA_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function validarFornecedor(body) {
  const erros = {};
  const obrig = {
    nome_empresa: 'O nome da empresa é obrigatório.',
    cnpj: 'O CNPJ é obrigatório.',
    endereco: 'O endereço é obrigatório.',
    telefone: 'O telefone é obrigatório.',
    email: 'O e-mail é obrigatório.',
    contato_principal: 'O contato principal é obrigatório.',
  };
  for (const [campo, msg] of Object.entries(obrig)) {
    if (vazio(body[campo])) erros[campo] = msg;
  }
  if (!erros.cnpj && !CNPJ_RE.test(String(body.cnpj).trim()))
    erros.cnpj = 'CNPJ inválido. Use o formato 00.000.000/0000-00.';
  if (!erros.email && !EMAIL_RE.test(String(body.email).trim()))
    erros.email = 'E-mail inválido.';
  if (!erros.telefone && !TELEFONE_RE.test(String(body.telefone).trim()))
    erros.telefone = 'Telefone inválido. Use o formato (00) 0000-0000.';
  return erros;
}

function validarProduto(body) {
  const erros = {};
  if (vazio(body.nome)) erros.nome = 'O nome do produto é obrigatório.';
  if (vazio(body.descricao)) erros.descricao = 'A descrição é obrigatória.';
  if (vazio(body.categoria)) erros.categoria = 'A categoria é obrigatória.';

  if (!vazio(body.codigo_barras) && !/^\d{8,14}$/.test(String(body.codigo_barras).trim()))
    erros.codigo_barras = 'Código de barras inválido. Use de 8 a 14 dígitos numéricos.';

  if (!vazio(body.quantidade)) {
    const q = Number(body.quantidade);
    if (!Number.isInteger(q) || q < 0)
      erros.quantidade = 'A quantidade deve ser um número inteiro maior ou igual a zero.';
  }
  if (!vazio(body.preco)) {
    const p = Number(body.preco);
    if (Number.isNaN(p) || p < 0) erros.preco = 'O preço deve ser um número maior ou igual a zero.';
  }
  if (!vazio(body.data_validade) && !dataValida(String(body.data_validade)))
    erros.data_validade = 'Data de validade inválida. Use o formato AAAA-MM-DD.';
  return erros;
}

module.exports = { vazio, validarFornecedor, validarProduto };
