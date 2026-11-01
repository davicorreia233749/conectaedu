import "../styles-mobile/pedidosMobile.css";

const STATUS_LABEL = {
  ABERTO: "Aguardando resposta",
  EM_ATENDIMENTO: "Em atendimento",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
  RECUSADO: "Recusado",
};

function dataLegivel(data) {
  if (!data) return "Data não informada";

  const valor = new Date(data);

  return Number.isNaN(valor.getTime())
    ? "Data não informada"
    : valor.toLocaleDateString("pt-BR");
}

function nomeDisciplina(disciplina) {
  if (!disciplina) return "Disciplina não informada";
  if (typeof disciplina === "string") return disciplina;

  return disciplina.nome || "Disciplina não informada";
}

export default function PedidosAjudaMobile({
  usuario,
  onInicio,
  onSair,
  onAbrirChat,
  onAbrirAvaliacoes,

  aba,
  setAba,
  filtro,
  setFiltro,

  carregando,
  operacaoId,
  erro,
  sucesso,

  listaAtual,
  totais,

  mudarAba,
  carregarDados,
  cancelarPedido,
  responderPedido,
  concluirAtendimento,
}) {
  function abrirConversa(conexaoId) {
    if (!conexaoId) return;
    onAbrirChat?.(conexaoId);
  }

  return (
    <main className="pedidos-mobile">
      <header className="pam-cabecalho">
        <div className="pam-marca">
          <span className="pam-marca-icone">C</span>
          <div>
            <strong>ConectaEdu</strong>
            <small>Meus pedidos</small>
          </div>
        </div>

        <div className="pam-cabecalho-acoes">
          {onSair && (
            <button type="button" onClick={onSair}>
              Sair
            </button>
          )}
        </div>
      </header>

      <section className="pam-conteudo">
        <div className="pam-titulo">
          <div>
            <span className="pam-etiqueta">CONECTA EDU</span>
            <h1>Meus pedidos</h1>
            <p>
              Acompanhe suas solicitações enviadas e recebidas.
            </p>
          </div>

          <button
            type="button"
            className="pam-atualizar"
            onClick={carregarDados}
            disabled={carregando}
            aria-label="Atualizar pedidos"
          >
            ↻
          </button>
        </div>

        {erro && (
          <div className="pam-mensagem pam-erro" role="alert">
            {erro}
          </div>
        )}

        {sucesso && (
          <div className="pam-mensagem pam-sucesso" role="status">
            {sucesso}
          </div>
        )}

        <section className="pam-resumo" aria-label="Resumo dos pedidos">
          <article className="pam-resumo-card">
            <span>{totais.enviados}</span>
            <small>Enviados</small>
          </article>

          <article className="pam-resumo-card">
            <span>{totais.recebidos}</span>
            <small>Recebidos</small>
          </article>

          <article className="pam-resumo-card">
            <span>{totais.aguardando}</span>
            <small>Aguardando</small>
          </article>

          <article className="pam-resumo-card">
            <span>{totais.andamento}</span>
            <small>Em atendimento</small>
          </article>
        </section>

        <section className="pam-lista-secao">
          <div className="pam-abas">
            <button
              type="button"
              className={aba === "ENVIADOS" ? "ativa" : ""}
              onClick={() => mudarAba("ENVIADOS")}
            >
              Enviados
              <span>{totais.enviados}</span>
            </button>

            <button
              type="button"
              className={aba === "RECEBIDOS" ? "ativa" : ""}
              onClick={() => mudarAba("RECEBIDOS")}
            >
              Recebidos
              <span>{totais.recebidos}</span>
            </button>
          </div>

          <div className="pam-lista-topo">
            <div>
              <h2>
                {aba === "ENVIADOS"
                  ? "Solicitações realizadas"
                  : "Solicitações recebidas"}
              </h2>

              <p>
                {aba === "ENVIADOS"
                  ? "Pedidos que você enviou a outros estudantes."
                  : "Pedidos de estudantes que solicitaram sua ajuda."}
              </p>
            </div>

            <label className="pam-filtro">
              <span>Status</span>
              <select
                value={filtro}
                onChange={(event) => setFiltro(event.target.value)}
              >
                <option value="TODOS">Todos</option>
                <option value="ABERTO">Aguardando resposta</option>
                <option value="EM_ATENDIMENTO">Em atendimento</option>
                <option value="CONCLUIDO">Concluídos</option>
                <option value="CANCELADO">Cancelados</option>
                <option value="RECUSADO">Recusados</option>
              </select>
            </label>
          </div>

          {carregando ? (
            <div className="pam-vazio">
              <span className="pam-carregando" />
              <p>Carregando pedidos...</p>
            </div>
          ) : listaAtual.length === 0 ? (
            <div className="pam-vazio">
              <span>▤</span>
              <h3>
                {filtro === "TODOS"
                  ? aba === "ENVIADOS"
                    ? "Você ainda não fez pedidos"
                    : "Você ainda não recebeu pedidos"
                  : "Nenhum pedido encontrado"}
              </h3>
              <p>
                {aba === "ENVIADOS"
                  ? "Quando solicitar ajuda em Encontrar estudantes, seus pedidos aparecerão aqui."
                  : "Quando outro estudante solicitar sua ajuda, o pedido aparecerá aqui."}
              </p>
            </div>
          ) : (
            <div className="pam-grade">
              {listaAtual.map((pedido) => {
                const status = pedido.statusExibido;
                const conexao = pedido.conexao;
                const recebido = aba === "RECEBIDOS";

                const ocupado =
                  operacaoId === `pedido-${pedido.id}` ||
                  operacaoId === `conexao-${conexao?.id}`;

                const podeResponder =
                  recebido &&
                  conexao?.status === "PENDENTE" &&
                  status === "ABERTO";

                const podeConcluir =
                  recebido && status === "EM_ATENDIMENTO";

                const podeCancelar = recebido
                  ? status === "EM_ATENDIMENTO"
                  : ["ABERTO", "EM_ATENDIMENTO"].includes(status);

                const podeAbrirChat = [
                  "EM_ATENDIMENTO",
                  "CONCLUIDO",
                ].includes(status);

                const podeAvaliar =
                  !recebido &&
                  status === "CONCLUIDO" &&
                  !pedido.jaAvaliou;

                return (
                  <article
                    className="pam-pedido-card"
                    key={`${recebido ? "recebido" : "enviado"}-${pedido.id}`}
                  >
                    <div className="pam-card-topo">
                      <div className="pam-card-identificacao">
                        <span className="pam-identificador">
                          PEDIDO #{pedido.id}
                        </span>
                        <h3>
                          {pedido.titulo || "Solicitação de ajuda"}
                        </h3>
                        <small className="pam-disciplina">
                          {nomeDisciplina(pedido.disciplina)}
                        </small>
                      </div>

                      <span
                        className={`pam-status pam-status-${status.toLowerCase()}`}
                      >
                        {STATUS_LABEL[status] || status}
                      </span>
                    </div>

                    <p className="pam-descricao">
                      {pedido.descricao || "Sem descrição."}
                    </p>

                    <div className="pam-informacoes">
                      {recebido ? (
                        <>
                          <div>
                            <strong>Solicitado por</strong>
                            <span>
                              {pedido.solicitante?.nome || "Estudante"}
                            </span>
                          </div>

                          <div>
                            <strong>Recebido em</strong>
                            <span>
                              {dataLegivel(conexao?.dataConexao)}
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <strong>Enviado em</strong>
                            <span>{dataLegivel(pedido.dataPedido)}</span>
                          </div>

                          {pedido.responsavel?.nome && (
                            <div>
                              <strong>Estudante</strong>
                              <span>{pedido.responsavel.nome}</span>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    <div className="pam-acoes">
                      {podeResponder && (
                        <>
                          <button
                            type="button"
                            className="pam-botao-principal"
                            disabled={ocupado}
                            onClick={() =>
                              responderPedido(conexao.id, "ACEITA")
                            }
                          >
                            {ocupado ? "Aguarde..." : "Aceitar pedido"}
                          </button>

                          <button
                            type="button"
                            className="pam-botao-secundario"
                            disabled={ocupado}
                            onClick={() =>
                              responderPedido(conexao.id, "RECUSADA")
                            }
                          >
                            Recusar
                          </button>
                        </>
                      )}

                      {podeAbrirChat && (
                        <button
                          type="button"
                          className="pam-botao-principal"
                          onClick={() => abrirConversa(conexao?.id)}
                        >
                          Abrir conversa
                        </button>
                      )}

                      {podeConcluir && (
                        <button
                          type="button"
                          className="pam-botao-principal"
                          disabled={ocupado}
                          onClick={() => concluirAtendimento(pedido.id)}
                        >
                          {ocupado
                            ? "Aguarde..."
                            : "Concluir atendimento"}
                        </button>
                      )}

                      {podeCancelar && (
                        <button
                          type="button"
                          className="pam-botao-secundario"
                          disabled={ocupado}
                          onClick={() => cancelarPedido(pedido.id)}
                        >
                          {ocupado
                            ? "Aguarde..."
                            : recebido
                              ? "Cancelar atendimento"
                              : "Cancelar pedido"}
                        </button>
                      )}

                      {podeAvaliar &&
                        typeof onAbrirAvaliacoes === "function" && (
                          <button
                            type="button"
                            className="pam-botao-principal"
                            onClick={onAbrirAvaliacoes}
                          >
                            Avaliar atendimento
                          </button>
                        )}

                      {status === "CONCLUIDO" && pedido.jaAvaliou && (
                        <span className="pam-avaliado">
                          ✓ Avaliação enviada
                        </span>
                      )}

                      {recebido && status === "RECUSADO" && (
                        <span className="pam-avaliado">
                          Pedido recusado
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </section>

      {onInicio && (
        <footer className="pam-rodape">
          <button type="button" onClick={onInicio}>
            <span aria-hidden="true">⌂</span>
            Voltar ao painel
          </button>
        </footer>
      )}
    </main>
  );
}