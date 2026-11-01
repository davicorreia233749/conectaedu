import { useCallback, useEffect, useRef, useState } from "react";
import { apiUrl } from "../services/api.js";
import "../styles/painel.css";

function PainelAluno({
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
  const [carregandoNotificacoes, setCarregandoNotificacoes] = useState(false);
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

  // CARREGAR NOTIFICAÇÕES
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

  // FECHAR NOTIFICAÇÕES AO CLICAR FORA OU PRESSIONAR ESC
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

  async function alternarNotificacoes() {
    const vaiAbrir = !notificacoesAbertas;

    setNotificacoesAbertas(vaiAbrir);

    if (vaiAbrir) {
      await carregarNotificacoes();
    }
  }

  // MARCAR NOTIFICAÇÃO COMO LIDA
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
    <main className="painel-aluno">
      <header className="painel-cabecalho">
        <div className="painel-cabecalho-conteudo">
          <p className="painel-saudacao">
            SEU ESPAÇO DE APRENDIZAGEM
          </p>

          <h1>Olá, {usuario?.nome ?? "Estudante"}!</h1>

          <p className="painel-descricao">
            Aprenda com outras pessoas, compartilhe conhecimentos e avance
            nos seus estudos.
          </p>
        </div>

        <div className="painel-acoes">
          {/* NOTIFICAÇÕES */}
          <div
            className="area-notificacoes"
            ref={areaNotificacoesRef}
          >
            <button
              className="botao-notificacoes"
              type="button"
              onClick={alternarNotificacoes}
              title="Notificações"
              aria-label={`Notificações. ${totalNaoLidas} não lidas`}
              aria-expanded={notificacoesAbertas}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="icone-sino"
              >
                <path
                  d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"
                />
                <path d="M10 21h4" />
              </svg>

              {totalNaoLidas > 0 && (
                <span className="contador-notificacoes">
                  {totalNaoLidas > 99 ? "99+" : totalNaoLidas}
                </span>
              )}
            </button>

            {notificacoesAbertas && (
              <section
                className="painel-notificacoes"
                aria-label="Lista de notificações"
              >
                <div className="cabecalho-notificacoes">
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
                    className="botao-atualizar-notificacoes"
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
                  <p className="erro-notificacoes" role="alert">
                    {erroNotificacoes}
                  </p>
                )}

                <div className="lista-notificacoes">
                  {carregandoNotificacoes && notificacoes.length === 0 ? (
                    <p className="estado-notificacoes">
                      Carregando notificações...
                    </p>
                  ) : notificacoes.length === 0 ? (
                    <div className="estado-vazio-notificacoes">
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
                        className={`item-notificacao ${
                          notificacao.lida !== true
                            ? "notificacao-nao-lida"
                            : ""
                        }`}
                      >
                        <div className="indicador-notificacao">
                          {notificacao.lida !== true && (
                            <span />
                          )}
                        </div>

                        <div className="conteudo-notificacao">
                          <div className="titulo-notificacao">
                            <h3>{notificacao.titulo}</h3>

                            {notificacao.tipo && (
                              <span className="tipo-notificacao">
                                {notificacao.tipo}
                              </span>
                            )}
                          </div>

                          <p>{notificacao.mensagem}</p>

                          <div className="rodape-notificacao">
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
                    <p className="atualizando-notificacoes">
                      Atualizando...
                    </p>
                  )}
              </section>
            )}
          </div>

          {/* PERFIL */}
          <button
            className="botao-perfil"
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
            className="botao-sair"
            type="button"
            onClick={onSair}
          >
            Sair da conta
          </button>
        </div>
      </header>

      {erroDisciplinas && (
        <section className="secao-disciplinas">
          <p className="mensagem-erro" role="alert">
            {erroDisciplinas}
          </p>
        </section>
      )}

      {/* SEU PROGRESSO */}
      <section className="secao-disciplinas">
        <div className="titulo-secao">
          <h2>Seu progresso</h2>
          <p>Veja como está seu espaço de aprendizagem.</p>
        </div>

        <div className="resumo-disciplinas">
          <article className="cartao-resumo">
            <span className="resumo-numero">
              {carregandoDisciplinas ? "…" : totalDisciplinas}
            </span>

            <span className="resumo-texto">
              Disciplinas cadastradas
            </span>
          </article>

          <article className="cartao-resumo">
            <span className="resumo-numero">
              {carregandoDisciplinas
                ? "…"
                : disciplinasQuePrecisa.length}
            </span>

            <span className="resumo-texto">
              Quero aprender
            </span>
          </article>

          <article className="cartao-resumo">
            <span className="resumo-numero">
              {carregandoDisciplinas
                ? "…"
                : disciplinasQueOferece.length}
            </span>

            <span className="resumo-texto">
              Posso ensinar
            </span>
          </article>
        </div>
      </section>

      {/* POR ONDE COMEÇAR */}
      <section className="secao-disciplinas">
        <div className="titulo-secao">
          <h2>Por onde começar?</h2>
          <p>
            Encontre alguém para estudar com você ou organize suas matérias.
          </p>
        </div>

        <article className="cartao-disciplina">
          <div className="cartao-disciplina-conteudo">
            <p className="painel-saudacao">PRÓXIMO PASSO</p>

            <h3>Encontre estudantes para aprender junto</h3>

            <p>
              Descubra pessoas que podem ajudar nas matérias que você
              quer aprender e encontre oportunidades para compartilhar
              o que sabe.
            </p>

            <button
              className="botao-principal"
              type="button"
              onClick={onAbrirEstudantes}
            >
              Encontrar estudantes
            </button>
          </div>
        </article>
      </section>

      {/* AMBIENTE DE ESTUDO */}
      <section className="secao-disciplinas">
        <div className="titulo-secao">
          <h2>Seu ambiente de estudo</h2>
          <p>
            Acesse tudo o que precisa sem se perder entre as funcionalidades.
          </p>
        </div>

        <div className="lista-disciplinas">
          <article className="cartao-disciplina">
            <div className="cartao-disciplina-conteudo">
              <h3>Minhas disciplinas</h3>

              <p>
                Organize as matérias que quer aprender e aquelas
                em que pode ajudar outros estudantes.
              </p>

              <button
                className="botao-principal"
                type="button"
                onClick={onAbrirDisciplinas}
              >
                {totalDisciplinas > 0
                  ? "Gerenciar disciplinas"
                  : "Cadastrar disciplinas"}
              </button>
            </div>
          </article>

          <article className="cartao-disciplina">
            <div className="cartao-disciplina-conteudo">
              <h3>Pedidos de ajuda</h3>

              <p>
                Consulte e acompanhe suas solicitações de ajuda.
              </p>

              <button
                className="botao-principal"
                type="button"
                onClick={onAbrirSolicitacoes}
              >
                Acessar pedidos
              </button>
            </div>
          </article>

          <article className="cartao-disciplina">
            <div className="cartao-disciplina-conteudo">
              <h3>Mensagens</h3>

              <p>
                Acesse suas conversas com estudantes e combine
                como estudar juntos.
              </p>

              <button
                className="botao-principal"
                type="button"
                onClick={onAbrirChat}
              >
                Abrir conversas
              </button>
            </div>
          </article>

          <article className="cartao-disciplina">
            <div className="cartao-disciplina-conteudo">
              <h3>Avaliações</h3>

              <p>
                Consulte as avaliações que recebeu e avalie os atendimentos
                que foram concluídos.
              </p>

              <button
                className="botao-principal"
                type="button"
                onClick={onAbrirAvaliacoes}
              >
                Acessar avaliações
              </button>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}

export default PainelAluno;