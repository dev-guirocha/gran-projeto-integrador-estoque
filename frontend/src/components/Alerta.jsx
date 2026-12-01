// Mostra a mensagem de sucesso ou de erro devolvida pela API.
export default function Alerta({ alerta, onFechar }) {
  if (!alerta) return null;
  return (
    <div className={`alerta alerta-${alerta.tipo}`} role="status">
      <span>{alerta.texto}</span>
      <button type="button" className="alerta-fechar" onClick={onFechar} aria-label="Fechar mensagem">
        ×
      </button>
    </div>
  );
}
