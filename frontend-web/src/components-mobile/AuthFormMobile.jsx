import { useState } from "react";
import "../styles-mobile/authMobile.css";

export default function AuthMobile({
  cadastro = false,
  onSubmit,
  carregando = false,
  mensagem = "",
  onAlternar,
  onInicio
}) {
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);

  function enviarFormulario(event) {
    event.preventDefault();

    if (onSubmit) {
      onSubmit(event);
    }
  }

  return (
    <main className="auth-mobile">
      <div className="auth-mobile-container">

        <header className="auth-mobile-header">
          {onInicio && (
            <button
              type="button"
              className="auth-mobile-voltar"
              onClick={onInicio}
            >
              ← Voltar
            </button>
          )}

          <div className="auth-mobile-logo">
            <div className="auth-mobile-logo-icon">C</div>
            <span>ConectaEdu</span>
          </div>
        </header>

        <section className="auth-mobile-content">
          <div className="auth-mobile-intro">
            <span className="auth-mobile-tag">
              {cadastro ? "FAÇA PARTE" : "BEM-VINDO DE VOLTA"}
            </span>

            <h1>
              {cadastro
                ? "Crie sua conta"
                : "Que bom ter você aqui!"}
            </h1>

            <p>
              {cadastro
                ? "Conecte-se a outros estudantes e compartilhe conhecimento."
                : "Entre na sua conta e continue sua jornada de aprendizado."}
            </p>
          </div>

          <form
            className="auth-mobile-form"
            onSubmit={enviarFormulario}
          >
            {cadastro && (
              <div className="auth-mobile-field">
                <label htmlFor="auth-nome">Nome completo</label>
                <input
                  id="auth-nome"
                  type="text"
                  name="nome"
                  placeholder="Digite seu nome"
                  autoComplete="name"
                  required
                />
              </div>
            )}

            <div className="auth-mobile-field">
              <label htmlFor="auth-email">E-mail</label>
              <input
                id="auth-email"
                type="email"
                name="email"
                placeholder="seuemail@exemplo.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-mobile-field">
              <label htmlFor="auth-senha">Senha</label>

              <div className="auth-mobile-password">
                <input
                  id="auth-senha"
                  type={mostrarSenha ? "text" : "password"}
                  name="senha"
                  placeholder="Digite sua senha"
                  autoComplete={
                    cadastro ? "new-password" : "current-password"
                  }
                  required
                />

                <button
                  type="button"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                >
                  {mostrarSenha ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </div>

            {cadastro && (
              <div className="auth-mobile-field">
                <label htmlFor="auth-confirmar-senha">
                  Confirmar senha
                </label>

                <div className="auth-mobile-password">
                  <input
                    id="auth-confirmar-senha"
                    type={mostrarConfirmacao ? "text" : "password"}
                    name="confirmarSenha"
                    placeholder="Digite novamente sua senha"
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setMostrarConfirmacao(!mostrarConfirmacao)
                    }
                    aria-label={
                      mostrarConfirmacao
                        ? "Ocultar confirmação"
                        : "Mostrar confirmação"
                    }
                  >
                    {mostrarConfirmacao ? "Ocultar" : "Mostrar"}
                  </button>
                </div>
              </div>
            )}

            {mensagem && (
              <div
                className="auth-mobile-message"
                role="alert"
              >
                {mensagem}
              </div>
            )}

            <button
              type="submit"
              className="auth-mobile-submit"
              disabled={carregando}
            >
              {carregando
                ? "Aguarde..."
                : cadastro
                  ? "Criar minha conta"
                  : "Entrar"}
            </button>
          </form>

          <div className="auth-mobile-switch">
            <span>
              {cadastro
                ? "Já possui uma conta?"
                : "Ainda não possui uma conta?"}
            </span>

            {onAlternar && (
              <button
                type="button"
                onClick={onAlternar}
                disabled={carregando}
              >
                {cadastro ? "Fazer login" : "Criar conta"}
              </button>
            )}
          </div>
        </section>

        <footer className="auth-mobile-footer">
          ConectaEdu · Conectando estudantes
        </footer>

      </div>
    </main>
  );
}