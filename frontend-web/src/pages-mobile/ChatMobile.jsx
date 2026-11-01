import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import "../styles-mobile/chatMobile.css";
import { apiUrl } from "../services/api.js";

function ChatMobile({
  usuario,
  conexaoInicialId = null,
  onInicio,
  onSair,
}) {
  const [conexoes, setConexoes] = useState([]);
  const [conexaoAtiva, setConexaoAtiva] = useState(null);
  const [abaAtiva, setAbaAtiva] = useState("atendimentos");
  const [mensagens, setMensagens] = useState([]);
  const [texto, setTexto] = useState("");
  const [pesquisa, setPesquisa] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);

  const [mensagemOcultando, setMensagemOcultando] = useState(null);
  const [conexaoOcultando, setConexaoOcultando] = useState(false);

  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const fimMensagensMobile = useRef(null);
  const conexaoInicialTratada = useRef(false);

  const usuarioId = Number(usuario?.id);

  const atendimentoEncerrado = [
    "CONCLUIDA",
    "CANCELADA",
  ].includes(String(conexaoAtiva?.status || "").toUpperCase());

  // Busca as mensagens de uma conexão.
  const obterMensagensConexao = useCallback(
    async (conexaoId) => {
      const resposta = await fetch(
        apiUrl(
          `/api/mensagens/conexao/${conexaoId}/usuario/${usuarioId}`
        )
      );

      if (!resposta.ok) {
        throw new Error("Não foi possível carregar as mensagens.");
      }

      const dados = await resposta.json();

      if (!Array.isArray(dados)) {
        throw new Error("Formato de mensagens inesperado.");
      }

      return dados;
    },
    [usuarioId]
  );

  // Organiza as conversas pela data da última mensagem.
  const ordenarConexoesPorAtividade = useCallback(
    async (listaConexoes) => {
      const enriquecidas = await Promise.all(
        listaConexoes.map(async (conexao) => {
          try {
            const listaMensagens = await obterMensagensConexao(
              conexao.id
            );

            const mensagensOrdenadas = [...listaMensagens].sort(
              (a, b) =>
                new Date(b.dataEnvio || 0).getTime() -
                new Date(a.dataEnvio || 0).getTime()
            );

            const ultimaMensagem = mensagensOrdenadas[0] || null;

            return {
              ...conexao,
              _ultimaMensagem: ultimaMensagem,
              _ultimaAtividade: ultimaMensagem?.dataEnvio
                ? new Date(ultimaMensagem.dataEnvio).getTime()
                : 0,
            };
          } catch {
            return {
              ...conexao,
              _ultimaMensagem: null,
              _ultimaAtividade: 0,
            };
          }
        })
      );

      return enriquecidas.sort(
        (a, b) => b._ultimaAtividade - a._ultimaAtividade
      );
    },
    [obterMensagensConexao]
  );

  const conexaoEhValida = useCallback((conexao) => {
    const status = String(conexao.status || "").toUpperCase();

    return [
      "ACEITA",
      "CONCLUIDA",
      "CANCELADA",
    ].includes(status);
  }, []);

  // Carrega as conversas do usuário.
  const buscarConexoes = useCallback(async () => {
    setCarregando(true);
    setErro("");

    try {
      const resposta = await fetch(
        apiUrl(`/api/conexoes/participante/${usuarioId}`)
      );

      if (!resposta.ok) {
        throw new Error("Não foi possível carregar suas conversas.");
      }

      const dados = await resposta.json();

      if (!Array.isArray(dados)) {
        throw new Error("Formato de conexões inesperado.");
      }

      const conversasDisponiveis = dados.filter(conexaoEhValida);

      const ordenadas = await ordenarConexoesPorAtividade(
        conversasDisponiveis
      );

      setConexoes(ordenadas);

      // Abre automaticamente uma conexão recebida pelo painel.
      if (
        conexaoInicialId != null &&
        !conexaoInicialTratada.current
      ) {
        const solicitada = ordenadas.find(
          (conexao) =>
            Number(conexao.id) === Number(conexaoInicialId)
        );

        if (!solicitada) {
          setConexaoAtiva(null);
          setMensagens([]);

          setErro(
            "A conversa solicitada não foi encontrada entre suas conexões."
          );

          conexaoInicialTratada.current = true;
          return;
        }

        const souAjudante =
          Number(solicitada.usuarioAjudante?.id) === usuarioId;

        setAbaAtiva(
          souAjudante ? "atendimentos" : "solicitacoes"
        );

        setConexaoAtiva(solicitada);
        conexaoInicialTratada.current = true;
      } else {
        setConexaoAtiva((atual) => {
          if (atual) {
            const correspondente = ordenadas.find(
              (conexao) =>
                Number(conexao.id) === Number(atual.id)
            );

            if (correspondente) return correspondente;
          }

          return null;
        });
      }
    } catch (e) {
      setErro(e.message || "Erro ao carregar as conversas.");
    } finally {
      setCarregando(false);
    }
  }, [
    usuarioId,
    conexaoInicialId,
    conexaoEhValida,
    ordenarConexoesPorAtividade,
  ]);

  // Atualiza a ordem das conversas periodicamente.
  const atualizarOrdemConversas = useCallback(async () => {
    try {
      const resposta = await fetch(
        apiUrl(`/api/conexoes/participante/${usuarioId}`)
      );

      if (!resposta.ok) return;

      const dados = await resposta.json();

      if (!Array.isArray(dados)) return;

      const conversasDisponiveis = dados.filter(conexaoEhValida);

      const ordenadas = await ordenarConexoesPorAtividade(
        conversasDisponiveis
      );

      setConexoes(ordenadas);

      setConexaoAtiva((atual) => {
        if (!atual) return null;

        return (
          ordenadas.find(
            (conexao) =>
              Number(conexao.id) === Number(atual.id)
          ) || null
        );
      });
    } catch {
      // Uma falha temporária não interrompe a conversa.
    }
  }, [
    usuarioId,
    conexaoEhValida,
    ordenarConexoesPorAtividade,
  ]);

  // Carrega as mensagens e marca as recebidas como lidas.
  const carregarMensagens = useCallback(
    async (silencioso = false) => {
      if (!conexaoAtiva?.id) {
        setMensagens([]);
        return;
      }

      try {
        const dados = await obterMensagensConexao(
          conexaoAtiva.id
        );

        setMensagens(dados);

        if (conexaoAtiva.status === "ACEITA") {
          const recebidasNaoLidas = dados.filter(
            (mensagem) =>
              !mensagem.lida &&
              Number(mensagem.remetente?.id) !== usuarioId
          );

          for (const mensagem of recebidasNaoLidas) {
            await fetch(
              apiUrl(`/api/mensagens/${mensagem.id}/lida`),
              {
                method: "PATCH",
              }
            );
          }

          if (recebidasNaoLidas.length > 0) {
            const atualizada = await obterMensagensConexao(
              conexaoAtiva.id
            );

            setMensagens(atualizada);
          }
        }

        if (!silencioso) {
          setErro("");
        }
      } catch (e) {
        if (!silencioso) {
          setErro(
            e.message || "Erro ao carregar as mensagens."
          );
        }
      }
    },
    [
      conexaoAtiva?.id,
      conexaoAtiva?.status,
      usuarioId,
      obterMensagensConexao,
    ]
  );

  // Carregamento inicial das conversas.
  useEffect(() => {
    buscarConexoes();
  }, [buscarConexoes]);

  // Atualização automática das mensagens a cada 4 segundos.
  useEffect(() => {
    setMensagens([]);

    if (!conexaoAtiva?.id) return;

    carregarMensagens();

    const intervaloMensagens = window.setInterval(
      () => carregarMensagens(true),
      4000
    );

    return () => window.clearInterval(intervaloMensagens);
  }, [conexaoAtiva?.id, carregarMensagens]);

  // Atualização automática da ordem das conversas a cada 8 segundos.
  useEffect(() => {
    const intervaloOrdenacao = window.setInterval(
      atualizarOrdemConversas,
      8000
    );

    return () => window.clearInterval(intervaloOrdenacao);
  }, [atualizarOrdemConversas]);

  // Mantém a tela posicionada na última mensagem.
  useEffect(() => {
    fimMensagensMobile.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [mensagens]);

  function outroParticipante(conexao) {
    if (!conexao) return null;

    const autor = conexao.pedido?.usuario;
    const ajudante = conexao.usuarioAjudante;

    return Number(autor?.id) === usuarioId
      ? ajudante
      : autor;
  }

  // Separa atendimentos e solicitações.
  const conexoesDaAba = useMemo(() => {
    return conexoes.filter((conexao) => {
      const souAjudante =
        Number(conexao.usuarioAjudante?.id) === usuarioId;

      const souSolicitante =
        Number(conexao.pedido?.usuario?.id) === usuarioId;

      if (abaAtiva === "atendimentos") {
        return souAjudante;
      }

      return souSolicitante;
    });
  }, [conexoes, abaAtiva, usuarioId]);

  // Pesquisa por nome, pedido, disciplina ou última mensagem.
  const conexoesFiltradas = useMemo(() => {
    const termo = pesquisa.trim().toLocaleLowerCase("pt-BR");

    if (!termo) return conexoesDaAba;

    return conexoesDaAba.filter((conexao) => {
      const pessoa = outroParticipante(conexao);

      const nome = pessoa?.nome || "";
      const titulo = conexao.pedido?.titulo || "";
      const disciplina = conexao.pedido?.disciplina?.nome || "";
      const ultimaMensagem =
        conexao._ultimaMensagem?.mensagem || "";

      return [
        nome,
        titulo,
        disciplina,
        ultimaMensagem,
      ].some((valor) =>
        String(valor).toLocaleLowerCase("pt-BR").includes(termo)
      );
    });
  }, [conexoesDaAba, pesquisa, usuarioId]);

  function trocarAba(novaAba) {
    setAbaAtiva(novaAba);
    setConexaoAtiva(null);
    setMensagens([]);
    setPesquisa("");
    setTexto("");
    setErro("");
    setAviso("");
  }

  function selecionarConexao(conexao) {
    setConexaoAtiva(conexao);
    setTexto("");
    setAviso("");
    setErro("");
  }

  // Envia uma mensagem.
  async function enviarMensagem(event) {
    event.preventDefault();

    const conteudo = texto.trim();

    if (
      !conteudo ||
      !conexaoAtiva ||
      conexaoAtiva.status !== "ACEITA" ||
      enviando
    ) {
      return;
    }

    setEnviando(true);
    setErro("");
    setAviso("");

    try {
      const resposta = await fetch(apiUrl("/api/mensagens"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conexao: { id: conexaoAtiva.id },
          remetente: { id: usuarioId },
          mensagem: conteudo,
        }),
      });

      if (!resposta.ok) {
        const detalhe = await resposta.text();

        throw new Error(
          detalhe || `Falha ao enviar (${resposta.status}).`
        );
      }

      setTexto("");

      await carregarMensagens();
      await atualizarOrdemConversas();

      setAviso("Mensagem enviada.");
    } catch (e) {
      setErro(
        e.message || "Não foi possível enviar a mensagem."
      );
    } finally {
      setEnviando(false);
    }
  }

  // Oculta uma mensagem somente para o usuário atual.
  async function ocultarMensagem(mensagemId) {
    if (
      !atendimentoEncerrado ||
      !conexaoAtiva ||
      mensagemOcultando !== null
    ) {
      return;
    }

    const confirmar = window.confirm(
      "Deseja ocultar esta mensagem? Ela continuará visível para o outro participante."
    );

    if (!confirmar) return;

    setMensagemOcultando(mensagemId);
    setErro("");
    setAviso("");

    try {
      const resposta = await fetch(
        apiUrl(
          `/api/mensagens/${mensagemId}/usuario/${usuarioId}`
        ),
        {
          method: "DELETE",
        }
      );

      if (!resposta.ok) {
        const detalhe = await resposta.text();

        throw new Error(
          detalhe || "Não foi possível ocultar a mensagem."
        );
      }

      await carregarMensagens();

      setAviso("Mensagem ocultada da sua visualização.");
    } catch (e) {
      setErro(e.message || "Erro ao ocultar mensagem.");
    } finally {
      setMensagemOcultando(null);
    }
  }

  // Oculta a conversa somente para o usuário atual.
  async function ocultarConversa() {
    if (
      !conexaoAtiva ||
      !atendimentoEncerrado ||
      conexaoOcultando
    ) {
      return;
    }

    const confirmar = window.confirm(
      "Deseja ocultar esta conversa? Ela desaparecerá da sua lista, mas continuará disponível para o outro participante. As mensagens não serão excluídas."
    );

    if (!confirmar) return;

    setConexaoOcultando(true);
    setErro("");
    setAviso("");

    try {
      const resposta = await fetch(
        apiUrl(
          `/api/conexoes/${conexaoAtiva.id}/ocultar/${usuarioId}`
        ),
        {
          method: "PATCH",
        }
      );

      if (!resposta.ok) {
        const detalhe = await resposta.text();

        throw new Error(
          detalhe || "Não foi possível ocultar a conversa."
        );
      }

      setConexaoAtiva(null);
      setMensagens([]);
      setTexto("");

      await buscarConexoes();

      setAviso("Conversa ocultada da sua lista.");
    } catch (e) {
      setErro(e.message || "Erro ao ocultar conversa.");
    } finally {
      setConexaoOcultando(false);
    }
  }

  function dataFormatada(data) {
    if (!data) return "";

    const valor = new Date(data);

    return Number.isNaN(valor.getTime())
      ? ""
      : valor.toLocaleString("pt-BR", {
          day: "2-digit",
          month: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        });
  }

  function resumoUltimaMensagem(conexao) {
    const ultima = conexao?._ultimaMensagem;

    if (!ultima) return "Nenhuma mensagem ainda";

    const minha =
      Number(ultima.remetente?.id) === usuarioId;

    const prefixo = minha ? "Você: " : "";
    const conteudo = ultima.mensagem || "Mensagem";

    return `${prefixo}${conteudo}`;
  }

  function descricaoStatus(status) {
    switch (String(status || "").toUpperCase()) {
      case "CONCLUIDA":
        return "Atendimento concluído";

      case "CANCELADA":
        return "Atendimento cancelado";

      default:
        return "Conexão aceita";
    }
  }

  const conversaSelecionadaNaLista =
    conexaoAtiva &&
    conexoesFiltradas.some(
      (conexao) =>
        Number(conexao.id) === Number(conexaoAtiva.id)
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
                {(outroParticipante(conexaoAtiva)?.nome || "E")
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
                  <small>
                    Envie uma mensagem para iniciar a conversa.
                  </small>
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
              {carregando ? "…" : "↻"}
            </button>
          </div>

          <div className="cm-abas">
            <button
              type="button"
              className={
                abaAtiva === "atendimentos" ? "ativa" : ""
              }
              onClick={() => trocarAba("atendimentos")}
            >
              Atendimentos

              <span>
                {
                  conexoes.filter(
                    (conexao) =>
                      Number(conexao.usuarioAjudante?.id) ===
                      usuarioId
                  ).length
                }
              </span>
            </button>

            <button
              type="button"
              className={
                abaAtiva === "solicitacoes" ? "ativa" : ""
              }
              onClick={() => trocarAba("solicitacoes")}
            >
              Solicitações

              <span>
                {
                  conexoes.filter(
                    (conexao) =>
                      Number(conexao.pedido?.usuario?.id) ===
                      usuarioId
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
              <p>
                Não encontramos conversas com esse termo.
              </p>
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
                      <strong>
                        {pessoa?.nome || "Estudante"}
                      </strong>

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