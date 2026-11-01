
import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles-mobile/pedidosMobile.css";
import { apiUrl } from "../services/api.js";

const API = "/api";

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

function nomeDisciplina(disciplina) {
  if (!disciplina) return "Disciplina não informada";
  if (typeof disciplina === "string") return disciplina;

  return disciplina.nome || "Disciplina não informada";
}

function statusDoPedido(pedido, conexao) {
  const statusConexao = String(conexao?.status ?? "").toUpperCase();
  const statusPedido = String(pedido?.status ?? "").toUpperCase();

  if (
    statusConexao === "CONCLUIDA" ||
    statusPedido === "CONCLUIDO"
  ) {
    return "CONCLUIDO";
  }

  if (
    statusConexao === "CANCELADA" ||
    statusPedido === "CANCELADO"
  ) {
    return "CANCELADO";
  }

  if (statusConexao === "RECUSADA") return "RECUSADO";

  if (
    statusConexao === "ACEITA" ||
    statusPedido === "EM_ATENDIMENTO"
  ) {
    return "EM_ATENDIMENTO";
  }

  return "ABERTO";
}

const STATUS_LABEL = {
  ABERTO: "Aguardando resposta",
  EM_ATENDIMENTO: "Em atendimento",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
  RECUSADO: "Recusado",
};

export default function PedidosAjudaMobile({
  usuario,
  onInicio,
  onSair,
  onAbrirChat,
  onAbrirAvaliacoes,
}) {
  const usuarioId = Number(usuario?.id);

  const [pedidos, setPedidos] = useState([]);
  const [conexoes, setConexoes] = useState([]);
  const [avaliacoesFeitas, setAvaliacoesFeitas] = useState([]);

  const [aba, setAba] = useState("ENVIADOS");
  const [filtro, setFiltro] = useState("TODOS");

  const [carregando, setCarregando] = useState(true);
  const [operacaoId, setOperacaoId] = useState(null);

  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  // CARREGAR PEDIDOS, CONEXÕES E AVALIAÇÕES
  const carregarDados = useCallback(async () => {
    if (!usuarioId) {
      setErro("Não foi possível identificar o usuário conectado.");
      setCarregando(false);
      return;
    }

    setCarregando(true);
    setErro("");

    try {
      const [pedidosData, conexoesData, avaliacoesData] =
        await Promise.all([
          requisicao(`${API}/pedidos/usuario/${usuarioId}`),
          requisicao(`${API}/conexoes/participante/${usuarioId}`),
          requisicao(`${API}/avaliacoes/avaliador/${usuarioId}`),
        ]);

      setPedidos(Array.isArray(pedidosData) ? pedidosData : []);
      setConexoes(Array.isArray(conexoesData) ? conexoesData : []);
      setAvaliacoesFeitas(
        Array.isArray(avaliacoesData) ? avaliacoesData : []
      );
    } catch (e) {
      console.error("Erro ao carregar pedidos:", e);
      setErro(
        "Não foi possível carregar os pedidos. Tente atualizar a página."
      );
    } finally {
      setCarregando(false);
    }
  }, [usuarioId]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  // PEDIDOS ENVIADOS
  const meusPedidosBase = useMemo(() => {
    return pedidos
      .filter(
        (pedido) => Number(pedido.usuario?.id) === usuarioId
      )
      .map((pedido) => {
        const conexao = conexoes.find(
          (item) =>
            Number(item.pedido?.id ?? item.pedidoId) ===
            Number(pedido.id)
        );

        const status = statusDoPedido(pedido, conexao);

        const jaAvaliou = Boolean(
          conexao &&
          avaliacoesFeitas.some(
            (avaliacao) =>
              Number(avaliacao.conexao?.id) === Number(conexao.id)
          )
        );

        return {
          ...pedido,
          conexao,
          statusExibido: status,
          jaAvaliou,
        };
      })
      .sort(
        (a, b) =>
          new Date(b.dataPedido ?? 0) -
          new Date(a.dataPedido ?? 0)
      );
  }, [pedidos, conexoes, avaliacoesFeitas, usuarioId]);

  // PEDIDOS RECEBIDOS
  const pedidosRecebidosBase = useMemo(() => {
    return conexoes
      .filter(
        (conexao) =>
          Number(conexao.usuarioAjudante?.id) === usuarioId &&
          conexao.pedido
      )
      .map((conexao) => ({
        ...conexao.pedido,
        conexao,
        solicitante: conexao.pedido.usuario,
        statusExibido: statusDoPedido(
          conexao.pedido,
          conexao
        ),
      }))
      .sort(
        (a, b) =>
          new Date(
            b.conexao.dataConexao ??
            b.dataPedido ??
            0
          ) -
          new Date(
            a.conexao.dataConexao ??
            a.dataPedido ??
            0
          )
      );
  }, [conexoes, usuarioId]);

  // LISTA DA ABA ATUAL E FILTRO
  const listaAtual = useMemo(() => {
    const base =
      aba === "ENVIADOS"
        ? meusPedidosBase
        : pedidosRecebidosBase;

    return base.filter(
      (pedido) =>
        filtro === "TODOS" ||
        pedido.statusExibido === filtro
    );
  }, [
    aba,
    meusPedidosBase,
    pedidosRecebidosBase,
    filtro,
  ]);

  // CONTADORES
  const totais = useMemo(
    () => ({
      enviados: meusPedidosBase.length,
      recebidos: pedidosRecebidosBase.length,

      aguardando: pedidosRecebidosBase.filter(
        (pedido) => pedido.statusExibido === "ABERTO"
      ).length,

      andamento: [
        ...meusPedidosBase,
        ...pedidosRecebidosBase,
      ].filter(
        (pedido) => pedido.statusExibido === "EM_ATENDIMENTO"
      ).length,
    }),
    [meusPedidosBase, pedidosRecebidosBase]
  );

  // CANCELAR PEDIDO OU ATENDIMENTO
  async function cancelarPedido(pedidoId) {
    setErro("");
    setSucesso("");
    setOperacaoId(`pedido-${pedidoId}`);

    try {
      await requisicao(
        `${API}/pedidos/${pedidoId}/cancelar/${usuarioId}`,
        { method: "PUT" }
      );

      setSucesso("Pedido/atendimento cancelado com sucesso.");
      await carregarDados();
    } catch (e) {
      console.error("Erro ao cancelar pedido:", e);
      setErro(
        e.message || "Não foi possível cancelar o pedido."
      );
    } finally {
      setOperacaoId(null);
    }
  }

  // ACEITAR OU RECUSAR PEDIDO RECEBIDO
  async function responderPedido(conexaoId, status) {
    setErro("");
    setSucesso("");
    setOperacaoId(`conexao-${conexaoId}`);

    try {
      await requisicao(
        `${API}/conexoes/${conexaoId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );

      setSucesso(
        status === "ACEITA"
          ? "Pedido aceito! A conversa está disponível."
          : "Pedido recusado."
      );

      await carregarDados();
    } catch (e) {
      console.error("Erro ao responder pedido:", e);
      setErro(
        e.message || "Não foi possível responder ao pedido."
      );
    } finally {
      setOperacaoId(null);
    }
  }

  // CONCLUIR ATENDIMENTO
  async function concluirAtendimento(pedidoId) {
    setErro("");
    setSucesso("");
    setOperacaoId(`pedido-${pedidoId}`);

    try {
      await requisicao(
        `${API}/pedidos/${pedidoId}/concluir/${usuarioId}`,
        { method: "PUT" }
      );

      setSucesso("Atendimento concluído com sucesso.");
      await carregarDados();
    } catch (e) {
      console.error("Erro ao concluir atendimento:", e);
      setErro(
        e.message || "Não foi possível concluir o atendimento."
      );
    } finally {
      setOperacaoId(null);
    }
  }

  // ABRIR CONVERSA
  function abrirConversa(conexaoId) {
    if (!conexaoId) {
      setErro("Não foi possível localizar a conversa.");
      return;
    }

    onAbrirChat?.(conexaoId);
  }

  // TROCAR ABA
  function mudarAba(novaAba) {
    setAba(novaAba);
    setFiltro("TODOS");
    setErro("");
    setSucesso("");
  }

  return (
    <main className="pedidos-mobile">
      <header className="pedidos-mobile-cabecalho">
        <div className="pedidos-mobile-marca">
          <span className="pedidos-mobile-etiqueta">
            CONECTA EDU
          </span>

          <h1>Meus pedidos</h1>

          <p>
            Acompanhe suas solicitações e os pedidos de ajuda
            que recebeu.
          </p>
        </div>

        <div className="pedidos-mobile-cabecalho-acoes">
          <button
            type="button"
            className="pedidos-mobile-atualizar"
            onClick={carregarDados}
            disabled={carregando}
          >
            {carregando ? "Atualizando..." : "↻ Atualizar"}
          </button>

          {onInicio && (
            <button
              type="button"
              className="pedidos-mobile-botao-secundario"
              onClick={onInicio}
            >
              Início
            </button>
          )}

          {onSair && (
            <button
              type="button"
              className="pedidos-mobile-botao-secundario"
              onClick={onSair}
            >
              Sair
            </button>
          )}
        </div>
      </header>

      {erro && (
        <div
          className="pedidos-mobile-mensagem pedidos-mobile-erro"
          role="alert"
        >
          {erro}
        </div>
      )}

      {sucesso && (
        <div
          className="pedidos-mobile-mensagem pedidos-mobile-sucesso"
          role="status"
        >
          {sucesso}
        </div>
      )}

      <section className="pedidos-mobile-resumo">
        <article className="pedidos-mobile-resumo-card">
          <strong>{totais.enviados}</strong>
          <span>Enviados</span>
        </article>

        <article className="pedidos-mobile-resumo-card">
          <strong>{totais.recebidos}</strong>
          <span>Recebidos</span>
        </article>

        <article className="pedidos-mobile-resumo-card">
          <strong>{totais.aguardando}</strong>
          <span>Aguardando</span>
        </article>

        <article className="pedidos-mobile-resumo-card">
          <strong>{totais.andamento}</strong>
          <span>Em atendimento</span>
        </article>
      </section>

      <section className="pedidos-mobile-lista">
        <div className="pedidos-mobile-abas">
          <button
            type="button"
            className={
              aba === "ENVIADOS"
                ? "pedidos-mobile-aba ativa"
                : "pedidos-mobile-aba"
            }
            onClick={() => mudarAba("ENVIADOS")}
          >
            Enviados
            <span>{totais.enviados}</span>
          </button>

          <button
            type="button"
            className={
              aba === "RECEBIDOS"
                ? "pedidos-mobile-aba ativa"
                : "pedidos-mobile-aba"
            }
            onClick={() => mudarAba("RECEBIDOS")}
          >
            Recebidos
            <span>{totais.recebidos}</span>
          </button>
        </div>

        <div className="pedidos-mobile-lista-topo">
          <div>
            <h2>
              {aba === "ENVIADOS"
                ? "Solicitações realizadas"
                : "Solicitações recebidas"}
            </h2>

            <p>
              {aba === "ENVIADOS"
                ? "Pedidos que você enviou."
                : "Pedidos de estudantes que solicitaram sua ajuda."}
            </p>
          </div>

          <label className="pedidos-mobile-filtro">
            <span>Filtrar por status</span>

            <select
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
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
          <div className="pedidos-mobile-vazio">
            <p>Carregando pedidos...</p>
          </div>
        ) : listaAtual.length === 0 ? (
          <div className="pedidos-mobile-vazio">
            <span className="pedidos-mobile-vazio-icone">
              {filtro === "TODOS" ? "📚" : "🔎"}
            </span>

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
          <div className="pedidos-mobile-grade">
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
                recebido &&
                status === "EM_ATENDIMENTO";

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
                  className="pedidos-mobile-card"
                  key={`${recebido ? "recebido" : "enviado"}-${pedido.id}`}
                >
                  <div className="pedidos-mobile-card-topo">
                    <div>
                      <span className="pedidos-mobile-identificador">
                        PEDIDO #{pedido.id}
                      </span>

                      <h3>
                        {pedido.titulo || "Solicitação de ajuda"}
                      </h3>

                      <p className="pedidos-mobile-disciplina">
                        {nomeDisciplina(pedido.disciplina)}
                      </p>
                    </div>

                    <span
                      className={`pedidos-mobile-status pedidos-mobile-status-${String(
                        status
                      ).toLowerCase()}`}
                    >
                      {STATUS_LABEL[status] || status}
                    </span>
                  </div>

                  <p className="pedidos-mobile-descricao">
                    {pedido.descricao || "Sem descrição."}
                  </p>

                  <div className="pedidos-mobile-informacoes">
                    {recebido ? (
                      <>
                        <p>
                          <strong>Solicitado por:</strong>{" "}
                          {pedido.solicitante?.nome || "Estudante"}
                        </p>

                        <p>
                          <strong>Recebido em:</strong>{" "}
                          {dataLegivel(conexao?.dataConexao)}
                        </p>
                      </>
                    ) : (
                      <>
                        <p>
                          <strong>Enviado em:</strong>{" "}
                          {dataLegivel(pedido.dataPedido)}
                        </p>

                        {pedido.responsavel?.nome && (
                          <p>
                            <strong>Estudante:</strong>{" "}
                            {pedido.responsavel.nome}
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  <div className="pedidos-mobile-acoes">
                    {podeResponder && (
                      <>
                        <button
                          type="button"
                          className="pedidos-mobile-botao-principal"
                          disabled={ocupado}
                          onClick={() =>
                            responderPedido(conexao.id, "ACEITA")
                          }
                        >
                          {ocupado ? "Aguarde..." : "Aceitar pedido"}
                        </button>

                        <button
                          type="button"
                          className="pedidos-mobile-botao-secundario"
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
                        className="pedidos-mobile-botao-principal"
                        onClick={() => abrirConversa(conexao?.id)}
                      >
                        Abrir conversa
                      </button>
                    )}

                    {podeConcluir && (
                      <button
                        type="button"
                        className="pedidos-mobile-botao-principal"
                        disabled={ocupado}
                        onClick={() =>
                          concluirAtendimento(pedido.id)
                        }
                      >
                        {ocupado
                          ? "Aguarde..."
                          : "Concluir atendimento"}
                      </button>
                    )}

                    {podeCancelar && (
                      <button
                        type="button"
                        className="pedidos-mobile-botao-secundario"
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
                          className="pedidos-mobile-botao-principal"
                          onClick={onAbrirAvaliacoes}
                        >
                          Avaliar atendimento
                        </button>
                      )}

                    {status === "CONCLUIDO" &&
                      pedido.jaAvaliou && (
                        <span className="pedidos-mobile-avaliado">
                          Avaliação enviada
                        </span>
                      )}

                    {recebido && status === "RECUSADO" && (
                      <span className="pedidos-mobile-avaliado">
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
    </main>
  );
}
