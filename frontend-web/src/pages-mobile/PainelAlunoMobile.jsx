import { useCallback, useEffect, useRef, useState } from "react";
import { apiUrl } from "../services/api.js";
import "../styles-mobile/painelMobile.css";

function PainelAlunoMobile({
  usuario,
  disciplinas = [],
  carregandoDisciplinas,
  erroDisciplinas,
  onAbrirPerfil,
  onAbrirDisciplinas,
  onAbrirEstudantes,
  onAbrirSolicitacoes,
  onAbrirChat,
  onAbrirAvaliacoes,
  onSair,
}) {
  const [notificacoes, setNotificacoes] = useState([]);
  const [carregandoNotificacoes, setCarregandoNotificacoes] =
    useState(false);
  const [erroNotificacoes, setErroNotificacoes] = useState("");
  const [notificacoesAbertas, setNotificacoesAbertas] = useState(false);

  const areaNotificacoesRef = useRef(null);

  const disciplinasQueOferece = disciplinas.filter(
    (item) => item.tipo === "OFERECE_AJUDA"
  );

  const disciplinasQuePrecisa = disciplinas.filter(
    (item) => item.tipo === "PRECISA_AJUDA"
  );

  const totalDisciplinas = disciplinas.length;

  const totalNaoLidas = notificacoes.filter(
    (notificacao) => notificacao.lida !== true
  ).length;

  const carregarNotificacoes = useCallback(async () => {
    if (!usuario?.id) return;

    setCarregandoNotificacoes(true);
    setErroNotificacoes("");

    try {
      const resposta = await fetch(
        apiUrl(`/api/notificacoes/usuario/${usuario.id}`)
      );

      if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status}`);
      }

      const dados = await resposta.json();

      if (!Array.isArray(dados)) {
        throw new Error("Formato inesperado das notificações.");
      }

      setNotificacoes(dados);
    } catch (erro) {
      console.error("Erro ao carregar notificações:", erro);

      setErroNotificacoes(
        "Não foi possível carregar as notificações."
      );
    } finally {
      setCarregandoNotificacoes(false);
    }
  }, [usuario?.id]);

  useEffect(() => {
    carregarNotificacoes();
  }, [carregarNotificacoes]);

  useEffect(() => {
    if (!notificacoesAbertas) return;

    function fecharAoClicarFora(event) {
      if (
        areaNotificacoesRef.current &&
        !areaNotificacoesRef.current.contains(event.target)
      ) {
        setNotificacoesAbertas(false);
      }
    }

    function fecharComEsc(event) {
      if (event.key === "Escape") {
        setNotificacoesAbertas(false);
      }
    }

    document.addEventListener("mousedown", fecharAoClicarFora);
    document.addEventListener("touchstart", fecharAoClicarFora);
    document.addEventListener("keydown", fecharComEsc);

    return () => {
      document.removeEventListener("mousedown", fecharAoClicarFora);
      document.removeEventListener("touchstart", fecharAoClicarFora);
      document.removeEventListener("keydown", fecharComEsc);
    };
  }, [notificacoesAbertas]);

  async function alternarNotificacoes() {
    const vaiAbrir = !notificacoesAbertas;

    setNotificacoesAbertas(vaiAbrir);

    if (vaiAbrir) {
      await carregarNotificacoes();
    }
  }

  async function marcarComoLida(id) {
    try {
      const resposta = await fetch(
        apiUrl(`/api/notificacoes/${id}/lida`),
        {
          method: "PATCH",
        }
      );

      if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status}`);
      }

      setNotificacoes((anteriores) =>
        anteriores.map((notificacao) =>
          notificacao.id === id
            ? { ...notificacao, lida: true }
            : notificacao
        )
      );
    } catch (erro) {
      console.error("Erro ao marcar notificação como lida:", erro);

      setErroNotificacoes(
        "Não foi possível marcar a notificação como lida."
      );
    }
  }

  function formatarData(data) {
    if (!data) return "";

    const dataConvertida = new Date(data);

    if (Number.isNaN(dataConvertida.getTime())) {
      return "";
    }

    return dataConvertida.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <main className="painel-mobile">
      <header className="painel-mobile-cabecalho">
        <div className="painel-mobile-identificacao">
          <span className="painel-mobile-etiqueta">
            CONECTA EDU
          </span>

          <h1>Olá, {usuario?.nome ?? "Estudante"}!</h1>

          <p>
            Aprenda, compartilhe conhecimentos e avance nos seus estudos.
          </p>
        </div>

        <div className="painel-mobile-acoes">
          <div
            className="painel-mobile-area-notificacoes"
            ref={areaNotificacoesRef}
          >
            <button
              className="painel-mobile-botao-notificacoes"
              type="button"
              onClick={alternarNotificacoes}
              title="Notificações"
              aria-label={`Notificações. ${totalNaoLidas} não lidas`}
              aria-expanded={notificacoesAbertas}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="painel-mobile-icone-sino"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>

              {totalNaoLidas > 0 && (
                <span className="painel-mobile-contador-notificacoes">
                  {totalNaoLidas > 99 ? "99+" : totalNaoLidas}
                </span>
              )}
            </button>

            {notificacoesAbertas && (
              <section
                className="painel-mobile-notificacoes"
                aria-label="Lista de notificações"
              >
                <div className="painel-mobile-notificacoes-topo">
                  <div>
                    <h2>Notificações</h2>

                    <p>
                      {totalNaoLidas === 0
                        ? "Você está em dia."
                        : `${totalNaoLidas} não lida${
                            totalNaoLidas === 1 ? "" : "s"
                          }`}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="painel-mobile-atualizar-notificacoes"
                    onClick={carregarNotificacoes}
                    disabled={carregandoNotificacoes}
                    title="Atualizar notificações"
                    aria-label="Atualizar notificações"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M20 7v5h-5" />
                      <path d="M4 17v-5h5" />
                      <path d="M5.6 9a7 7 0 0 1 11.7-2L20 12" />
                      <path d="M18.4 15a7 7 0 0 1-11.7 2L4 12" />
                    </svg>
                  </button>
                </div>

                {erroNotificacoes && (
                  <p
                    className="painel-mobile-erro-notificacoes"
                    role="alert"
                  >
                    {erroNotificacoes}
                  </p>
                )}

                <div className="painel-mobile-lista-notificacoes">
                  {carregandoNotificacoes &&
                  notificacoes.length === 0 ? (
                    <p className="painel-mobile-estado-notificacoes">
                      Carregando notificações...
                    </p>
                  ) : notificacoes.length === 0 ? (
                    <div className="painel-mobile-notificacoes-vazias">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                        <path d="M10 21h4" />
                      </svg>

                      <p>Nenhuma notificação por enquanto.</p>
                    </div>
                  ) : (
                    notificacoes.map((notificacao) => (
                      <article
                        key={notificacao.id}
                        className={`painel-mobile-item-notificacao ${
                          notificacao.lida !== true
                            ? "nao-lida"
                            : ""
                        }`}
                      >
                        <div className="painel-mobile-indicador-notificacao">
                          {notificacao.lida !== true && <span />}
                        </div>

                        <div className="painel-mobile-conteudo-notificacao">
                          <div className="painel-mobile-titulo-notificacao">
                            <h3>{notificacao.titulo}</h3>

                            {notificacao.tipo && (
                              <span>{notificacao.tipo}</span>
                            )}
                          </div>

                          <p>{notificacao.mensagem}</p>

                          <div className="painel-mobile-rodape-notificacao">
                            <time>
                              {formatarData(notificacao.dataCriacao)}
                            </time>

                            {notificacao.lida !== true && (
                              <button
                                type="button"
                                onClick={() =>
                                  marcarComoLida(notificacao.id)
                                }
                              >
                                Marcar como lida
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    ))
                  )}
                </div>

                {carregandoNotificacoes &&
                  notificacoes.length > 0 && (
                    <p className="painel-mobile-atualizando-notificacoes">
                      Atualizando...
                    </p>
                  )}
              </section>
            )}
          </div>

          <button
            className="painel-mobile-botao-perfil"
            type="button"
            onClick={onAbrirPerfil}
            title="Meu perfil"
            aria-label="Abrir meu perfil"
          >
            {usuario?.fotoPerfil ? (
              <img
                src={usuario.fotoPerfil}
                alt="Foto de perfil"
              />
            ) : (
              <span>
                {usuario?.nome?.charAt(0).toUpperCase() || "U"}
              </span>
            )}
          </button>

          <button
            className="painel-mobile-botao-sair"
            type="button"
            onClick={onSair}
          >
            Sair
          </button>
        </div>
      </header>

      {erroDisciplinas && (
        <section className="painel-mobile-secao">
          <p className="painel-mobile-mensagem-erro" role="alert">
            {erroDisciplinas}
          </p>
        </section>
      )}

      <section className="painel-mobile-secao">
        <div className="painel-mobile-titulo-secao">
          <h2>Seu progresso</h2>
          <p>Veja como está seu espaço de aprendizagem.</p>
        </div>

        <div className="painel-mobile-resumo">
          <article className="painel-mobile-cartao-resumo">
            <span className="painel-mobile-resumo-numero">
              {carregandoDisciplinas ? "…" : totalDisciplinas}
            </span>

            <span className="painel-mobile-resumo-texto">
              Disciplinas cadastradas
            </span>
          </article>

          <article className="painel-mobile-cartao-resumo">
            <span className="painel-mobile-resumo-numero">
              {carregandoDisciplinas
                ? "…"
                : disciplinasQuePrecisa.length}
            </span>

            <span className="painel-mobile-resumo-texto">
              Quero aprender
            </span>
          </article>

          <article className="painel-mobile-cartao-resumo">
            <span className="painel-mobile-resumo-numero">
              {carregandoDisciplinas
                ? "…"
                : disciplinasQueOferece.length}
            </span>

            <span className="painel-mobile-resumo-texto">
              Posso ensinar
            </span>
          </article>
        </div>
      </section>

      <section className="painel-mobile-secao">
        <div className="painel-mobile-titulo-secao">
          <h2>Por onde começar?</h2>
          <p>
            Encontre alguém para estudar com você ou organize suas matérias.
          </p>
        </div>

        <article className="painel-mobile-cartao-destaque">
          <span className="painel-mobile-etiqueta">
            PRÓXIMO PASSO
          </span>

          <h3>Encontre estudantes para aprender junto</h3>

          <p>
            Descubra pessoas que podem ajudar nas matérias que você
            quer aprender e encontre oportunidades para compartilhar
            o que sabe.
          </p>

          <button
            className="painel-mobile-botao-principal"
            type="button"
            onClick={onAbrirEstudantes}
          >
            Encontrar estudantes
            <span aria-hidden="true">→</span>
          </button>
        </article>
      </section>

      <section className="painel-mobile-secao">
        <div className="painel-mobile-titulo-secao">
          <h2>Seu ambiente de estudo</h2>
          <p>
            Acesse tudo o que precisa sem se perder entre as funcionalidades.
          </p>
        </div>

        <div className="painel-mobile-lista-funcionalidades">
          <article className="painel-mobile-cartao-funcionalidade">
            <div>
              <span className="painel-mobile-icone-funcionalidade">
                📚
              </span>

              <h3>Minhas disciplinas</h3>

              <p>
                Organize as matérias que quer aprender e aquelas
                em que pode ajudar outros estudantes.
              </p>
            </div>

            <button
              className="painel-mobile-botao-principal"
              type="button"
              onClick={onAbrirDisciplinas}
            >
              {totalDisciplinas > 0
                ? "Gerenciar disciplinas"
                : "Cadastrar disciplinas"}
              <span aria-hidden="true">→</span>
            </button>
          </article>

          <article className="painel-mobile-cartao-funcionalidade">
            <div>
              <span className="painel-mobile-icone-funcionalidade">
                📝
              </span>

              <h3>Pedidos de ajuda</h3>

              <p>
                Consulte e acompanhe suas solicitações de ajuda.
              </p>
            </div>

            <button
              className="painel-mobile-botao-principal"
              type="button"
              onClick={onAbrirSolicitacoes}
            >
              Acessar pedidos
              <span aria-hidden="true">→</span>
            </button>
          </article>

          <article className="painel-mobile-cartao-funcionalidade">
            <div>
              <span className="painel-mobile-icone-funcionalidade">
                💬
              </span>

              <h3>Mensagens</h3>

              <p>
                Acesse suas conversas com estudantes e combine
                como estudar juntos.
              </p>
            </div>

            <button
              className="painel-mobile-botao-principal"
              type="button"
              onClick={onAbrirChat}
            >
              Abrir conversas
              <span aria-hidden="true">→</span>
            </button>
          </article>

          <article className="painel-mobile-cartao-funcionalidade">
            <div>
              <span className="painel-mobile-icone-funcionalidade">
                ⭐
              </span>

              <h3>Avaliações</h3>

              <p>
                Consulte as avaliações que recebeu e avalie os atendimentos
                que foram concluídos.
              </p>
            </div>

            <button
              className="painel-mobile-botao-principal"
              type="button"
              onClick={onAbrirAvaliacoes}
            >
              Acessar avaliações
              <span aria-hidden="true">→</span>
            </button>
          </article>
        </div>
      </section>
    </main>
  );
}

export default PainelAlunoMobile;