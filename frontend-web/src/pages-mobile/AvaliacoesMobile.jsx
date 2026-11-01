
import "../styles-mobile/avaliacoesMobile.css";

export default function AvaliacoesMobile({
  avaliacoes,
  atendimentosParaAvaliar,
  carregando,
  enviando,
  erro,
  sucesso,
  conexaoSelecionada,
  nota,
  comentario,
  setConexaoSelecionada,
  setNota,
  setComentario,
  carregarDados,
  enviarAvaliacao,
  dataLegivel,
  onInicio,
  onSair,
}) {
  return (
    <main className="avaliacoes-mobile">
      <header className="avm-header">
        <div>
          <span className="avm-etiqueta">CONECTA EDU</span>
          <h1>Avaliações</h1>
          <p>Acompanhe suas experiências de aprendizagem.</p>
        </div>

        <button
          className="avm-atualizar"
          type="button"
          onClick={carregarDados}
          disabled={carregando}
          aria-label="Atualizar avaliações"
        >
          ↻
        </button>
      </header>

      <nav className="avm-navegacao">
        {onInicio && (
          <button type="button" onClick={onInicio}>
            ← Início
          </button>
        )}

        {onSair && (
          <button type="button" onClick={onSair}>
            Sair
          </button>
        )}
      </nav>

      {erro && (
        <div className="avm-mensagem avm-erro" role="alert">
          {erro}
        </div>
      )}

      {sucesso && (
        <div className="avm-mensagem avm-sucesso" role="status">
          {sucesso}
        </div>
      )}

      <section className="avm-resumo">
        <article className="avm-resumo-card">
          <span className="avm-resumo-icone">★</span>
          <div>
            <strong>{avaliacoes.length}</strong>
            <span>Recebidas</span>
          </div>
        </article>

        <article className="avm-resumo-card">
          <span className="avm-resumo-icone">✎</span>
          <div>
            <strong>{atendimentosParaAvaliar.length}</strong>
            <span>Pendentes</span>
          </div>
        </article>
      </section>

      <section className="avm-secao">
        <div className="avm-titulo-secao">
          <div>
            <h2>Avaliações recebidas</h2>
            <p>O que os estudantes dizem sobre sua ajuda.</p>
          </div>
        </div>

        {carregando ? (
          <div className="avm-estado">
            Carregando avaliações...
          </div>
        ) : avaliacoes.length === 0 ? (
          <div className="avm-estado">
            <span className="avm-estado-icone">☆</span>
            <strong>Nenhuma avaliação ainda</strong>
            <p>Quando alguém avaliar sua ajuda, ela aparecerá aqui.</p>
          </div>
        ) : (
          <div className="avm-lista">
            {avaliacoes.map((avaliacao) => {
              const notaSegura = Math.min(
                5,
                Math.max(0, Number(avaliacao.nota) || 0)
              );

              return (
                <article className="avm-card" key={avaliacao.id}>
                  <div className="avm-card-topo">
                    <div className="avm-avatar">
                      {(avaliacao.avaliador?.nome || "E")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div className="avm-avaliador">
                      <strong>
                        {avaliacao.avaliador?.nome || "Estudante"}
                      </strong>
                      <small>
                        {dataLegivel(avaliacao.dataAvaliacao)}
                      </small>
                    </div>
                  </div>

                  <div
                    className="avm-estrelas"
                    aria-label={`Nota ${notaSegura} de 5`}
                  >
                    {"★".repeat(notaSegura)}
                    {"☆".repeat(5 - notaSegura)}
                  </div>

                  <p className="avm-comentario">
                    {avaliacao.comentario ||
                      "Nenhum comentário informado."}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="avm-secao">
        <div className="avm-titulo-secao">
          <div>
            <h2>Avaliar atendimentos</h2>
            <p>Compartilhe sua experiência com quem ajudou você.</p>
          </div>
        </div>

        {carregando ? (
          <div className="avm-estado">
            Verificando atendimentos...
          </div>
        ) : atendimentosParaAvaliar.length === 0 ? (
          <div className="avm-estado">
            <span className="avm-estado-icone">✓</span>
            <strong>Tudo em dia!</strong>
            <p>Você não possui atendimentos pendentes de avaliação.</p>
          </div>
        ) : (
          <div className="avm-lista">
            {atendimentosParaAvaliar.map((conexao) => (
              <article className="avm-pendente" key={conexao.id}>
                <span className="avm-identificador">
                  ATENDIMENTO CONCLUÍDO
                </span>

                <div className="avm-pendente-info">
                  <div className="avm-avatar">
                    {(conexao.usuarioAjudante?.nome || "E")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div>
                    <strong>
                      {conexao.usuarioAjudante?.nome || "Estudante"}
                    </strong>
                    <p>Como foi sua experiência?</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setConexaoSelecionada(conexao)}
                >
                  Avaliar atendimento
                  <span>→</span>
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {conexaoSelecionada && (
        <div
          className="avm-modal"
          role="presentation"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !enviando
            ) {
              setConexaoSelecionada(null);
            }
          }}
        >
          <form
            className="avm-formulario"
            onSubmit={enviarAvaliacao}
          >
            <div className="avm-modal-topo">
              <div>
                <span className="avm-etiqueta">CONECTA EDU</span>
                <h2>Avaliar atendimento</h2>
              </div>

              <button
                type="button"
                className="avm-fechar"
                onClick={() => setConexaoSelecionada(null)}
                disabled={enviando}
                aria-label="Fechar formulário"
              >
                ×
              </button>
            </div>

            <div className="avm-estudante-selecionado">
              <span>Você está avaliando</span>
              <strong>
                {conexaoSelecionada.usuarioAjudante?.nome || "Estudante"}
              </strong>
            </div>

            <label htmlFor="avm-nota">Sua nota</label>

            <select
              id="avm-nota"
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              required
            >
              <option value="5">5 - Excelente</option>
              <option value="4">4 - Muito bom</option>
              <option value="3">3 - Bom</option>
              <option value="2">2 - Regular</option>
              <option value="1">1 - Ruim</option>
            </select>

            <label htmlFor="avm-comentario">
              Comentário
            </label>

            <textarea
              id="avm-comentario"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Conte como foi sua experiência..."
              rows={4}
              maxLength={1000}
            />

            <div className="avm-formulario-acoes">
              <button type="submit" disabled={enviando}>
                {enviando ? "Enviando..." : "Enviar avaliação"}
              </button>

              <button
                type="button"
                className="avm-cancelar"
                onClick={() => setConexaoSelecionada(null)}
                disabled={enviando}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
