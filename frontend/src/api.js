// Endereço da API (backend Express). Altere aqui se a porta mudar.
export const API_URL = 'http://localhost:3001';

// Faz a chamada e devolve { ok, status, data } sem lançar erro em 4xx,
// para a tela exibir exatamente a mensagem que a API mandou.
export async function api(caminho, { method = 'GET', body } = {}) {
  try {
    const resp = await fetch(`${API_URL}${caminho}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await resp.json().catch(() => ({}));
    return { ok: resp.ok, status: resp.status, data };
  } catch {
    return {
      ok: false,
      status: 0,
      data: { erro: `Não foi possível conectar à API em ${API_URL}. O backend está rodando?` },
    };
  }
}

// Converte a resposta de api() em alerta + erros por campo.
export function lerResposta(resp) {
  const { ok, data } = resp;
  if (ok) return { alerta: { tipo: 'sucesso', texto: data.mensagem }, erros: {} };
  return { alerta: { tipo: 'erro', texto: data.erro || 'Erro inesperado.' }, erros: data.erros || {} };
}
