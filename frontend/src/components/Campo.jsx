// Rótulo + controle + mensagem de erro ao lado do campo.
export default function Campo({ id, rotulo, erro, obrigatorio, children }) {
  return (
    <div className={`campo${erro ? ' campo-com-erro' : ''}`}>
      <label htmlFor={id}>
        {rotulo}
        {obrigatorio && <span className="obrigatorio"> *</span>}
      </label>
      {children}
      {erro && (
        <span className="erro-campo" role="alert">
          {erro}
        </span>
      )}
    </div>
  );
}
