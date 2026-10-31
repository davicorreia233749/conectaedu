import "../styles/auth.css";

export default function AuthForm({ cadastro, onSubmit, carregando, mensagem, onAlternar, onInicio }) {
  return (
    <main className="auth-layout">
      <aside className="auth-lateral">
        <a className="marca" href="#" onClick={(event) => { event.preventDefault(); onInicio(); }}>conecta<span>edu</span></a>
        <div className="lateral-conteudo">
          <span className="sobrelinha">APRENDIZAGEM COLABORATIVA</span>
          <h1>Estudar fica melhor quando ninguém estuda sozinho.</h1>
          <p>Um espaço para trocar conhecimentos, encontrar ajuda e aprender junto com outros estudantes.</p>
        </div>
        <span className="lateral-rodape">ConectaEdu · Comunidade de aprendizagem</span>
      </aside>

      <section className="auth-principal">
        <div className="auth-mobile-marca">
          <a className="marca" href="#" onClick={(event) => { event.preventDefault(); onInicio(); }}>conecta<span>edu</span></a>
        </div>
        <div className="formulario-container">
          <span className="form-etiqueta">{cadastro ? "PRIMEIRO ACESSO" : "BEM-VINDO DE VOLTA"}</span>
          <h2>{cadastro ? "Crie sua conta" : "Entre na sua conta"}</h2>
          <p className="form-descricao">{cadastro ? "Preencha os dados para fazer parte da comunidade." : "Acesse sua conta para continuar seus estudos."}</p>

          <form onSubmit={onSubmit}>
            {cadastro && <label>Nome completo<input name="nome" type="text" placeholder="Como você se chama?" autoComplete="name" maxLength={120} required /></label>}
            <label>E-mail<input name="email" type="email" placeholder="voce@exemplo.com" autoComplete="email" maxLength={150} required /></label>
            <label>Senha<input name="senha" type="password" placeholder="Digite sua senha" autoComplete={cadastro ? "new-password" : "current-password"} minLength={cadastro ? 8 : undefined} maxLength={72} required /></label>
            {cadastro && <label>Confirmar senha<input name="confirmarSenha" type="password" placeholder="Digite a senha novamente" autoComplete="new-password" minLength={8} maxLength={72} required /></label>}
            <button className="botao-principal" type="submit" disabled={carregando}>{carregando ? "Aguarde..." : cadastro ? "Criar conta" : "Entrar"}</button>
          </form>

          {mensagem && <p className="mensagem-form" role="status">{mensagem}</p>}
          <p className="alternativa">{cadastro ? "Já tem uma conta?" : "Ainda não tem uma conta?"}{" "}<button className="link-texto" type="button" disabled={carregando} onClick={onAlternar}>{cadastro ? "Fazer login" : "Criar cadastro"}</button></p>
        </div>
      </section>
    </main>
  );
}
