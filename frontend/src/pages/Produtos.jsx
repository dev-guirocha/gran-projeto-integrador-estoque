import { useEffect, useRef, useState } from 'react';
import { api, lerResposta } from '../api.js';
import Campo from '../components/Campo.jsx';
import Alerta from '../components/Alerta.jsx';

const CATEGORIAS = ['Eletrônicos', 'Alimentos', 'Vestuário'];
const TAMANHO_MAX_IMAGEM = 2 * 1024 * 1024; // 2 MB

const VAZIO = {
  nome: '',
  codigo_barras: '',
  descricao: '',
  quantidade: '',
  categoria: '',
  categoria_outro: '',
  data_validade: '',
  imagem: '',
  preco: '',
};

const formatarData = (iso) => (iso ? iso.split('-').reverse().join('/') : '—');

export default function Produtos() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(VAZIO);
  const [editandoId, setEditandoId] = useState(null);
  const [erros, setErros] = useState({});
  const [alerta, setAlerta] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const arquivoRef = useRef(null);

  async function carregar() {
    const r = await api('/produtos');
    if (r.ok) setLista(r.data);
    else setAlerta({ tipo: 'erro', texto: r.data.erro });
  }

  useEffect(() => {
    api('/produtos').then((r) => {
      if (r.ok) setLista(r.data);
      else setAlerta({ tipo: 'erro', texto: r.data.erro });
    });
  }, []);

  function alterar(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    const campoErro = name === 'categoria_outro' ? 'categoria' : name;
    setErros((er) => ({ ...er, [campoErro]: undefined }));
  }

  function escolherImagem(e) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    if (!arquivo.type.startsWith('image/')) {
      setErros((er) => ({ ...er, imagem: 'Selecione um arquivo de imagem.' }));
      e.target.value = '';
      return;
    }
    if (arquivo.size > TAMANHO_MAX_IMAGEM) {
      setErros((er) => ({ ...er, imagem: 'A imagem deve ter no máximo 2 MB.' }));
      e.target.value = '';
      return;
    }
    const leitor = new FileReader();
    leitor.onload = () => {
      setForm((f) => ({ ...f, imagem: leitor.result }));
      setErros((er) => ({ ...er, imagem: undefined }));
    };
    leitor.readAsDataURL(arquivo);
  }

  function removerImagem() {
    setForm((f) => ({ ...f, imagem: '' }));
    if (arquivoRef.current) arquivoRef.current.value = '';
  }

  function limpar() {
    setForm(VAZIO);
    setEditandoId(null);
    setErros({});
    if (arquivoRef.current) arquivoRef.current.value = '';
  }

  async function salvar(e) {
    e.preventDefault();
    const { categoria_outro, ...resto } = form;
    const corpo = {
      ...resto,
      categoria: form.categoria === 'Outro' ? categoria_outro.trim() : form.categoria,
    };
    setEnviando(true);
    const r = editandoId
      ? await api(`/produtos/${editandoId}`, { method: 'PUT', body: corpo })
      : await api('/produtos', { method: 'POST', body: corpo });
    setEnviando(false);
    const { alerta: a, erros: er } = lerResposta(r);
    setAlerta(a);
    setErros(er);
    if (r.ok) {
      limpar();
      carregar();
    }
  }

  function editar(p) {
    const conhecida = CATEGORIAS.includes(p.categoria);
    setEditandoId(p.id);
    setForm({
      nome: p.nome,
      codigo_barras: p.codigo_barras || '',
      descricao: p.descricao,
      quantidade: String(p.quantidade ?? ''),
      categoria: conhecida ? p.categoria : 'Outro',
      categoria_outro: conhecida ? '' : p.categoria,
      data_validade: p.data_validade || '',
      imagem: p.imagem || '',
      preco: p.preco ?? '',
    });
    setErros({});
    setAlerta(null);
    if (arquivoRef.current) arquivoRef.current.value = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function excluir(p) {
    if (!window.confirm(`Excluir o produto "${p.nome}"?`)) return;
    const r = await api(`/produtos/${p.id}`, { method: 'DELETE' });
    setAlerta(lerResposta(r).alerta);
    if (r.ok) {
      if (editandoId === p.id) limpar();
      carregar();
    }
  }

  return (
    <section>
      <h2>{editandoId ? 'Editar Produto' : 'Cadastro de Produto'}</h2>
      <Alerta alerta={alerta} onFechar={() => setAlerta(null)} />

      <form className="cartao formulario" onSubmit={salvar} noValidate>
        <div className="grade">
          <Campo id="nome" rotulo="Nome do produto" erro={erros.nome} obrigatorio>
            <input id="nome" name="nome" value={form.nome} onChange={alterar} placeholder="Insira o nome do produto" />
          </Campo>
          <Campo id="codigo_barras" rotulo="Código de barras" erro={erros.codigo_barras}>
            <input
              id="codigo_barras"
              name="codigo_barras"
              value={form.codigo_barras}
              onChange={alterar}
              placeholder="Insira o código de barras"
              inputMode="numeric"
            />
          </Campo>
          <Campo id="descricao" rotulo="Descrição" erro={erros.descricao} obrigatorio>
            <textarea
              id="descricao"
              name="descricao"
              value={form.descricao}
              onChange={alterar}
              placeholder="Descreva brevemente o produto"
              rows={3}
            />
          </Campo>
          <Campo id="quantidade" rotulo="Quantidade em estoque" erro={erros.quantidade}>
            <input
              id="quantidade"
              name="quantidade"
              type="number"
              min="0"
              step="1"
              value={form.quantidade}
              onChange={alterar}
              placeholder="Quantidade disponível"
            />
          </Campo>
          <Campo id="categoria" rotulo="Categoria" erro={erros.categoria} obrigatorio>
            <select id="categoria" name="categoria" value={form.categoria} onChange={alterar}>
              <option value="">Selecione uma categoria</option>
              {CATEGORIAS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="Outro">Outro</option>
            </select>
            {form.categoria === 'Outro' && (
              <input
                name="categoria_outro"
                aria-label="Outra categoria"
                value={form.categoria_outro}
                onChange={alterar}
                placeholder="Informe a categoria"
                className="campo-extra"
              />
            )}
          </Campo>
          <Campo id="data_validade" rotulo="Data de validade" erro={erros.data_validade}>
            <input id="data_validade" name="data_validade" type="date" value={form.data_validade} onChange={alterar} />
          </Campo>
          <Campo id="preco" rotulo="Preço (R$)" erro={erros.preco}>
            <input
              id="preco"
              name="preco"
              type="number"
              min="0"
              step="0.01"
              value={form.preco}
              onChange={alterar}
              placeholder="0,00"
            />
          </Campo>
          <Campo id="imagem" rotulo="Imagem do produto" erro={erros.imagem}>
            <input id="imagem" type="file" accept="image/*" ref={arquivoRef} onChange={escolherImagem} />
            {form.imagem && (
              <div className="previa">
                <img src={form.imagem} alt="Prévia da imagem do produto" />
                <button type="button" className="botao botao-pequeno botao-secundario" onClick={removerImagem}>
                  Remover imagem
                </button>
              </div>
            )}
          </Campo>
        </div>
        <div className="acoes">
          <button type="submit" className="botao" disabled={enviando}>
            {editandoId ? 'Salvar alterações' : 'Cadastrar Produto'}
          </button>
          {editandoId && (
            <button type="button" className="botao botao-secundario" onClick={limpar}>
              Cancelar edição
            </button>
          )}
        </div>
      </form>

      <h2>Produtos cadastrados</h2>
      {lista.length === 0 ? (
        <p className="vazio">Nenhum produto cadastrado.</p>
      ) : (
        <div className="tabela-rolagem">
          <table className="tabela">
            <thead>
              <tr>
                <th>Imagem</th>
                <th>Nome</th>
                <th>Código de barras</th>
                <th>Categoria</th>
                <th>Qtd.</th>
                <th>Validade</th>
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p.id}>
                  <td data-rotulo="Imagem">
                    {p.imagem ? <img className="miniatura" src={p.imagem} alt={p.nome} /> : <span className="sem-imagem">—</span>}
                  </td>
                  <td data-rotulo="Nome">{p.nome}</td>
                  <td data-rotulo="Código">{p.codigo_barras || '—'}</td>
                  <td data-rotulo="Categoria">{p.categoria}</td>
                  <td data-rotulo="Qtd.">{p.quantidade}</td>
                  <td data-rotulo="Validade">{formatarData(p.data_validade)}</td>
                  <td className="celula-acoes">
                    <button type="button" className="botao botao-pequeno" onClick={() => editar(p)}>
                      Editar
                    </button>
                    <button type="button" className="botao botao-pequeno botao-perigo" onClick={() => excluir(p)}>
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
