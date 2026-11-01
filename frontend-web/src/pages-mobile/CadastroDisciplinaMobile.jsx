
import "../styles-mobile/disciplinasMobile.css";

function CadastroDisciplinaMobile({
  usuario,
  disciplinas = [],
  carregandoDisciplinas,
  erroDisciplinas,
  secao,
  setSecao,
  catalogo,
  carregandoCatalogo,
  disciplinaId,
  setDisciplinaId,
  tipo,
  setTipo,
  nivel,
  setNivel,
  descricao,
  setDescricao,
  editandoId,
  tipoEdicao,
  setTipoEdicao,
  nivelEdicao,
  setNivelEdicao,
  descricaoEdicao,
  setDescricaoEdicao,
  salvando,
  mensagem,
  erro,
  setErro,
  setMensagem,
  cadastrarDisciplina,
  voltarSecao,
  iniciarEdicao,
  salvarEdicao,
  alterarAtendimento,
  removerDisciplina,
  onAtualizar,
  onInicio,
  onAbrirEstudantes,
  onSair,
  rotuloNivel,
  obterIdVinculo,
  obterNomeDisciplina,
  obterIdDisciplina,
}) {
  const precisoAprender = disciplinas.filter(
    (item) => item.tipo === "PRECISA_AJUDA"
  );

  const possoEnsinar = disciplinas.filter(
    (item) => item.tipo === "OFERECE_AJUDA"
  );

  async function abrirGerenciamento() {
    setSecao("gerenciar");
    setErro("");
    setMensagem("");

    if (onAtualizar) {
      await onAtualizar();
    }
  }

  function abrirCadastro() {
    setSecao("cadastrar");
    setErro("");
    setMensagem("");
  }

  function renderizarLista(lista, textoVazio, precisaAjuda = false) {
    if (carregandoDisciplinas) {
      return <p className="cdm-vazio">Carregando disciplinas...</p>;
    }

    if (lista.length === 0) {
      return <p className="cdm-vazio">{textoVazio}</p>;
    }

    return (
      <div className="cdm-lista">
        {lista.map((item) => {
          const idVinculo = obterIdVinculo(item);
          const editando = editandoId === idVinculo;
          const atendimentoAtivo = item.atendimentoAtivo !== false;

          return (
            <article
              className="cdm-disciplina"
              key={idVinculo ?? `${obterIdDisciplina(item)}-${item.tipo}`}
            >
              <div className="cdm-disciplina-topo">
                <h3>{obterNomeDisciplina(item)}</h3>
                {!precisaAjuda && (
                  <span
                    className={`cdm-status ${
                      atendimentoAtivo ? "ativo" : "inativo"
                    }`}
                  >
                    {atendimentoAtivo ? "Ativo" : "Desativado"}
                  </span>
                )}
              </div>

              <p className="cdm-nivel">
                Nível: {rotuloNivel(item.nivel)}
              </p>

              {item.descricaoExperiencia && (
                <p className="cdm-descricao">
                  {item.descricaoExperiencia}
                </p>
              )}

              {editando ? (
                <form
                  className="cdm-formulario"
                  onSubmit={(event) => salvarEdicao(event, item)}
                >
                  <label>
                    Tipo de vínculo
                    <select
                      value={tipoEdicao}
                      onChange={(event) => setTipoEdicao(event.target.value)}
                      required
                      disabled={salvando}
                    >
                      <option value="PRECISA_AJUDA">Quero aprender</option>
                      <option value="OFERECE_AJUDA">Posso ensinar</option>
                    </select>
                  </label>

                  <label>
                    Nível de conhecimento
                    <select
                      value={nivelEdicao}
                      onChange={(event) => setNivelEdicao(event.target.value)}
                      disabled={salvando}
                    >
                      <option value="">Selecione o nível</option>
                      <option value="BASICO">Básico</option>
                      <option value="INTERMEDIARIO">Intermediário</option>
                      <option value="AVANCADO">Avançado</option>
                    </select>
                  </label>

                  <label>
                    Descrição
                    <textarea
                      rows={4}
                      value={descricaoEdicao}
                      onChange={(event) =>
                        setDescricaoEdicao(event.target.value)
                      }
                      placeholder="Conte sobre sua experiência ou suas dúvidas."
                      disabled={salvando}
                    />
                  </label>

                  <button className="cdm-botao principal" disabled={salvando}>
                    {salvando ? "Salvando..." : "Salvar alterações"}
                  </button>

                  <button
                    className="cdm-botao secundario"
                    type="button"
                    onClick={() => setSecao("gerenciar") || setErro("")}
                    disabled={salvando}
                  >
                    Cancelar
                  </button>
                </form>
              ) : (
                <div className="cdm-acoes">
                  {precisaAjuda && (
                    <button
                      className="cdm-botao principal"
                      type="button"
                      onClick={() => onAbrirEstudantes?.(item)}
                    >
                      Procurar estudantes disponíveis
                    </button>
                  )}

                  <button
                    className="cdm-botao secundario"
                    type="button"
                    onClick={() => iniciarEdicao(item)}
                    disabled={salvando}
                  >
                    Editar
                  </button>

                  {!precisaAjuda && (
                    <button
                      className="cdm-botao secundario"
                      type="button"
                      onClick={() => alterarAtendimento(item)}
                      disabled={salvando}
                    >
                      {atendimentoAtivo
                        ? "Desativar atendimento"
                        : "Reativar atendimento"}
                    </button>
                  )}

                  <button
                    className="cdm-botao perigo"
                    type="button"
                    onClick={() => removerDisciplina(item)}
                    disabled={salvando}
                  >
                    Remover
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <main className="cadastro-disciplina-mobile">
      <header className="cdm-cabecalho">
        <div>
          <span className="cdm-marca">CONECTA EDU</span>
          <h1>Minhas disciplinas</h1>
          <p>
            Organize as matérias que deseja aprender e aquelas que pode ensinar.
          </p>
        </div>

        <button
          className="cdm-sair"
          type="button"
          onClick={onSair}
        >
          Sair da conta
        </button>
      </header>

      {mensagem && (
        <p className="cdm-alerta sucesso" role="status">
          {mensagem}
        </p>
      )}

      {erro && (
        <p className="cdm-alerta erro" role="alert">
          {erro}
        </p>
      )}

      {secao === "inicio" && (
        <>
          <button
            className="cdm-voltar"
            type="button"
            onClick={onInicio}
          >
            ← Voltar ao painel
          </button>

          <section className="cdm-secao">
            <div className="cdm-titulo-secao">
              <h2>Por onde deseja começar?</h2>
              <p>Escolha o que deseja fazer em suas disciplinas.</p>
            </div>

            <article className="cdm-opcao">
              <div className="cdm-icone">＋</div>
              <h3>Cadastrar disciplinas</h3>
              <p>
                Adicione matérias e informe se deseja aprender ou ajudar outros
                estudantes.
              </p>
              <button
                className="cdm-botao principal"
                type="button"
                onClick={abrirCadastro}
              >
                Cadastrar disciplinas
              </button>
            </article>

            <article className="cdm-opcao">
              <div className="cdm-icone">▤</div>
              <h3>Quero aprender e posso ensinar</h3>
              <p>
                Consulte suas matérias cadastradas e procure estudantes que
                possam ajudar você.
              </p>
              <button
                className="cdm-botao principal"
                type="button"
                onClick={abrirGerenciamento}
              >
                Ver minhas disciplinas
              </button>
            </article>
          </section>
        </>
      )}

      {secao !== "inicio" && (
        <button
          className="cdm-voltar"
          type="button"
          onClick={voltarSecao}
        >
          ← Voltar
        </button>
      )}

      {secao === "cadastrar" && (
        <section className="cdm-secao">
          <div className="cdm-titulo-secao">
            <h2>Cadastrar disciplinas</h2>
            <p>Escolha a matéria e indique como deseja participar.</p>
          </div>

          <form className="cdm-formulario" onSubmit={cadastrarDisciplina}>
            <label>
              Disciplina
              <select
                value={disciplinaId}
                onChange={(event) => setDisciplinaId(event.target.value)}
                required
                disabled={carregandoCatalogo || salvando}
              >
                <option value="">
                  {carregandoCatalogo
                    ? "Carregando disciplinas..."
                    : "Selecione a disciplina"}
                </option>

                {catalogo.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nome}
                  </option>
                ))}
              </select>
            </label>

            <label>
              O que você deseja?
              <select
                value={tipo}
                onChange={(event) => setTipo(event.target.value)}
                required
                disabled={salvando}
              >
                <option value="">Selecione uma opção</option>
                <option value="PRECISA_AJUDA">Quero aprender</option>
                <option value="OFERECE_AJUDA">Posso ensinar</option>
              </select>
            </label>

            <label>
              Nível de conhecimento
              <select
                value={nivel}
                onChange={(event) => setNivel(event.target.value)}
                required
                disabled={salvando}
              >
                <option value="">Selecione o nível</option>
                <option value="BASICO">Básico</option>
                <option value="INTERMEDIARIO">Intermediário</option>
                <option value="AVANCADO">Avançado</option>
              </select>
            </label>

            <label>
              Descrição (opcional)
              <textarea
                value={descricao}
                onChange={(event) => setDescricao(event.target.value)}
                placeholder="Conte sobre sua experiência ou suas dúvidas."
                rows={4}
                disabled={salvando}
              />
            </label>

            <button
              className="cdm-botao principal"
              type="submit"
              disabled={salvando || carregandoCatalogo}
            >
              {salvando ? "Salvando..." : "Cadastrar disciplina"}
            </button>
          </form>
        </section>
      )}

      {secao === "gerenciar" && (
        <>
          <section className="cdm-secao">
            <div className="cdm-titulo-secao">
              <h2>Quero aprender</h2>
              <p>Matérias em que você precisa de ajuda.</p>
            </div>

            {erroDisciplinas && (
              <p className="cdm-alerta erro" role="alert">
                {erroDisciplinas}
              </p>
            )}

            {renderizarLista(
              precisoAprender,
              "Você ainda não cadastrou matérias em que precisa de ajuda.",
              true
            )}
          </section>

          <section className="cdm-secao">
            <div className="cdm-titulo-secao">
              <h2>Posso ensinar</h2>
              <p>Matérias em que você pode compartilhar conhecimento.</p>
            </div>

            {renderizarLista(
              possoEnsinar,
              "Você ainda não cadastrou matérias que pode ensinar."
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default CadastroDisciplinaMobile;
