import { useEffect, useRef } from "react";
import "../styles-mobile/chatMobile.css";

function ChatMobile({
  usuarioId,
  conexoes,
  conexaoAtiva,
  abaAtiva,
  setAbaAtiva,
  mensagens,
  texto,
  setTexto,
  pesquisa,
  setPesquisa,
  carregando,
  enviando,
  mensagemOcultando,
  conexaoOcultando,
  erro,
  aviso,
  conexoesDaAba,
  conexoesFiltradas,
  atendimentoEncerrado,
  outroParticipante,
  resumoUltimaMensagem,
  dataFormatada,
  descricaoStatus,
  buscarConexoes,
  trocarAba,
  selecionarConexao,
  enviarMensagem,
  ocultarMensagem,
  ocultarConversa,
  setConexaoAtiva,
  setMensagens,
  onInicio,
  onSair,
}) {
  const fimMensagensMobile = useRef(null);

  useEffect(() => {
    fimMensagensMobile.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [mensagens]);

  const conversaSelecionadaNaLista =
    conexaoAtiva &&
    conexoesFiltradas.some(
      (conexao) => Number(conexao.id) === Number(conexaoAtiva.id)
    );

  function voltarParaLista() {
    setConexaoAtiva(null);
    setMensagens([]);
    setTexto("");
  }

  return (
    <main className="chat-mobile">
      <header className="cm-cabecalho">
        <div className="cm-marca">
          <span className="cm-marca-icone">C</span>
          <div>
            <strong>ConectaEdu</strong>
            <small>Mensagens</small>
          </div>
        </div>

        <button
          type="button"
          className="cm-sair"
          onClick={onSair}
        >
          Sair
        </button>
      </header>

      {conversaSelecionadaNaLista ? (
        <section className="cm-conversa">
          <header className="cm-conversa-topo">
            <button
              type="button"
              className="cm-voltar-lista"
              onClick={voltarParaLista}
              aria-label="Voltar para a lista de conversas"
            >
              ←
            </button>

            <div className="cm-conversa-pessoa">
              <span className="cm-avatar">
                {(
                  outroParticipante(conexaoAtiva)?.nome || "E"
                )
                  .trim()
                  .charAt(0)
                  .toUpperCase()}
              </span>

              <div>
                <strong>
                  {outroParticipante(conexaoAtiva)?.nome ||
                    "Estudante"}
                </strong>
                <small>
                  {conexaoAtiva.pedido?.titulo || "Conversa"}
                </small>
              </div>
            </div>

            <span
              className={`cm-status ${
                atendimentoEncerrado ? "encerrado" : ""
              }`}
            >
              {conexaoAtiva.status === "CONCLUIDA"
                ? "Concluída"
                : conexaoAtiva.status === "CANCELADA"
                  ? "Cancelada"
                  : "Ativa"}
            </span>
          </header>

          {erro && (
            <p className="cm-alerta cm-erro" role="alert">
              {erro}
            </p>
          )}

          {aviso && (
            <p className="cm-alerta cm-sucesso" role="status">
              {aviso}
            </p>
          )}

          {atendimentoEncerrado && (
            <div className="cm-acoes-encerradas">
              <p>
                {descricaoStatus(conexaoAtiva.status)}. Esta conversa
                está disponível apenas para consulta.
              </p>

              <button
                type="button"
                onClick={ocultarConversa}
                disabled={conexaoOcultando}
              >
                {conexaoOcultando
                  ? "Ocultando..."
                  : "Ocultar conversa"}
              </button>
            </div>
          )}

          <div className="cm-mensagens" aria-live="polite">
            {mensagens.length === 0 ? (
              <div className="cm-sem-mensagens">
                <span>✉</span>
                <p>Nenhuma mensagem ainda.</p>
                {!atendimentoEncerrado && (
                  <small>Envie uma mensagem para iniciar a conversa.</small>
                )}
              </div>
            ) : (
              mensagens.map((mensagem) => {
                const minha =
                  Number(mensagem.remetente?.id) === usuarioId;

                return (
                  <article
                    key={mensagem.id}
                    className={`cm-balao ${
                      minha ? "cm-minha" : "cm-recebida"
                    }`}
                  >
                    <p>{mensagem.mensagem}</p>

                    <small>
                      {minha
                        ? "Você"
                        : mensagem.remetente?.nome || "Estudante"}
                      {" · "}
                      {dataFormatada(mensagem.dataEnvio)}
                      {minha && mensagem.lida ? " · Lida" : ""}
                    </small>

                    {atendimentoEncerrado && (
                      <button
                        type="button"
                        className="cm-ocultar-mensagem"
                        onClick={() => ocultarMensagem(mensagem.id)}
                        disabled={mensagemOcultando !== null}
                      >
                        {mensagemOcultando === mensagem.id
                          ? "Ocultando..."
                          : "Ocultar mensagem"}
                      </button>
                    )}
                  </article>
                );
              })
            )}

            <div ref={fimMensagensMobile} />
          </div>

          {!atendimentoEncerrado && (
            <form
              className="cm-formulario"
              onSubmit={enviarMensagem}
            >
              <textarea
                value={texto}
                onChange={(event) => setTexto(event.target.value)}
                placeholder="Escreva sua mensagem..."
                maxLength={2000}
                rows={2}
                required
                disabled={enviando}
                aria-label="Sua mensagem"
              />

              <div className="cm-formulario-rodape">
                <small>{texto.length}/2000</small>

                <button
                  type="submit"
                  disabled={enviando || !texto.trim()}
                >
                  {enviando ? "Enviando..." : "Enviar"}
                  <span aria-hidden="true">➤</span>
                </button>
              </div>
            </form>
          )}
        </section>
      ) : (
        <section className="cm-lista-tela">
          <div className="cm-titulo-pagina">
            <div>
              <span className="cm-subtitulo">CONECTAEDU</span>
              <h1>Suas conversas</h1>
              <p>
                Acompanhe seus atendimentos e solicitações de ajuda.
              </p>
            </div>

            <button
              type="button"
              className="cm-atualizar"
              onClick={buscarConexoes}
              disabled={carregando}
              aria-label="Atualizar conversas"
            >
              ↻
            </button>
          </div>

          <div className="cm-abas">
            <button
              type="button"
              className={abaAtiva === "atendimentos" ? "ativa" : ""}
              onClick={() => trocarAba("atendimentos")}
            >
              Atendimentos
              <span>
                {
                  conexoes.filter(
                    (conexao) =>
                      Number(conexao.usuarioAjudante?.id) === usuarioId
                  ).length
                }
              </span>
            </button>

            <button
              type="button"
              className={abaAtiva === "solicitacoes" ? "ativa" : ""}
              onClick={() => trocarAba("solicitacoes")}
            >
              Solicitações
              <span>
                {
                  conexoes.filter(
                    (conexao) =>
                      Number(conexao.pedido?.usuario?.id) === usuarioId
                  ).length
                }
              </span>
            </button>
          </div>

          {erro && (
            <p className="cm-alerta cm-erro" role="alert">
              {erro}
            </p>
          )}

          {aviso && (
            <p className="cm-alerta cm-sucesso" role="status">
              {aviso}
            </p>
          )}

          <div className="cm-pesquisa">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={pesquisa}
              onChange={(event) => setPesquisa(event.target.value)}
              placeholder="Buscar conversa..."
              aria-label="Pesquisar conversas"
              autoComplete="off"
            />

            {pesquisa && (
              <button
                type="button"
                onClick={() => setPesquisa("")}
                aria-label="Limpar pesquisa"
              >
                ×
              </button>
            )}
          </div>

          <div className="cm-contagem">
            {conexoesFiltradas.length}{" "}
            {conexoesFiltradas.length === 1
              ? "conversa encontrada"
              : "conversas encontradas"}
          </div>

          {carregando ? (
            <div className="cm-estado-vazio">
              <span className="cm-carregando" />
              <p>Carregando conversas...</p>
            </div>
          ) : conexoesDaAba.length === 0 ? (
            <div className="cm-estado-vazio">
              <span>✉</span>
              <strong>Nenhuma conversa por aqui</strong>
              <p>
                {abaAtiva === "atendimentos"
                  ? "Você ainda não aceitou nenhum pedido de ajuda."
                  : "Você ainda não possui solicitações de ajuda com conversas."}
              </p>
            </div>
          ) : conexoesFiltradas.length === 0 ? (
            <div className="cm-estado-vazio">
              <span>⌕</span>
              <strong>Nenhum resultado</strong>
              <p>Não encontramos conversas com esse termo.</p>
            </div>
          ) : (
            <div className="cm-lista">
              {conexoesFiltradas.map((conexao) => {
                const pessoa = outroParticipante(conexao);

                return (
                  <button
                    type="button"
                    key={conexao.id}
                    className="cm-item-conversa"
                    onClick={() => selecionarConexao(conexao)}
                  >
                    <span className="cm-avatar">
                      {(pessoa?.nome || "E")
                        .trim()
                        .charAt(0)
                        .toUpperCase()}
                    </span>

                    <span className="cm-item-conteudo">
                      <strong>{pessoa?.nome || "Estudante"}</strong>

                      <small className="cm-item-resumo">
                        {resumoUltimaMensagem(conexao)}
                      </small>

                      <small className="cm-item-pedido">
                        {conexao.pedido?.titulo || "Pedido de ajuda"}
                      </small>

                      {conexao.pedido?.disciplina?.nome && (
                        <small className="cm-item-disciplina">
                          {conexao.pedido.disciplina.nome}
                        </small>
                      )}
                    </span>

                    <span className="cm-item-lateral">
                      <small>
                        {conexao.status === "CONCLUIDA"
                          ? "Concluída"
                          : conexao.status === "CANCELADA"
                            ? "Cancelada"
                            : conexao._ultimaAtividade > 0
                              ? dataFormatada(
                                  conexao._ultimaMensagem?.dataEnvio
                                )
                              : ""}
                      </small>
                      <span aria-hidden="true">›</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      <footer className="cm-rodape">
        <button type="button" onClick={onInicio}>
          <span aria-hidden="true">⌂</span>
          Voltar ao painel
        </button>
      </footer>
    </main>
  );
}

export default ChatMobile;