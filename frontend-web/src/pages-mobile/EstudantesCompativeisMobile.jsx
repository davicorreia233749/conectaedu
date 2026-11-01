
import "../styles-mobile/estudantesMobile.css";

export default function EstudantesMobile({
  usuarioId,
  disciplinaInicial,
  onVoltar,
  onSair,

  disciplinas,
  nome,
  setNome,
  disciplinaId,
  setDisciplinaId,
  curso,
  setCurso,
  instituicao,
  setInstituicao,
  limparFiltros,

  estudantesFiltrados,
  carregando,
  erro,
  mensagem,
  carregarDados,

  solicitandoId,
  solicitarAjuda,
  verAvaliacoes,

  estudanteAvaliacoes,
  avaliacoes,
  carregandoAvaliacoes,
  erroAvaliacoes,
  fecharAvaliacoes,
  formatarDataAvaliacao,
  formatarMedia,
}) {
  return (
    <main className="estudantes-mobile">
      <header className="em-cabecalho">
        <span className="em-marca">CONECTA EDU</span>
        <h1>Encontrar estudantes</h1>
        <p>
          Encontre colegas que oferecem ajuda nas disciplinas de que você
          precisa.
        </p>

        <div className="em-acoes-cabecalho">
          <button type="button" onClick={onVoltar}>
            ← {disciplinaInicial ? "Voltar às disciplinas" : "Voltar ao painel"}
          </button>

          {onSair && (
            <button type="button" className="em-sair" onClick={onSair}>
              Sair
            </button>
          )}
        </div>
      </header>

      {disciplinaInicial && (
        <div className="em-filtro-ativo">
          📚 Buscando estudantes de <strong>{disciplinaInicial.nome}</strong>
        </div>
      )}

      <section className="em-painel-filtros">
        <div className="em-titulo-secao">
          <h2>Filtrar estudantes</h2>
          <p>Use os campos para encontrar alguém compatível.</p>
        </div>

        <div className="em-campos-filtros">
          <label>
            Nome do estudante
            <input
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              placeholder="Buscar por nome"
            />
          </label>

          <label>
            Disciplina
            <select
              value={disciplinaId}
              onChange={(event) => setDisciplinaId(event.target.value)}
            >
              <option value="">Todas as disciplinas</option>
              {disciplinas.map((disciplina) => (
                <option key={disciplina.id} value={disciplina.id}>
                  {disciplina.nome}
                </option>
              ))}
            </select>
          </label>

          <label>
            Curso
            <input
              value={curso}
              onChange={(event) => setCurso(event.target.value)}
              placeholder="Buscar por curso"
            />
          </label>

          <label>
            Instituição
            <input
              value={instituicao}
              onChange={(event) => setInstituicao(event.target.value)}
              placeholder="Buscar por instituição"
            />
          </label>
        </div>

        <div className="em-acoes-filtros">
          <button
            type="button"
            className="em-botao-secundario"
            onClick={limparFiltros}
          >
            Limpar filtros
          </button>

          <button
            type="button"
            className="em-botao-principal"
            onClick={carregarDados}
            disabled={carregando}
          >
            {carregando ? "Carregando..." : "Atualizar resultados"}
          </button>
        </div>
      </section>

      {erro && (
        <div className="em-aviso em-erro" role="alert">
          {erro}
        </div>
      )}

      {mensagem && (
        <div className="em-aviso em-sucesso" role="status">
          {mensagem}
        </div>
      )}

      <section className="em-resultados">
        <div className="em-cabecalho-resultados">
          <div className="em-titulo-secao">
            <h2>Estudantes compatíveis</h2>
            <p>Conheça os colegas que podem ajudar você.</p>
          </div>

          {!carregando && (
            <span className="em-contador">
              {estudantesFiltrados.length} resultado(s)
            </span>
          )}
        </div>

        {carregando ? (
          <div className="em-estado">
            <span className="em-carregamento" />
            <p>Carregando estudantes...</p>
          </div>
        ) : estudantesFiltrados.length === 0 ? (
          <div className="em-vazio">
            <span className="em-icone-vazio">⌕</span>
            <h3>Nenhum estudante encontrado</h3>
            <p>
              Tente alterar os filtros ou volte mais tarde para conferir novas
              ofertas de ajuda.
            </p>
            <button
              type="button"
              className="em-botao-secundario"
              onClick={limparFiltros}
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="em-lista-estudantes">
            {estudantesFiltrados.map((estudante, indice) => {
              const idEstudante = Number(
                estudante.usuarioId ??
                estudante.usuario?.id ??
                estudante.idUsuario
              );

              const totalAvaliacoes = Number(
                estudante.totalAvaliacoes ?? 0
              );

              const mediaAvaliacoes = Number(
                estudante.mediaAvaliacoes ?? 0
              );

              const nomeEstudante =
                estudante.nome ??
                estudante.usuarioNome ??
                estudante.usuario?.nome ??
                "Estudante";

              return (
                <article
                  className="em-cartao-estudante"
                  key={`${idEstudante}-${estudante.disciplinaId ?? estudante.disciplina?.id ?? estudante.idDisciplina}-${indice}`}
                >
                  <div className="em-identidade">
                    <div className="em-avatar" aria-hidden="true">
                      {String(nomeEstudante).trim().charAt(0).toUpperCase()}
                    </div>

                    <div className="em-identidade-texto">
                      <h3>{nomeEstudante}</h3>
                      <span>
                        {estudante.disciplinaNome ??
                          estudante.disciplina?.nome ??
                          "Disciplina não informada"}
                      </span>
                    </div>
                  </div>

                  <div className="em-reputacao">
                    {totalAvaliacoes > 0 ? (
                      <>
                        <strong>
                          ★ {Number.isFinite(mediaAvaliacoes)
                            ? mediaAvaliacoes.toFixed(1).replace(".", ",")
                            : "0,0"}{" "}
                          / 5
                        </strong>
                        <span>
                          {totalAvaliacoes}{" "}
                          {totalAvaliacoes === 1
                            ? "avaliação recebida"
                            : "avaliações recebidas"}
                        </span>
                      </>
                    ) : (
                      <span>Ainda não possui avaliações</span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="em-botao-avaliacoes"
                    onClick={() => verAvaliacoes(estudante)}
                    disabled={!idEstudante}
                  >
                    Ver avaliações
                  </button>

                  <div className="em-detalhes">
                    <div>
                      <span>Nível</span>
                      <strong>{estudante.nivel || "Não informado"}</strong>
                    </div>
                    <div>
                      <span>Curso</span>
                      <strong>{estudante.curso || "Não informado"}</strong>
                    </div>
                    <div>
                      <span>Instituição</span>
                      <strong>
                        {estudante.instituicao || "Não informada"}
                      </strong>
                    </div>
                  </div>

                  {estudante.descricaoExperiencia && (
                    <p className="em-experiencia">
                      {estudante.descricaoExperiencia}
                    </p>
                  )}

                  <button
                    type="button"
                    className="em-botao-solicitar"
                    disabled={
                      solicitandoId !== null ||
                      !idEstudante ||
                      idEstudante === usuarioId
                    }
                    onClick={() => solicitarAjuda(estudante)}
                  >
                    {solicitandoId === idEstudante
                      ? "Enviando solicitação..."
                      : "Solicitar ajuda"}
                    {solicitandoId !== idEstudante && <span>→</span>}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {estudanteAvaliacoes && (
        <div
          className="em-fundo-modal"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              fecharAvaliacoes();
            }
          }}
        >
          <section
            className="em-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="em-titulo-modal"
          >
            <header className="em-modal-cabecalho">
              <div>
                <span className="em-marca">CONECTA EDU</span>
                <h2 id="em-titulo-modal">
                  Avaliações de {estudanteAvaliacoes.nome || "estudante"}
                </h2>
                <p>Confira as notas e os comentários recebidos.</p>
              </div>

              <button
                type="button"
                className="em-fechar-modal"
                onClick={fecharAvaliacoes}
                aria-label="Fechar avaliações"
              >
                ×
              </button>
            </header>

            <div className="em-modal-conteudo">
              {carregandoAvaliacoes ? (
                <div className="em-estado">
                  <span className="em-carregamento" />
                  <p>Carregando avaliações...</p>
                </div>
              ) : erroAvaliacoes ? (
                <div className="em-aviso em-erro" role="alert">
                  {erroAvaliacoes}
                </div>
              ) : avaliacoes.length === 0 ? (
                <div className="em-vazio">
                  <h3>Nenhuma avaliação recebida</h3>
                  <p>
                    Este estudante ainda não possui avaliações para exibir.
                  </p>
                </div>
              ) : (
                <div className="em-lista-avaliacoes">
                  {avaliacoes.map((avaliacao) => (
                    <article
                      className="em-item-avaliacao"
                      key={avaliacao.id}
                    >
                      <div className="em-topo-avaliacao">
                        <strong>{avaliacao.nota} / 5 ★</strong>
                        <time>
                          {formatarDataAvaliacao(avaliacao.dataAvaliacao)}
                        </time>
                      </div>
                      <p>
                        {avaliacao.comentario?.trim() ||
                          "Esta avaliação não possui comentário."}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <footer className="em-modal-rodape">
              <button
                type="button"
                className="em-botao-principal"
                onClick={fecharAvaliacoes}
              >
                Fechar
              </button>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}
