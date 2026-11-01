import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles-mobile/estudantesMobile.css";
import { apiUrl } from "../services/api.js";

function normalizarTexto(valor) {
  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obterDisciplinaId(estudante) {
  const id =
    estudante.disciplinaId ??
    estudante.disciplina?.id ??
    estudante.idDisciplina;

  return id == null ? null : Number(id);
}

function obterUsuarioId(estudante) {
  const id =
    estudante.usuarioId ??
    estudante.usuario?.id ??
    estudante.idUsuario;

  return id == null ? null : Number(id);
}

function formatarMedia(media) {
  const valor = Number(media);

  if (!Number.isFinite(valor)) return "0,0";

  return valor.toFixed(1).replace(".", ",");
}

export default function EstudantesCompativeisMobile({
  usuario,
  disciplinaInicial,
  onVoltar,
  onSair,
}) {
  const [estudantes, setEstudantes] = useState([]);
  const [disciplinas, setDisciplinas] = useState([]);

  const [nome, setNome] = useState("");
  const [disciplinaId, setDisciplinaId] = useState(
    disciplinaInicial?.id ? String(disciplinaInicial.id) : ""
  );
  const [curso, setCurso] = useState("");
  const [instituicao, setInstituicao] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const [solicitandoId, setSolicitandoId] = useState(null);

  const [estudanteAvaliacoes, setEstudanteAvaliacoes] = useState(null);
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [carregandoAvaliacoes, setCarregandoAvaliacoes] = useState(false);
  const [erroAvaliacoes, setErroAvaliacoes] = useState("");

  const usuarioId = Number(usuario?.id);

  useEffect(() => {
    if (disciplinaInicial?.id) {
      setDisciplinaId(String(disciplinaInicial.id));
    } else {
      setDisciplinaId("");
    }
  }, [disciplinaInicial]);

  const carregarDados = useCallback(async () => {
    if (!usuarioId || usuarioId <= 0) {
      setErro("Não foi possível identificar o usuário conectado.");
      setCarregando(false);
      return;
    }

    setCarregando(true);
    setErro("");

    try {
      const [resEstudantes, resDisciplinas] = await Promise.all([
        fetch(
          apiUrl(`/api/usuario-disciplinas/compativeis/${usuarioId}`)
        ),
        fetch(apiUrl("/api/disciplinas")),
      ]);

      if (!resEstudantes.ok) {
        throw new Error(
          `Não foi possível carregar os estudantes (erro ${resEstudantes.status}).`
        );
      }

      const dadosEstudantes = await resEstudantes.json();

      setEstudantes(
        Array.isArray(dadosEstudantes) ? dadosEstudantes : []
      );

      if (resDisciplinas.ok) {
        const dadosDisciplinas = await resDisciplinas.json();

        setDisciplinas(
          Array.isArray(dadosDisciplinas) ? dadosDisciplinas : []
        );
      } else {
        console.error(
          "Não foi possível carregar as disciplinas:",
          resDisciplinas.status
        );
      }
    } catch (e) {
      console.error("Erro ao carregar estudantes compatíveis:", e);
      setErro(e.message || "Erro ao carregar os dados.");
    } finally {
      setCarregando(false);
    }
  }, [usuarioId]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const estudantesFiltrados = useMemo(() => {
    return estudantes.filter((estudante) => {
      const estudanteNome =
        estudante.nome ??
        estudante.usuarioNome ??
        estudante.usuario?.nome ??
        "";

      const estudanteCurso =
        estudante.curso ??
        estudante.usuarioCurso ??
        estudante.usuario?.curso ??
        "";

      const estudanteInstituicao =
        estudante.instituicao ??
        estudante.usuarioInstituicao ??
        estudante.usuario?.instituicao ??
        "";

      const estudanteDisciplinaId = obterDisciplinaId(estudante);

      const correspondeNome = normalizarTexto(estudanteNome).includes(
        normalizarTexto(nome)
      );

      const correspondeDisciplina =
        !disciplinaId ||
        estudanteDisciplinaId === Number(disciplinaId);

      const correspondeCurso = normalizarTexto(estudanteCurso).includes(
        normalizarTexto(curso)
      );

      const correspondeInstituicao = normalizarTexto(
        estudanteInstituicao
      ).includes(normalizarTexto(instituicao));

      return (
        correspondeNome &&
        correspondeDisciplina &&
        correspondeCurso &&
        correspondeInstituicao
      );
    });
  }, [estudantes, nome, disciplinaId, curso, instituicao]);

  async function verAvaliacoes(estudante) {
    const estudanteUsuarioId = obterUsuarioId(estudante);

    if (!estudanteUsuarioId) {
      setErro("Não foi possível identificar o estudante.");
      return;
    }

    setEstudanteAvaliacoes(estudante);
    setAvaliacoes([]);
    setErroAvaliacoes("");
    setCarregandoAvaliacoes(true);

    try {
      const resposta = await fetch(
        apiUrl(`/api/avaliacoes/recebidas/${estudanteUsuarioId}`)
      );

      if (!resposta.ok) {
        throw new Error(
          `Não foi possível carregar as avaliações (erro ${resposta.status}).`
        );
      }

      const dados = await resposta.json();

      setAvaliacoes(Array.isArray(dados) ? dados : []);
    } catch (e) {
      console.error("Erro ao carregar avaliações recebidas:", e);
      setErroAvaliacoes(
        e.message || "Erro ao carregar as avaliações."
      );
    } finally {
      setCarregandoAvaliacoes(false);
    }
  }

  function fecharAvaliacoes() {
    setEstudanteAvaliacoes(null);
    setAvaliacoes([]);
    setErroAvaliacoes("");
  }

  function formatarDataAvaliacao(data) {
    if (!data) return "Data não informada";

    const dataConvertida = new Date(data);

    if (Number.isNaN(dataConvertida.getTime())) {
      return "Data não informada";
    }

    return dataConvertida.toLocaleDateString("pt-BR");
  }

  async function solicitarAjuda(estudante) {
    const estudanteUsuarioId = obterUsuarioId(estudante);
    const estudanteDisciplinaId = obterDisciplinaId(estudante);

    const estudanteNome =
      estudante.nome ??
      estudante.usuarioNome ??
      estudante.usuario?.nome ??
      "estudante";

    const estudanteDisciplinaNome =
      estudante.disciplinaNome ??
      estudante.disciplina?.nome ??
      disciplinas.find(
        (disciplina) =>
          Number(disciplina.id) === estudanteDisciplinaId
      )?.nome ??
      "disciplina";

    if (!usuarioId) {
      setErro("Não foi possível identificar seu usuário.");
      return;
    }

    if (!estudanteUsuarioId || !estudanteDisciplinaId) {
      setErro(
        "Os dados do estudante ou da disciplina estão incompletos."
      );
      return;
    }

    if (estudanteUsuarioId === usuarioId) {
      setErro("Você não pode solicitar ajuda a si mesmo.");
      return;
    }

    const confirmar = window.confirm(
      `Deseja solicitar ajuda a ${estudanteNome} em ${estudanteDisciplinaNome}?`
    );

    if (!confirmar) return;

    setSolicitandoId(estudanteUsuarioId);
    setErro("");
    setMensagem("");

    try {
      const resPedido = await fetch(apiUrl("/api/pedidos"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          usuarioId,
          ajudanteId: estudanteUsuarioId,
          disciplinaId: estudanteDisciplinaId,
          titulo: `Solicitação de ajuda em ${estudanteDisciplinaNome}`,
          descricao: `Gostaria de receber ajuda de ${estudanteNome} na disciplina ${estudanteDisciplinaNome}.`,
        }),
      });

      const pedido = await resPedido.json().catch(() => null);

      if (!resPedido.ok || !pedido?.id) {
        throw new Error(
          pedido?.erro ||
            pedido?.message ||
            pedido?.mensagem ||
            "Não foi possível criar o pedido de ajuda."
        );
      }

      const resConexao = await fetch(apiUrl("/api/conexoes"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pedido: { id: pedido.id },
          usuarioAjudante: { id: estudanteUsuarioId },
        }),
      });

      if (!resConexao.ok) {
        const textoErro = await resConexao.text();

        let mensagemErro = textoErro;

        try {
          const dadosErro = JSON.parse(textoErro);

          mensagemErro =
            dadosErro.erro ||
            dadosErro.mensagem ||
            dadosErro.message ||
            dadosErro.error ||
            textoErro;
        } catch {
          // A resposta do backend está em texto puro.
        }

        throw new Error(
          mensagemErro ||
            "O pedido foi criado, mas a conexão não foi registrada."
        );
      }

      setMensagem(`Solicitação enviada para ${estudanteNome}.`);
    } catch (e) {
      console.error("Erro ao solicitar ajuda:", e);
      setErro(
        e.message || "Não foi possível enviar a solicitação."
      );
    } finally {
      setSolicitandoId(null);
    }
  }

  function limparFiltros() {
    setNome("");
    setDisciplinaId(
      disciplinaInicial?.id ? String(disciplinaInicial.id) : ""
    );
    setCurso("");
    setInstituicao("");
  }

  return (
    <main className="estudantes-mobile">
      <header className="em-cabecalho">
        <div className="em-marca">
          <span className="em-logo">C</span>

          <div>
            <strong>ConectaEdu</strong>
            <small>Conexão entre estudantes</small>
          </div>
        </div>

        {onSair && (
          <button
            type="button"
            className="em-sair"
            onClick={onSair}
          >
            Sair
          </button>
        )}
      </header>

      <div className="em-conteudo">
        <button
          type="button"
          className="em-voltar"
          onClick={onVoltar}
        >
          <span aria-hidden="true">←</span>
          {disciplinaInicial
            ? "Voltar às disciplinas"
            : "Voltar ao painel"}
        </button>

        <section className="em-apresentacao">
          <span className="em-etiqueta">ENCONTRE SEU PARCEIRO DE ESTUDO</span>

          <h1>Encontrar estudantes</h1>

          <p>
            Encontre colegas que oferecem ajuda nas disciplinas de que
            você precisa.
          </p>
        </section>

        {disciplinaInicial && (
          <div className="em-filtro-ativo">
            <span aria-hidden="true">📚</span>
            <span>
              Buscando estudantes de{" "}
              <strong>{disciplinaInicial.nome}</strong>
            </span>
          </div>
        )}

        <section className="em-filtros">
          <div className="em-secao-titulo">
            <div>
              <span className="em-numero-secao">01</span>
              <h2>Filtrar estudantes</h2>
            </div>

            <p>Refine sua busca para encontrar alguém compatível.</p>
          </div>

          <div className="em-campos">
            <label className="em-campo">
              <span>Nome do estudante</span>

              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Buscar por nome"
                autoComplete="off"
              />
            </label>

            <label className="em-campo">
              <span>Disciplina</span>

              <select
                value={disciplinaId}
                onChange={(e) => setDisciplinaId(e.target.value)}
              >
                <option value="">Todas as disciplinas</option>

                {disciplinas.map((disciplina) => (
                  <option
                    key={disciplina.id}
                    value={disciplina.id}
                  >
                    {disciplina.nome}
                  </option>
                ))}
              </select>
            </label>

            <label className="em-campo">
              <span>Curso</span>

              <input
                type="text"
                value={curso}
                onChange={(e) => setCurso(e.target.value)}
                placeholder="Buscar por curso"
                autoComplete="off"
              />
            </label>

            <label className="em-campo">
              <span>Instituição</span>

              <input
                type="text"
                value={instituicao}
                onChange={(e) => setInstituicao(e.target.value)}
                placeholder="Buscar por instituição"
                autoComplete="off"
              />
            </label>
          </div>

          <div className="em-acoes-filtros">
            <button
              type="button"
              className="em-limpar"
              onClick={limparFiltros}
            >
              Limpar filtros
            </button>

            <button
              type="button"
              className="em-atualizar"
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
          <div className="em-resultados-topo">
            <div>
              <span className="em-numero-secao">02</span>
              <h2>Estudantes compatíveis</h2>
              <p>Conheça os colegas que podem ajudar você.</p>
            </div>

            {!carregando && (
              <span className="em-contador">
                {estudantesFiltrados.length}
              </span>
            )}
          </div>

          {carregando ? (
            <div className="em-estado">
              <span className="em-spinner" />
              <p>Carregando estudantes...</p>
            </div>
          ) : estudantesFiltrados.length === 0 ? (
            <div className="em-estado em-vazio">
              <span className="em-icone-vazio" aria-hidden="true">
                ⌕
              </span>

              <h3>Nenhum estudante encontrado</h3>

              <p>
                Tente alterar os filtros ou volte mais tarde para
                conferir novas ofertas de ajuda.
              </p>

              <button
                type="button"
                className="em-limpar"
                onClick={limparFiltros}
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="em-lista-estudantes">
              {estudantesFiltrados.map((estudante, indice) => {
                const estudanteUsuarioId = obterUsuarioId(estudante);

                const estudanteNome =
                  estudante.nome ??
                  estudante.usuarioNome ??
                  estudante.usuario?.nome ??
                  "Estudante";

                const estudanteDisciplina =
                  estudante.disciplinaNome ??
                  estudante.disciplina?.nome ??
                  "Disciplina não informada";

                const estudanteCurso =
                  estudante.curso ??
                  estudante.usuarioCurso ??
                  estudante.usuario?.curso ??
                  "Não informado";

                const estudanteInstituicao =
                  estudante.instituicao ??
                  estudante.usuarioInstituicao ??
                  estudante.usuario?.instituicao ??
                  "Não informada";

                const totalAvaliacoes = Number(
                  estudante.totalAvaliacoes ?? 0
                );

                const mediaAvaliacoes = Number(
                  estudante.mediaAvaliacoes ?? 0
                );

                return (
                  <article
                    className="em-cartao"
                    key={`${estudanteUsuarioId}-${obterDisciplinaId(estudante)}-${indice}`}
                  >
                    <div className="em-identidade">
                      <span className="em-avatar" aria-hidden="true">
                        {String(estudanteNome)
                          .trim()
                          .charAt(0)
                          .toUpperCase()}
                      </span>

                      <div className="em-identidade-texto">
                        <h3>{estudanteNome}</h3>
                        <span>{estudanteDisciplina}</span>
                      </div>
                    </div>

                    <div className="em-reputacao">
                      {totalAvaliacoes > 0 ? (
                        <>
                          <strong>
                            <span aria-hidden="true">★</span>{" "}
                            {formatarMedia(mediaAvaliacoes)} / 5
                          </strong>

                          <small>
                            {totalAvaliacoes}{" "}
                            {totalAvaliacoes === 1
                              ? "avaliação recebida"
                              : "avaliações recebidas"}
                          </small>
                        </>
                      ) : (
                        <small>
                          Ainda não possui avaliações
                        </small>
                      )}
                    </div>

                    <button
                      type="button"
                      className="em-ver-avaliacoes"
                      onClick={() => verAvaliacoes(estudante)}
                      disabled={!estudanteUsuarioId}
                    >
                      Ver avaliações
                      <span aria-hidden="true">›</span>
                    </button>

                    <div className="em-detalhes">
                      <div>
                        <span>Nível</span>
                        <strong>
                          {estudante.nivel || "Não informado"}
                        </strong>
                      </div>

                      <div>
                        <span>Curso</span>
                        <strong>{estudanteCurso}</strong>
                      </div>

                      <div>
                        <span>Instituição</span>
                        <strong>{estudanteInstituicao}</strong>
                      </div>
                    </div>

                    {estudante.descricaoExperiencia && (
                      <p className="em-experiencia">
                        {estudante.descricaoExperiencia}
                      </p>
                    )}

                    <button
                      type="button"
                      className="em-solicitar"
                      disabled={
                        solicitandoId !== null ||
                        !estudanteUsuarioId ||
                        estudanteUsuarioId === usuarioId
                      }
                      onClick={() => solicitarAjuda(estudante)}
                    >
                      {solicitandoId === estudanteUsuarioId
                        ? "Enviando solicitação..."
                        : "Solicitar ajuda"}

                      {solicitandoId !== estudanteUsuarioId && (
                        <span aria-hidden="true">→</span>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <footer className="em-rodape">
        <button type="button" onClick={onVoltar}>
          <span aria-hidden="true">⌂</span>
          Voltar
        </button>
      </footer>

      {estudanteAvaliacoes && (
        <div
          className="em-modal-fundo"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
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
                <span className="em-etiqueta">CONECTA EDU</span>

                <h2 id="em-titulo-modal">
                  Avaliações de{" "}
                  {estudanteAvaliacoes.nome ||
                    estudanteAvaliacoes.usuarioNome ||
                    estudanteAvaliacoes.usuario?.nome ||
                    "estudante"}
                </h2>

                <p>
                  Confira as notas e os comentários recebidos.
                </p>
              </div>

              <button
                type="button"
                className="em-modal-fechar"
                onClick={fecharAvaliacoes}
                aria-label="Fechar avaliações"
              >
                ×
              </button>
            </header>

            <div className="em-modal-conteudo">
              {carregandoAvaliacoes ? (
                <div className="em-estado">
                  <span className="em-spinner" />
                  <p>Carregando avaliações...</p>
                </div>
              ) : erroAvaliacoes ? (
                <div
                  className="em-aviso em-erro"
                  role="alert"
                >
                  {erroAvaliacoes}
                </div>
              ) : avaliacoes.length === 0 ? (
                <div className="em-estado em-vazio">
                  <span className="em-icone-vazio" aria-hidden="true">
                    ☆
                  </span>

                  <h3>Nenhuma avaliação recebida</h3>

                  <p>
                    Este estudante ainda não possui avaliações para
                    exibir.
                  </p>
                </div>
              ) : (
                <div className="em-lista-avaliacoes">
                  {avaliacoes.map((avaliacao) => (
                    <article
                      className="em-item-avaliacao"
                      key={avaliacao.id}
                    >
                      <div className="em-avaliacao-topo">
                        <strong>
                          {avaliacao.nota} / 5{" "}
                          <span aria-hidden="true">★</span>
                        </strong>

                        <time>
                          {formatarDataAvaliacao(
                            avaliacao.dataAvaliacao
                          )}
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