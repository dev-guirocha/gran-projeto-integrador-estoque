import { useEffect, useState } from 'react';
import { api, lerResposta } from '../api.js';
import { mascaraCnpj, mascaraTelefone } from '../mascaras.js';
import Campo from '../components/Campo.jsx';
import Alerta from '../components/Alerta.jsx';

const VAZIO = {
  nome_empresa: '',
  cnpj: '',
  endereco: '',
  telefone: '',
  email: '',
  contato_principal: '',
};

export default function Fornecedores() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(VAZIO);
  const [editandoId, setEditandoId] = useState(null);
  const [erros, setErros] = useState({});
  const [alerta, setAlerta] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function carregar() {
    const r = await api('/fornecedores');
    if (r.ok) setLista(r.data);
    else setAlerta({ tipo: 'erro', texto: r.data.erro });
  }

  useEffect(() => {
    api('/fornecedores').then((r) => {
      if (r.ok) setLista(r.data);
      else setAlerta({ tipo: 'erro', texto: r.data.erro });
    });
  }, []);

  function alterar(e) {
    const { name, value } = e.target;
    let v = value;
    if (name === 'cnpj') v = mascaraCnpj(value);
    if (name === 'telefone') v = mascaraTelefone(value);
    setForm((f) => ({ ...f, [name]: v }));
    setErros((er) => ({ ...er, [name]: undefined }));
  }

  function limpar() {
    setForm(VAZIO);
    setEditandoId(null);
    setErros({});
  }

  async function salvar(e) {
    e.preventDefault();
    setEnviando(true);
    const r = editandoId
      ? await api(`/fornecedores/${editandoId}`, { method: 'PUT', body: form })
      : await api('/fornecedores', { method: 'POST', body: form });
    setEnviando(false);
    const { alerta: a, erros: er } = lerResposta(r);
    setAlerta(a);
    setErros(er);
    if (r.ok) {
      limpar();
      carregar();
    }
  }

  function editar(f) {
    setEditandoId(f.id);
    setForm({
      nome_empresa: f.nome_empresa,
      cnpj: f.cnpj,
      endereco: f.endereco,
      telefone: f.telefone,
      email: f.email,
      contato_principal: f.contato_principal,
    });
    setErros({});
    setAlerta(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function excluir(f) {
    if (!window.confirm(`Excluir o fornecedor "${f.nome_empresa}"?`)) return;
    const r = await api(`/fornecedores/${f.id}`, { method: 'DELETE' });
    setAlerta(lerResposta(r).alerta);
    if (r.ok) {
      if (editandoId === f.id) limpar();
      carregar();
    }
  }

  const input = (name, placeholder, extra = {}) => (
    <input id={name} name={name} value={form[name]} onChange={alterar} placeholder={placeholder} {...extra} />
  );

  return (
    <section>
      <h2>{editandoId ? 'Editar Fornecedor' : 'Cadastro de Fornecedor'}</h2>
      <Alerta alerta={alerta} onFechar={() => setAlerta(null)} />

      <form className="cartao formulario" onSubmit={salvar} noValidate>
        <div className="grade">
          <Campo id="nome_empresa" rotulo="Nome da empresa" erro={erros.nome_empresa} obrigatorio>
            {input('nome_empresa', 'Insira o nome da empresa')}
          </Campo>
          <Campo id="cnpj" rotulo="CNPJ" erro={erros.cnpj} obrigatorio>
            {input('cnpj', '00.000.000/0000-00', { inputMode: 'numeric' })}
          </Campo>
          <Campo id="endereco" rotulo="Endereço" erro={erros.endereco} obrigatorio>
            {input('endereco', 'Insira o endereço completo da empresa')}
          </Campo>
          <Campo id="telefone" rotulo="Telefone" erro={erros.telefone} obrigatorio>
            {input('telefone', '(00) 0000-0000', { inputMode: 'tel' })}
          </Campo>
          <Campo id="email" rotulo="E-mail" erro={erros.email} obrigatorio>
            {input('email', 'exemplo@fornecedor.com', { type: 'email' })}
          </Campo>
          <Campo id="contato_principal" rotulo="Contato principal" erro={erros.contato_principal} obrigatorio>
            {input('contato_principal', 'Nome do contato principal')}
          </Campo>
        </div>
        <div className="acoes">
          <button type="submit" className="botao" disabled={enviando}>
            {editandoId ? 'Salvar alterações' : 'Cadastrar Fornecedor'}
          </button>
          {editandoId && (
            <button type="button" className="botao botao-secundario" onClick={limpar}>
              Cancelar edição
            </button>
          )}
        </div>
      </form>

      <h2>Fornecedores cadastrados</h2>
      {lista.length === 0 ? (
        <p className="vazio">Nenhum fornecedor cadastrado.</p>
      ) : (
        <div className="tabela-rolagem">
          <table className="tabela">
            <thead>
              <tr>
                <th>Empresa</th>
                <th>CNPJ</th>
                <th>Telefone</th>
                <th>E-mail</th>
                <th>Contato</th>
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {lista.map((f) => (
                <tr key={f.id}>
                  <td data-rotulo="Empresa">{f.nome_empresa}</td>
                  <td data-rotulo="CNPJ">{f.cnpj}</td>
                  <td data-rotulo="Telefone">{f.telefone}</td>
                  <td data-rotulo="E-mail">{f.email}</td>
                  <td data-rotulo="Contato">{f.contato_principal}</td>
                  <td className="celula-acoes">
                    <button type="button" className="botao botao-pequeno" onClick={() => editar(f)}>
                      Editar
                    </button>
                    <button type="button" className="botao botao-pequeno botao-perigo" onClick={() => excluir(f)}>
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
