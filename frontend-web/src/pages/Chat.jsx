
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "../styles/chat.css";
import { apiUrl } from "../services/api.js";

function Chat({ usuario, conexaoInicialId = null, onInicio, onSair }) {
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

  const fimMensagens = useRef(null);
  const conexaoInicialTratada = useRef(false);

  const usuarioId = Number(usuario?.id);

  // Verifica se o atendimento foi encerrado.
  const atendimentoEncerrado = [
    "CONCLUIDA",
    "CANCELADA",
  ].includes(String(conexaoAtiva?.status || "").toUpperCase());

  // Busca as mensagens da conexão.
  const obterMensagensConexao = useCallback(
    async (conexaoId) => {
      const resposta = await fetch(
        apiUrl(`/api/mensagens/conexao/${conexaoId}/usuario/${usuarioId}`)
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

  const ordenarConexoesPorAtividade = useCallback(
    async (listaConexoes) => {
      const enriquecidas = await Promise.all(
        listaConexoes.map(async (conexao) => {
          try {
            const listaMensagens = await obterMensagensConexao(conexao.id);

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

    return ["ACEITA", "CONCLUIDA", "CANCELADA"].includes(status);
  }, []);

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

      if (conexaoInicialId != null && !conexaoInicialTratada.current) {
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
              (conexao) => Number(conexao.id) === Number(atual.id)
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
            (conexao) => Number(conexao.id) === Number(atual.id)
          ) || null
        );
      });
    } catch {
      // Uma falha temporária não interrompe a conversa.
    }
  }, [usuarioId, conexaoEhValida, ordenarConexoesPorAtividade]);

  const carregarMensagens = useCallback(
    async (silencioso = false) => {
      if (!conexaoAtiva?.id) {
        setMensagens([]);
        return;
      }

      try {
        const dados = await obterMensagensConexao(conexaoAtiva.id);

        setMensagens(dados);

        if (conexaoAtiva.status === "ACEITA") {
          const recebidasNaoLidas = dados.filter(
            (mensagem) =>
              !mensagem.lida &&
              Number(mensagem.remetente?.id) !== usuarioId
          );

          for (const mensagem of recebidasNaoLidas) {
            await fetch(apiUrl(`/api/mensagens/${mensagem.id}/lida`), {
              method: "PATCH",
            });
          }

          if (recebidasNaoLidas.length > 0) {
            const atualizada = await obterMensagensConexao(
              conexaoAtiva.id
            );

            setMensagens(atualizada);
          }
        }

        if (!silencioso) setErro("");
      } catch (e) {
        if (!silencioso) {
          setErro(e.message || "Erro ao carregar as mensagens.");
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

  useEffect(() => {
    buscarConexoes();
  }, [buscarConexoes]);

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

  useEffect(() => {
    const intervaloOrdenacao = window.setInterval(
      atualizarOrdemConversas,
      8000
    );

    return () => window.clearInterval(intervaloOrdenacao);
  }, [atualizarOrdemConversas]);

  useEffect(() => {
    fimMensagens.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens]);

  function outroParticipante(conexao) {
    if (!conexao) return null;

    const autor = conexao.pedido?.usuario;
    const ajudante = conexao.usuarioAjudante;

    return Number(autor?.id) === usuarioId ? ajudante : autor;
  }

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

  const conexoesFiltradas = useMemo(() => {
    const termo = pesquisa.trim().toLocaleLowerCase("pt-BR");

    if (!termo) return conexoesDaAba;

    return conexoesDaAba.filter((conexao) => {
      const pessoa = outroParticipante(conexao);

      const nome = pessoa?.nome || "";
      const titulo = conexao.pedido?.titulo || "";
      const disciplina = conexao.pedido?.disciplina?.nome || "";
      const ultimaMensagem = conexao._ultimaMensagem?.mensagem || "";

      return [nome, titulo, disciplina, ultimaMensagem].some((valor) =>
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
        headers: { "Content-Type": "application/json" },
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
      setErro(e.message || "Não foi possível enviar a mensagem.");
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
        apiUrl(`/api/mensagens/${mensagemId}/usuario/${usuarioId}`),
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

  // Oculta a conversa inteira somente para o usuário atual.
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
        apiUrl(`/api/conexoes/${conexaoAtiva.id}/ocultar/${usuarioId}`),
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

  return (
    <main className="painel-aluno pagina-chat">
      <header className="painel-cabecalho">
        <div className="painel-cabecalho-conteudo">
          <p className="painel-saudacao">ConectaEdu</p>
          <h1>Mensagens</h1>
          <p className="painel-descricao">
            Acompanhe seus atendimentos e suas solicitações de ajuda.
          </p>
        </div>

        <button className="botao-sair" type="button" onClick={onSair}>
          Sair da conta
        </button>
      </header>

      <section className="secao-disciplinas chat-secao">
        <div className="chat-topo">
          <div>
            <h2>Suas conversas</h2>
            <p>As conversas mais recentes aparecem primeiro.</p>
          </div>

          <button
            className="chat-botao-secundario"
            type="button"
            disabled={carregando}
            onClick={buscarConexoes}
          >
            {carregando ? "Atualizando..." : "Atualizar"}
          </button>
        </div>

        <div
          className="chat-abas"
          role="tablist"
          aria-label="Categorias de mensagens"
        >
          <button
            type="button"
            role="tab"
            aria-selected={abaAtiva === "atendimentos"}
            className={abaAtiva === "atendimentos" ? "ativa" : ""}
            onClick={() => trocarAba("atendimentos")}
          >
            Atendimentos
            <span>
              {
                conexoes.filter(
                  (c) => Number(c.usuarioAjudante?.id) === usuarioId
                ).length
              }
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={abaAtiva === "solicitacoes"}
            className={abaAtiva === "solicitacoes" ? "ativa" : ""}
            onClick={() => trocarAba("solicitacoes")}
          >
            Solicitações de ajuda
            <span>
              {
                conexoes.filter(
                  (c) => Number(c.pedido?.usuario?.id) === usuarioId
                ).length
              }
            </span>
          </button>
        </div>

        {erro && (
          <p className="mensagem-erro" role="alert">
            {erro}
          </p>
        )}

        {aviso && (
          <p className="mensagem-sucesso" role="status">
            {aviso}
          </p>
        )}

        {carregando ? (
          <p className="mensagem-vazia">Carregando conversas...</p>
        ) : (
          <>
            <div className="chat-pesquisa">
              <label htmlFor="pesquisarConversas">
                Pesquisar conversas
              </label>

              <div className="chat-pesquisa-campo">
                <span aria-hidden="true">⌕</span>

                <input
                  id="pesquisarConversas"
                  type="search"
                  value={pesquisa}
                  onChange={(event) => setPesquisa(event.target.value)}
                  placeholder="Nome, pedido ou disciplina..."
                  autoComplete="off"
                />

                {pesquisa && (
                  <button
                    type="button"
                    className="chat-limpar-pesquisa"
                    onClick={() => setPesquisa("")}
                    aria-label="Limpar pesquisa"
                  >
                    ×
                  </button>
                )}
              </div>

              <small>
                {conexoesFiltradas.length}{" "}
                {conexoesFiltradas.length === 1
                  ? "conversa encontrada"
                  : "conversas encontradas"}
              </small>
            </div>

            {conexoesDaAba.length === 0 ? (
              <p className="mensagem-vazia chat-sem-resultado">
                {abaAtiva === "atendimentos"
                  ? "Você ainda não aceitou nenhum pedido de ajuda."
                  : "Você ainda não possui solicitações de ajuda com conversas."}
              </p>
            ) : conexoesFiltradas.length === 0 ? (
              <p className="mensagem-vazia chat-sem-resultado">
                Nenhuma conversa corresponde à sua pesquisa.
              </p>
            ) : (
              <div className="chat-layout">
                <aside
                  className="chat-lista"
                  aria-label="Lista de conversas"
                >
                  {conexoesFiltradas.map((conexao) => {
                    const pessoa = outroParticipante(conexao);

                    const selecionada =
                      Number(conexaoAtiva?.id) === Number(conexao.id);

                    return (
                      <button
                        type="button"
                        key={conexao.id}
                        className={`chat-conversa ${
                          selecionada ? "selecionada" : ""
                        }`}
                        onClick={() => selecionarConexao(conexao)}
                      >
                        <span className="chat-avatar">
                          {(pessoa?.nome || "E")
                            .trim()
                            .charAt(0)
                            .toUpperCase()}
                        </span>

                        <span className="chat-conversa-texto">
                          <strong>{pessoa?.nome || "Estudante"}</strong>

                          <small className="chat-resumo-mensagem">
                            {resumoUltimaMensagem(conexao)}
                          </small>

                          <small>
                            {conexao.pedido?.titulo || "Pedido de ajuda"}
                          </small>

                          <small>
                            {conexao.pedido?.disciplina?.nome || ""}
                          </small>
                        </span>

                        <span className="chat-horario-lista">
                          {conexao.status === "CONCLUIDA"
                            ? "Concluída"
                            : conexao.status === "CANCELADA"
                              ? "Cancelada"
                              : conexao._ultimaAtividade > 0
                                ? dataFormatada(
                                    conexao._ultimaMensagem?.dataEnvio
                                  )
                                : ""}
                        </span>
                      </button>
                    );
                  })}
                </aside>

                {conexaoAtiva &&
                  conexoesFiltradas.some(
                    (conexao) =>
                      Number(conexao.id) === Number(conexaoAtiva.id)
                  ) && (
                    <section
                      className="chat-painel"
                      aria-label="Conversa selecionada"
                    >
                      <div className="chat-cabecalho">
                        <div>
                          <h3>
                            {outroParticipante(conexaoAtiva)?.nome ||
                              "Estudante"}
                          </h3>

                          <p>
                            {conexaoAtiva.pedido?.titulo || "Conversa"}
                          </p>
                        </div>

                        <div className="chat-cabecalho-acoes">
                          <span
                            className={`chat-status ${
                              atendimentoEncerrado
                                ? "chat-status-concluida"
                                : ""
                            }`}
                          >
                            {descricaoStatus(conexaoAtiva.status)}
                          </span>

                          {atendimentoEncerrado && (
                            <button
                              type="button"
                              className="chat-ocultar-conversa"
                              onClick={ocultarConversa}
                              disabled={conexaoOcultando}
                            >
                              {conexaoOcultando
                                ? "Ocultando..."
                                : "Ocultar conversa"}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="chat-mensagens" aria-live="polite">
                        {mensagens.length === 0 ? (
                          <p className="mensagem-vazia">
                            Nenhuma mensagem ainda.
                          </p>
                        ) : (
                          mensagens.map((mensagem) => {
                            const minha =
                              Number(mensagem.remetente?.id) === usuarioId;

                            return (
                              <article
                                key={mensagem.id}
                                className={`chat-balao ${
                                  minha ? "minha" : "recebida"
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
                                    className="chat-ocultar-mensagem"
                                    onClick={() =>
                                      ocultarMensagem(mensagem.id)
                                    }
                                    disabled={
                                      mensagemOcultando !== null
                                    }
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

                        <div ref={fimMensagens} />
                      </div>

                      {atendimentoEncerrado ? (
                        <div className="chat-atendimento-concluido">
                          <strong>
                            {conexaoAtiva.status === "CONCLUIDA"
                              ? "Atendimento concluído"
                              : "Atendimento cancelado"}
                          </strong>

                          <p>
                            Esta conversa permanece disponível para consulta,
                            mas não permite o envio de novas mensagens.
                          </p>
                        </div>
                      ) : (
                        <form
                          className="chat-formulario"
                          onSubmit={enviarMensagem}
                        >
                          <label
                            className="chat-rotulo"
                            htmlFor="textoMensagem"
                          >
                            Sua mensagem
                          </label>

                          <textarea
                            id="textoMensagem"
                            value={texto}
                            onChange={(event) =>
                              setTexto(event.target.value)
                            }
                            placeholder="Escreva sua mensagem..."
                            maxLength={2000}
                            rows={2}
                            required
                            disabled={enviando}
                          />

                          <div className="chat-formulario-rodape">
                            <small>{texto.length}/2000</small>

                            <button
                              className="botao-principal"
                              type="submit"
                              disabled={enviando || !texto.trim()}
                            >
                              {enviando
                                ? "Enviando..."
                                : "Enviar mensagem"}
                            </button>
                          </div>
                        </form>
                      )}
                    </section>
                  )}
              </div>
            )}
          </>
        )}
      </section>

      <button
        className="botao-principal chat-voltar"
        type="button"
        onClick={onInicio}
      >
        Voltar ao painel
      </button>
    </main>
  );
}

export default Chat;
