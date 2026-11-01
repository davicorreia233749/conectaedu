import { useEffect, useRef, useState } from "react";
import "../styles-mobile/painelMobile.css";

export default function PainelAlunoMobile({
  usuario,
  disciplinas = [],
  carregandoDisciplinas = false,
  erroDisciplinas = "",
  notificacoes = [],
  carregandoNotificacoes = false,
  erroNotificacoes = "",
  carregarNotificacoes = () => {},
  marcarComoLida = () => {},
  formatarData = (data) =>
    data ? new Date(data).toLocaleString("pt-BR") : "",
  onAbrirPerfil,
  onAbrirDisciplinas,
  onAbrirEstudantes,
  onAbrirSolicitacoes,
  onAbrirChat,
  onAbrirAvaliacoes,
  onSair,
}) {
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

  function alternarNotificacoes() {
    const vaiAbrir = !notificacoesAbertas;

    setNotificacoesAbertas(vaiAbrir);

    if (vaiAbrir) {
      carregarNotificacoes();
    }
  }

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
    document.addEventListener("keydown", fecharComEsc);

    return () => {
      document.removeEventListener("mousedown", fecharAoClicarFora);
      document.removeEventListener("keydown", fecharComEsc);
    };
  }, [notificacoesAbertas]);

  return (
    <main className="painel-mobile">
      <header className="pm-cabecalho">
        <div className="pm-marca">
          conecta<span>edu</span>
        </div>

        <div className="pm-acoes-cabecalho">
          <div className="pm-area-notificacoes" ref={areaNotificacoesRef}>
            <button
              type="button"
              className="pm-botao-icone"
              onClick={alternarNotificacoes}
              aria-label={`Notificações. ${totalNaoLidas} não lidas`}
              aria-expanded={notificacoesAbertas}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>

              {totalNaoLidas > 0 && (
                <span className="pm-contador">
                  {totalNaoLidas > 99 ? "99+" : totalNaoLidas}
                </span>
              )}
            </button>

            {notificacoesAbertas && (
              <section className="pm-notificacoes">
                <div className="pm-notificacoes-topo">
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
                    className="pm-atualizar"
                    onClick={carregarNotificacoes}
                    disabled={carregandoNotificacoes}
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
                  <p className="pm-erro" role="alert">
                    {erroNotificacoes}
                  </p>
                )}

                <div className="pm-lista-notificacoes">
                  {carregandoNotificacoes && notificacoes.length === 0 ? (
                    <p className="pm-vazio">Carregando notificações...</p>
                  ) : notificacoes.length === 0 ? (
                    <p className="pm-vazio">
                      Nenhuma notificação por enquanto.
                    </p>
                  ) : (
                    notificacoes.map((notificacao) => (
                      <article
                        key={notificacao.id}
                        className={`pm-item-notificacao ${
                          notificacao.lida !== true ? "pm-nao-lida" : ""
                        }`}
                      >
                        <div className="pm-item-notificacao-conteudo">
                          <div className="pm-notificacao-titulo">
                            <h3>{notificacao.titulo}</h3>

                            {notificacao.tipo && (
                              <span>{notificacao.tipo}</span>
                            )}
                          </div>

                          <p>{notificacao.mensagem}</p>

                          <div className="pm-notificacao-rodape">
                            <time>
                              {formatarData(notificacao.dataCriacao)}
                            </time>

                            {notificacao.lida !== true && (
                              <button
                                type="button"
                                onClick={() => marcarComoLida(notificacao.id)}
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

                {carregandoNotificacoes && notificacoes.length > 0 && (
                  <p className="pm-atualizando">Atualizando...</p>
                )}
              </section>
            )}
          </div>

          <button
            type="button"
            className="pm-perfil"
            onClick={onAbrirPerfil}
            aria-label="Abrir meu perfil"
          >
            {usuario?.fotoPerfil ? (
              <img src={usuario.fotoPerfil} alt="Foto de perfil" />
            ) : (
              <span>
                {usuario?.nome?.charAt(0).toUpperCase() || "U"}
              </span>
            )}
          </button>
        </div>
      </header>

      <section className="pm-boas-vindas">
        <span className="pm-etiqueta">SEU ESPAÇO DE APRENDIZAGEM</span>
        <h1>Olá, {usuario?.nome ?? "Estudante"}!</h1>
        <p>
          Aprenda com outras pessoas, compartilhe conhecimentos e avance
          nos seus estudos.
        </p>
      </section>

      {erroDisciplinas && (
        <p className="pm-mensagem-erro" role="alert">
          {erroDisciplinas}
        </p>
      )}

      <section className="pm-secao">
        <div className="pm-titulo-secao">
          <h2>Seu progresso</h2>
          <p>Veja como está seu espaço de aprendizagem.</p>
        </div>

        <div className="pm-resumo">
          <article className="pm-card-resumo">
            <span>
              {carregandoDisciplinas ? "…" : totalDisciplinas}
            </span>
            <p>Disciplinas cadastradas</p>
          </article>

          <article className="pm-card-resumo">
            <span>
              {carregandoDisciplinas ? "…" : disciplinasQuePrecisa.length}
            </span>
            <p>Quero aprender</p>
          </article>

          <article className="pm-card-resumo">
            <span>
              {carregandoDisciplinas ? "…" : disciplinasQueOferece.length}
            </span>
            <p>Posso ensinar</p>
          </article>
        </div>
      </section>

      <section className="pm-secao">
        <div className="pm-titulo-secao">
          <h2>Por onde começar?</h2>
          <p>
            Encontre alguém para estudar com você ou organize suas matérias.
          </p>
        </div>

        <article className="pm-card-destaque">
          <span className="pm-card-etiqueta">PRÓXIMO PASSO</span>
          <h3>Encontre estudantes para aprender junto</h3>
          <p>
            Descubra pessoas que podem ajudar nas matérias que você quer
            aprender e compartilhe o que sabe.
          </p>
          <button type="button" onClick={onAbrirEstudantes}>
            Encontrar estudantes
          </button>
        </article>
      </section>

      <section className="pm-secao">
        <div className="pm-titulo-secao">
          <h2>Seu ambiente de estudo</h2>
          <p>Acesse suas ferramentas de aprendizagem.</p>
        </div>

        <div className="pm-lista-acoes">
          <article className="pm-card-acao">
            <div>
              <h3>Minhas disciplinas</h3>
              <p>
                Organize as matérias que quer aprender e aquelas em que
                pode ajudar outros estudantes.
              </p>
            </div>
            <button type="button" onClick={onAbrirDisciplinas}>
              {totalDisciplinas > 0
                ? "Gerenciar disciplinas"
                : "Cadastrar disciplinas"}
            </button>
          </article>

          <article className="pm-card-acao">
            <div>
              <h3>Pedidos de ajuda</h3>
              <p>Consulte e acompanhe suas solicitações de ajuda.</p>
            </div>
            <button type="button" onClick={onAbrirSolicitacoes}>
              Acessar pedidos
            </button>
          </article>

          <article className="pm-card-acao">
            <div>
              <h3>Mensagens</h3>
              <p>
                Acesse suas conversas e combine como estudar juntos.
              </p>
            </div>
            <button type="button" onClick={onAbrirChat}>
              Abrir conversas
            </button>
          </article>

          <article className="pm-card-acao">
            <div>
              <h3>Avaliações</h3>
              <p>
                Consulte as avaliações recebidas e avalie os atendimentos
                concluídos.
              </p>
            </div>
            <button type="button" onClick={onAbrirAvaliacoes}>
              Acessar avaliações
            </button>
          </article>
        </div>
      </section>

      <button
        type="button"
        className="pm-sair"
        onClick={onSair}
      >
        Sair da conta
      </button>
    </main>
  );
}