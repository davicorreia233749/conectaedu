import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles-mobile/avaliacoesMobile.css";
import { apiUrl } from "../services/api.js";

async function requisicao(url, opcoes = {}) {
  const resposta = await fetch(apiUrl(url), {
    ...opcoes,
    headers: {
      "Content-Type": "application/json",
      ...opcoes.headers,
    },
  });

  if (!resposta.ok) {
    const mensagem = await resposta.text();
    throw new Error(mensagem || `Erro HTTP ${resposta.status}`);
  }

  if (resposta.status === 204) return null;

  const texto = await resposta.text();
  return texto ? JSON.parse(texto) : null;
}

function dataLegivel(data) {
  if (!data) return "Data não informada";

  const valor = new Date(data);

  return Number.isNaN(valor.getTime())
    ? "Data não informada"
    : valor.toLocaleDateString("pt-BR");
}

export default function AvaliacoesMobile({ usuario, onInicio, onSair }) {
  const usuarioId = Number(usuario?.id);

  const [avaliacoes, setAvaliacoes] = useState([]);
  const [conexoes, setConexoes] = useState([]);
  const [avaliacoesFeitas, setAvaliacoesFeitas] = useState([]);

  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);

  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const [conexaoSelecionada, setConexaoSelecionada] = useState(null);
  const [nota, setNota] = useState("5");
  const [comentario, setComentario] = useState("");

  const carregarDados = useCallback(async () => {
    if (!usuarioId) {
      setErro("Não foi possível identificar o usuário conectado.");
      setCarregando(false);
      return;
    }

    setCarregando(true);
    setErro("");

    try {
      const [recebidas, listaConexoes, feitas] = await Promise.all([
        requisicao(`/api/avaliacoes/recebidas/${usuarioId}`),
        requisicao(`/api/conexoes/participante/${usuarioId}`),
        requisicao(`/api/avaliacoes/avaliador/${usuarioId}`),
      ]);

      setAvaliacoes(Array.isArray(recebidas) ? recebidas : []);
      setConexoes(Array.isArray(listaConexoes) ? listaConexoes : []);
      setAvaliacoesFeitas(Array.isArray(feitas) ? feitas : []);
    } catch (e) {
      console.error("Erro ao carregar avaliações:", e);
      setErro(
        "Não foi possível carregar as avaliações. Tente atualizar a página."
      );
    } finally {
      setCarregando(false);
    }
  }, [usuarioId]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const atendimentosParaAvaliar = useMemo(() => {
    return conexoes.filter((conexao) => {
      const solicitanteId = Number(conexao.pedido?.usuario?.id);
      const status = String(conexao.status || "").toUpperCase();

      const jaAvaliou = avaliacoesFeitas.some(
        (avaliacao) =>
          Number(avaliacao.conexao?.id) === Number(conexao.id)
      );

      return (
        solicitanteId === usuarioId &&
        status === "CONCLUIDA" &&
        !jaAvaliou
      );
    });
  }, [conexoes, avaliacoesFeitas, usuarioId]);

  async function enviarAvaliacao(e) {
    e.preventDefault();

    if (!conexaoSelecionada || enviando) return;

    setErro("");
    setSucesso("");
    setEnviando(true);

    try {
      await requisicao("/api/avaliacoes", {
        method: "POST",
        body: JSON.stringify({
          conexao: { id: conexaoSelecionada.id },
          avaliador: { id: usuarioId },
          nota: Number(nota),
          comentario: comentario.trim(),
        }),
      });

      setConexaoSelecionada(null);
      setNota("5");
      setComentario("");
      setSucesso("Avaliação enviada com sucesso.");

      await carregarDados();
    } catch (e) {
      console.error("Erro ao enviar avaliação:", e);
      setErro(e.message || "Não foi possível enviar a avaliação.");
    } finally {
      setEnviando(false);
    }
  }

  function fecharFormulario() {
    if (!enviando) {
      setConexaoSelecionada(null);
    }
  }

  return (
    <main className="avaliacao-mobile">
      <header className="avaliacao-mobile-header">
        <div className="avaliacao-mobile-topo">
          <div className="avaliacao-mobile-titulo">
            <span className="avaliacao-etiqueta">CONECTA EDU</span>
            <h1>Avaliações</h1>
            <p>
              Consulte as avaliações recebidas e avalie os atendimentos que
              você concluiu.
            </p>
          </div>

          <button
            className="avaliacao-mobile-atualizar"
            type="button"
            onClick={carregarDados}
            disabled={carregando}
            aria-label="Atualizar avaliações"
          >
            <span aria-hidden="true">↻</span>
            {carregando ? "Atualizando..." : "Atualizar"}
          </button>
        </div>

        <nav className="avaliacao-mobile-navegacao">
          {onInicio && (
            <button type="button" onClick={onInicio}>
              <span aria-hidden="true">⌂</span>
              Início
            </button>
          )}

          {onSair && (
            <button type="button" onClick={onSair}>
              <span aria-hidden="true">↪</span>
              Sair
            </button>
          )}
        </nav>
      </header>

      {erro && (
        <div
          className="avaliacao-mensagem avaliacao-erro"
          role="alert"
        >
          {erro}
        </div>
      )}

      {sucesso && (
        <div
          className="avaliacao-mensagem avaliacao-sucesso"
          role="status"
        >
          {sucesso}
        </div>
      )}

      <section className="avaliacao-secao">
        <div className="avaliacao-secao-cabecalho">
          <div>
            <h2>Avaliações recebidas</h2>
            <p>Veja o retorno dos estudantes que você ajudou.</p>
          </div>

          <span className="avaliacao-contador">
            {avaliacoes.length}
          </span>
        </div>

        {carregando ? (
          <div className="avaliacao-vazio">
            Carregando avaliações...
          </div>
        ) : avaliacoes.length === 0 ? (
          <div className="avaliacao-vazio">
            Você ainda não recebeu avaliações.
          </div>
        ) : (
          <div className="avaliacao-lista">
            {avaliacoes.map((avaliacao) => {
              const notaSegura = Math.min(
                5,
                Math.max(0, Number(avaliacao.nota) || 0)
              );

              return (
                <article
                  className="avaliacao-card"
                  key={avaliacao.id}
                >
                  <div className="avaliacao-card-topo">
                    <strong>
                      {avaliacao.avaliador?.nome || "Estudante"}
                    </strong>

                    <span
                      className="avaliacao-estrelas"
                      aria-label={`Nota ${notaSegura} de 5`}
                    >
                      {"★".repeat(notaSegura)}
                      {"☆".repeat(5 - notaSegura)}
                    </span>
                  </div>

                  <p>
                    {avaliacao.comentario ||
                      "Nenhum comentário informado."}
                  </p>

                  <small>
                    {dataLegivel(avaliacao.dataAvaliacao)}
                  </small>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="avaliacao-secao">
        <div className="avaliacao-secao-cabecalho">
          <div>
            <h2>Atendimentos para avaliar</h2>
            <p>
              Você pode avaliar cada atendimento concluído uma única vez.
            </p>
          </div>

          <span className="avaliacao-contador">
            {atendimentosParaAvaliar.length}
          </span>
        </div>

        {carregando ? (
          <div className="avaliacao-vazio">
            Verificando atendimentos...
          </div>
        ) : atendimentosParaAvaliar.length === 0 ? (
          <div className="avaliacao-vazio">
            Você não possui atendimentos pendentes de avaliação.
          </div>
        ) : (
          <div className="avaliacao-lista">
            {atendimentosParaAvaliar.map((conexao) => (
              <article
                className="avaliacao-card avaliacao-pendente-card"
                key={conexao.id}
              >
                <div>
                  <span className="avaliacao-identificador">
                    ATENDIMENTO CONCLUÍDO
                  </span>

                  <strong className="avaliacao-nome-ajudante">
                    {conexao.usuarioAjudante?.nome || "Estudante"}
                  </strong>

                  <p>
                    Compartilhe sua experiência com este atendimento.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setConexaoSelecionada(conexao)}
                >
                  Avaliar atendimento
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {conexaoSelecionada && (
        <div
          className="avaliacao-modal"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !enviando) {
              fecharFormulario();
            }
          }}
        >
          <form
            className="avaliacao-formulario"
            onSubmit={enviarAvaliacao}
          >
            <div className="avaliacao-formulario-cabecalho">
              <div>
                <span className="avaliacao-etiqueta-modal">
                  CONECTA EDU
                </span>

                <h2>Avaliar atendimento</h2>
              </div>

              <button
                className="avaliacao-fechar"
                type="button"
                onClick={fecharFormulario}
                disabled={enviando}
                aria-label="Fechar formulário"
              >
                ×
              </button>
            </div>

            <p className="avaliacao-monitor">
              Estudante:{" "}
              <strong>
                {conexaoSelecionada.usuarioAjudante?.nome || "Estudante"}
              </strong>
            </p>

            <label htmlFor="nota-avaliacao-mobile">Nota</label>

            <select
              id="nota-avaliacao-mobile"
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

            <label htmlFor="comentario-avaliacao-mobile">
              Comentário
            </label>

            <textarea
              id="comentario-avaliacao-mobile"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Conte como foi sua experiência..."
              rows={4}
              maxLength={1000}
            />

            <div className="avaliacao-formulario-acoes">
              <button type="submit" disabled={enviando}>
                {enviando ? "Enviando..." : "Enviar avaliação"}
              </button>

              <button
                className="avaliacao-botao-cancelar"
                type="button"
                onClick={fecharFormulario}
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