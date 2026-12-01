import { useEffect, useState } from 'react';
import { api, lerResposta } from '../api.js';
import Alerta from '../components/Alerta.jsx';

export default function Associacao() {
  const [produtos, setProdutos] = useState([]);
  const [fornecedores, setFornecedores] = useState([]);
  const [produtoId, setProdutoId] = useState('');
  const [fornecedorId, setFornecedorId] = useState('');
  const [associados, setAssociados] = useState([]);
  const [alerta, setAlerta] = useState(null);
  const [erroFornecedor, setErroFornecedor] = useState('');

  useEffect(() => {
    (async () => {
      const [rp, rf] = await Promise.all([api('/produtos'), api('/fornecedores')]);
      if (rp.ok) setProdutos(rp.data);
      if (rf.ok) setFornecedores(rf.data);
      if (!rp.ok || !rf.ok) setAlerta({ tipo: 'erro', texto: (rp.ok ? rf : rp).data.erro });
    })();
  }, []);

  async function carregarAssociados(id) {
    if (!id) return setAssociados([]);
    const r = await api(`/produtos/${id}/fornecedores`);
    if (r.ok) setAssociados(r.data);
    else setAlerta({ tipo: 'erro', texto: r.data.erro });
  }

  function escolherProduto(e) {
    const id = e.target.value;
    setProdutoId(id);
    setFornecedorId('');
    setErroFornecedor('');
    setAlerta(null);
    carregarAssociados(id);
  }

  async function associar(e) {
    e.preventDefault();
    const r = await api(`/produtos/${produtoId}/fornecedores`, {
      method: 'POST',
      body: { fornecedor_id: fornecedorId ? Number(fornecedorId) : null },
    });
    const { alerta: a, erros } = lerResposta(r);
    setAlerta(a);
    setErroFornecedor(erros.fornecedor_id || '');
    if (r.ok) {
      setFornecedorId('');
      carregarAssociados(produtoId);
    }
  }

  async function desassociar(f) {
    if (!window.confirm(`Desassociar "${f.nome_empresa}" deste produto?`)) return;
    const r = await api(`/produtos/${produtoId}/fornecedores/${f.id}`, { method: 'DELETE' });
    setAlerta(lerResposta(r).alerta);
    if (r.ok) carregarAssociados(produtoId);
  }

  const produto = produtos.find((p) => String(p.id) === produtoId);

  return (
    <section>
      <h2>Associação de Fornecedor a Produto</h2>
      <Alerta alerta={alerta} onFechar={() => setAlerta(null)} />

      <div className="cartao">
        <div className="campo">
          <label htmlFor="produto">Produto</label>
          <select id="produto" value={produtoId} onChange={escolherProduto}>
            <option value="">Selecione um produto</option>
            {produtos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
        </div>

        {produto && (
          <div className="detalhe-produto">
            {produto.imagem ? (
              <img className="miniatura-grande" src={produto.imagem} alt={produto.nome} />
            ) : (
              <div className="miniatura-grande sem-imagem">Sem imagem</div>
            )}
            <dl>
              <dt>Nome</dt>
              <dd>{produto.nome}</dd>
              <dt>Código de barras</dt>
              <dd>{produto.codigo_barras || '—'}</dd>
              <dt>Descrição</dt>
              <dd>{produto.descricao}</dd>
            </dl>
          </div>
        )}
      </div>

      {produto && (
        <>
          <form className="cartao linha-associar" onSubmit={associar} noValidate>
            <div className={`campo${erroFornecedor ? ' campo-com-erro' : ''}`}>
              <label htmlFor="fornecedor">Fornecedor</label>
              <select
                id="fornecedor"
                value={fornecedorId}
                onChange={(e) => {
                  setFornecedorId(e.target.value);
                  setErroFornecedor('');
                }}
              >
                <option value="">Selecione um fornecedor</option>
                {fornecedores.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nome_empresa}
                  </option>
                ))}
              </select>
              {erroFornecedor && (
                <span className="erro-campo" role="alert">
                  {erroFornecedor}
                </span>
              )}
            </div>
            <button type="submit" className="botao">
              Associar Fornecedor
            </button>
          </form>

          <h2>Fornecedores associados</h2>
          {associados.length === 0 ? (
            <p className="vazio">Nenhum fornecedor associado a este produto.</p>
          ) : (
            <div className="tabela-rolagem">
              <table className="tabela">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>CNPJ</th>
                    <th aria-label="Ações" />
                  </tr>
                </thead>
                <tbody>
                  {associados.map((f) => (
                    <tr key={f.id}>
                      <td data-rotulo="Nome">{f.nome_empresa}</td>
                      <td data-rotulo="CNPJ">{f.cnpj}</td>
                      <td className="celula-acoes">
                        <button type="button" className="botao botao-pequeno botao-perigo" onClick={() => desassociar(f)}>
                          Desassociar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
