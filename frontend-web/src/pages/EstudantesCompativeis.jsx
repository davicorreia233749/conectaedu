import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles/estudantes.css";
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

export default function EstudantesCompativeis({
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
        fetch(apiUrl(`/api/usuario-disciplinas/compativeis/${usuarioId}`)),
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
      setErroAvaliacoes(e.message || "Erro ao carregar as avaliações.");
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
      setErro("Os dados do estudante ou da disciplina estão incompletos.");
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
        headers: { "Content-Type": "application/json" },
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
        headers: { "Content-Type": "application/json" },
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
      setErro(e.message || "Não foi possível enviar a solicitação.");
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
    <main className="pagina-estudantes">
      <header className="cabecalho-estudantes">
        <div className="cabecalho-estudantes-texto">
          <span className="etiqueta-estudantes">CONECTA EDU</span>

          <h1>Encontrar estudantes</h1>

          <p>
            Encontre colegas que oferecem ajuda nas disciplinas de que você
            precisa.
          </p>
        </div>

        <div className="acoes-cabecalho-estudantes">
          <button
            type="button"
            className="botao-voltar-estudantes"
            onClick={onVoltar}
          >
            <span aria-hidden="true">←</span>{" "}
            {disciplinaInicial ? "Voltar às disciplinas" : "Voltar ao painel"}
          </button>

          {onSair && (
            <button
              type="button"
              className="botao-sair-estudantes"
              onClick={onSair}
            >
              Sair
            </button>
          )}
        </div>
      </header>

      {disciplinaInicial && (
        <div className="filtro-ativo-estudantes">
          <span aria-hidden="true">📚</span>
          Buscando estudantes de{" "}
          <strong>{disciplinaInicial.nome}</strong>
        </div>
      )}

      <section className="filtros-estudantes">
        <div className="titulo-filtros-estudantes">
          <h2>Filtrar estudantes</h2>
          <p>Use os campos abaixo para encontrar alguém compatível.</p>
        </div>

        <div className="grade-filtros-estudantes">
          <label className="campo-estudantes">
            <span>Nome do estudante</span>

            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Buscar por nome"
            />
          </label>

          <label className="campo-estudantes">
            <span>Disciplina</span>

            <select
              value={disciplinaId}
              onChange={(e) => setDisciplinaId(e.target.value)}
            >
              <option value="">Todas as disciplinas</option>

              {disciplinas.map((disciplina) => (
                <option key={disciplina.id} value={disciplina.id}>
                  {disciplina.nome}
                </option>
              ))}
            </select>
          </label>

          <label className="campo-estudantes">
            <span>Curso</span>

            <input
              value={curso}
              onChange={(e) => setCurso(e.target.value)}
              placeholder="Buscar por curso"
            />
          </label>

          <label className="campo-estudantes">
            <span>Instituição</span>

            <input
              value={instituicao}
              onChange={(e) => setInstituicao(e.target.value)}
              placeholder="Buscar por instituição"
            />
          </label>
        </div>

        <div className="acoes-filtros-estudantes">
          <button
            type="button"
            className="botao-limpar-estudantes"
            onClick={limparFiltros}
          >
            Limpar filtros
          </button>

          <button
            type="button"
            className="botao-atualizar-estudantes"
            onClick={carregarDados}
            disabled={carregando}
          >
            {carregando ? "Carregando..." : "Atualizar resultados"}
          </button>
        </div>
      </section>

      {erro && (
        <div
          className="aviso-estudantes aviso-erro-estudantes"
          role="alert"
        >
          {erro}
        </div>
      )}

      {mensagem && (
        <div
          className="aviso-estudantes aviso-sucesso-estudantes"
          role="status"
        >
          {mensagem}
        </div>
      )}

      <section className="resultados-estudantes">
        <div className="cabecalho-resultados-estudantes">
          <div>
            <h2>Estudantes compatíveis</h2>
            <p>Conheça os colegas que podem ajudar você.</p>
          </div>

          {!carregando && (
            <span className="contador-estudantes">
              {estudantesFiltrados.length} resultado(s)
            </span>
          )}
        </div>

        {carregando ? (
          <div className="estado-estudantes">
            <span className="indicador-carregamento-estudantes" />
            <p>Carregando estudantes...</p>
          </div>
        ) : estudantesFiltrados.length === 0 ? (
          <div className="vazio-estudantes">
            <span className="icone-vazio-estudantes" aria-hidden="true">
              🔎
            </span>

            <h3>Nenhum estudante encontrado</h3>

            <p>
              Tente alterar os filtros ou volte mais tarde para conferir
              novas ofertas de ajuda.
            </p>

            <button
              type="button"
              className="botao-limpar-estudantes"
              onClick={limparFiltros}
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="grade-estudantes">
            {estudantesFiltrados.map((estudante, indice) => {
              const estudanteUsuarioId = obterUsuarioId(estudante);
              const totalAvaliacoes = Number(
                estudante.totalAvaliacoes ?? 0
              );
              const mediaAvaliacoes = Number(
                estudante.mediaAvaliacoes ?? 0
              );

              return (
                <article
                  className="cartao-estudante"
                  key={`${estudanteUsuarioId}-${obterDisciplinaId(estudante)}-${indice}`}
                >
                  <div className="identidade-estudante">
                    <div className="avatar-estudante" aria-hidden="true">
                      {String(estudante.nome || "E")
                        .trim()
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>
                      <h3>{estudante.nome}</h3>

                      <span className="disciplina-estudante">
                        {estudante.disciplinaNome ||
                          estudante.disciplina?.nome ||
                          "Disciplina não informada"}
                      </span>
                    </div>
                  </div>

                  <div className="reputacao-estudante">
                    {totalAvaliacoes > 0 ? (
                      <>
                        <span className="media-reputacao-estudante">
                          <span aria-hidden="true">★</span>{" "}
                          {formatarMedia(mediaAvaliacoes)} / 5
                        </span>

                        <span className="total-reputacao-estudante">
                          {totalAvaliacoes}{" "}
                          {totalAvaliacoes === 1
                            ? "avaliação recebida"
                            : "avaliações recebidas"}
                        </span>
                      </>
                    ) : (
                      <span className="sem-avaliacoes-estudante">
                        Ainda não possui avaliações
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="botao-ver-avaliacoes-estudantes"
                    onClick={() => verAvaliacoes(estudante)}
                    disabled={!estudanteUsuarioId}
                  >
                    Ver avaliações
                  </button>

                  <div className="detalhes-estudante">
                    <p>
                      <strong>Nível</strong>
                      <span>{estudante.nivel || "Não informado"}</span>
                    </p>

                    <p>
                      <strong>Curso</strong>
                      <span>{estudante.curso || "Não informado"}</span>
                    </p>

                    <p>
                      <strong>Instituição</strong>
                      <span>{estudante.instituicao || "Não informada"}</span>
                    </p>
                  </div>

                  {estudante.descricaoExperiencia && (
                    <p className="experiencia-estudante">
                      {estudante.descricaoExperiencia}
                    </p>
                  )}

                  <button
                    type="button"
                    className="botao-solicitar-estudantes"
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

      {estudanteAvaliacoes && (
        <div
          className="fundo-modal-avaliacoes"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) fecharAvaliacoes();
          }}
        >
          <section
            className="modal-avaliacoes-estudantes"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-modal-avaliacoes"
          >
            <header className="cabecalho-modal-avaliacoes">
              <div>
                <span className="etiqueta-modal-avaliacoes">CONECTA EDU</span>
                <h2 id="titulo-modal-avaliacoes">
                  Avaliações de {estudanteAvaliacoes.nome || "estudante"}
                </h2>
                <p>Confira as notas e os comentários recebidos.</p>
              </div>

              <button
                type="button"
                className="botao-fechar-modal-avaliacoes"
                onClick={fecharAvaliacoes}
                aria-label="Fechar avaliações"
              >
                ×
              </button>
            </header>

            <div className="conteudo-modal-avaliacoes">
              {carregandoAvaliacoes ? (
                <div className="estado-estudantes">
                  <span className="indicador-carregamento-estudantes" />
                  <p>Carregando avaliações...</p>
                </div>
              ) : erroAvaliacoes ? (
                <div className="aviso-estudantes aviso-erro-estudantes" role="alert">
                  {erroAvaliacoes}
                </div>
              ) : avaliacoes.length === 0 ? (
                <div className="vazio-avaliacoes-estudantes">
                  <span aria-hidden="true">☆</span>
                  <h3>Nenhuma avaliação recebida</h3>
                  <p>Este estudante ainda não possui avaliações para exibir.</p>
                </div>
              ) : (
                <div className="lista-avaliacoes-estudantes">
                  {avaliacoes.map((avaliacao) => (
                    <article
                      className="item-avaliacao-estudante"
                      key={avaliacao.id}
                    >
                      <div className="topo-item-avaliacao">
                        <strong>
                          {avaliacao.nota} / 5 <span aria-hidden="true">★</span>
                        </strong>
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

            <footer className="rodape-modal-avaliacoes">
              <button
                type="button"
                className="botao-fechar-avaliacoes"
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