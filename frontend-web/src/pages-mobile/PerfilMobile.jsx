
import "../styles-mobile/perfilMobile.css";

export default function PerfilMobile({
  usuario,
  formulario,
  atualizarCampo,
  salvarPerfil,
  carregando,
  mensagem,
  erro,
  onInicio,
  onSair
}) {
  return (
    <main className="perfil-mobile">
      <header className="pmf-cabecalho">
        <button type="button" onClick={onInicio}>
          <span>‹</span>
          Início
        </button>

        <span className="pmf-marca">ConectaEdu</span>

        <button type="button" onClick={onSair}>
          Sair
        </button>
      </header>

      <section className="pmf-conteudo">
        <div className="pmf-titulo">
          <span className="pmf-etiqueta">MINHA CONTA</span>
          <h1>Meu perfil</h1>
          <p>
            Mantenha suas informações atualizadas para
            facilitar a conexão com outros estudantes.
          </p>
        </div>

        <section className="pmf-identificacao">
          <div className="pmf-avatar">
            {formulario.fotoPerfil ? (
              <img
                src={formulario.fotoPerfil}
                alt="Foto de perfil"
              />
            ) : (
              <span>
                {usuario?.nome?.charAt(0)?.toUpperCase() || "U"}
              </span>
            )}
          </div>

          <div className="pmf-dados-usuario">
            <h2>{usuario?.nome || "Estudante"}</h2>
            <p>{usuario?.email || ""}</p>
          </div>
        </section>

        <form
          className="pmf-formulario"
          onSubmit={salvarPerfil}
        >
          <div className="pmf-formulario-titulo">
            <h2>Informações pessoais</h2>
            <p>Edite os campos que deseja atualizar.</p>
          </div>

          <div className="pmf-campo">
            <label htmlFor="pmf-telefone">Telefone</label>
            <input
              id="pmf-telefone"
              name="telefone"
              type="tel"
              maxLength={20}
              value={formulario.telefone}
              onChange={atualizarCampo}
              placeholder="Informe seu telefone"
            />
          </div>

          <div className="pmf-campo">
            <label htmlFor="pmf-instituicao">Instituição</label>
            <input
              id="pmf-instituicao"
              name="instituicao"
              type="text"
              maxLength={150}
              value={formulario.instituicao}
              onChange={atualizarCampo}
              placeholder="Ex.: IFAL"
            />
          </div>

          <div className="pmf-campo">
            <label htmlFor="pmf-curso">Curso</label>
            <input
              id="pmf-curso"
              name="curso"
              type="text"
              maxLength={120}
              value={formulario.curso}
              onChange={atualizarCampo}
              placeholder="Informe seu curso"
            />
          </div>

          <div className="pmf-campo">
            <label htmlFor="pmf-fotoPerfil">
              Foto de perfil (URL)
            </label>
            <input
              id="pmf-fotoPerfil"
              name="fotoPerfil"
              type="url"
              maxLength={255}
              value={formulario.fotoPerfil}
              onChange={atualizarCampo}
              placeholder="https://exemplo.com/foto.jpg"
            />
          </div>

          <div className="pmf-campo">
            <label htmlFor="pmf-biografia">Biografia</label>
            <textarea
              id="pmf-biografia"
              name="biografia"
              rows={5}
              value={formulario.biografia}
              onChange={atualizarCampo}
              placeholder="Conte um pouco sobre você..."
            />
          </div>

          {mensagem && (
            <p className="pmf-mensagem pmf-sucesso" role="status">
              {mensagem}
            </p>
          )}

          {erro && (
            <p className="pmf-mensagem pmf-erro" role="alert">
              {erro}
            </p>
          )}

          <button
            className="pmf-salvar"
            type="submit"
            disabled={carregando}
          >
            {carregando ? "Salvando..." : "Salvar alterações"}
          </button>
        </form>
      </section>
    </main>
  );
}
