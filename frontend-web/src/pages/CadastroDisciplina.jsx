
import { useEffect, useState } from "react";
import "../styles/disciplinas.css";
import { apiUrl } from "../services/api.js";

function CadastroDisciplina({
  usuario,
  disciplinas = [],
  carregandoDisciplinas,
  erroDisciplinas,
  onAtualizar,
  onInicio,
  onAbrirEstudantes,
  onSair,
}) {
  const [secao, setSecao] = useState("inicio");

  const [catalogo, setCatalogo] = useState([]);
  const [carregandoCatalogo, setCarregandoCatalogo] = useState(true);
  const [disciplinaId, setDisciplinaId] = useState("");
  const [tipo, setTipo] = useState("");
  const [nivel, setNivel] = useState("");
  const [descricao, setDescricao] = useState("");

  const [editandoId, setEditandoId] = useState(null);
  const [tipoEdicao, setTipoEdicao] = useState("");
  const [nivelEdicao, setNivelEdicao] = useState("");
  const [descricaoEdicao, setDescricaoEdicao] = useState("");

  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    let cancelado = false;

    async function carregarCatalogo() {
      try {
        setCarregandoCatalogo(true);

        const resposta = await fetch(apiUrl("/api/disciplinas"));

        if (!resposta.ok) {
          throw new Error("Não foi possível carregar as disciplinas.");
        }

        const dados = await resposta.json();

        if (!Array.isArray(dados)) {
          throw new Error("O catálogo retornou um formato inesperado.");
        }

        if (!cancelado) {
          setCatalogo(dados);
        }
      } catch (error) {
        if (!cancelado) {
          setErro(error.message || "Erro ao carregar as disciplinas.");
        }
      } finally {
        if (!cancelado) {
          setCarregandoCatalogo(false);
        }
      }
    }

    carregarCatalogo();

    return () => {
      cancelado = true;
    };
  }, []);

  function voltarSecao() {
    setSecao("inicio");
    setErro("");
    setMensagem("");
    setEditandoId(null);
  }

  function rotuloNivel(valor) {
    const niveis = {
      BASICO: "Básico",
      INTERMEDIARIO: "Intermediário",
      AVANCADO: "Avançado",
    };

    return niveis[valor] ?? valor ?? "Não informado";
  }

  function obterIdVinculo(item) {
    return item.idVinculo ?? item.id;
  }

  function obterNomeDisciplina(item) {
    return item.nome ?? item.disciplina?.nome ?? "Disciplina";
  }

  function obterIdDisciplina(item) {
    return item.disciplinaId ?? item.disciplina?.id ?? item.idDisciplina;
  }

  async function atualizarLista() {
    if (onAtualizar) {
      await onAtualizar();
    }
  }

  async function cadastrarDisciplina(event) {
    event.preventDefault();
    setMensagem("");
    setErro("");

    if (!usuario?.id) {
      setErro("Não foi possível identificar o usuário. Entre novamente.");
      return;
    }

    if (!disciplinaId || !tipo || !nivel) {
      setErro("Preencha todos os campos obrigatórios.");
      return;
    }

    const duplicada = disciplinas.some(
      (item) =>
        Number(obterIdDisciplina(item)) === Number(disciplinaId) &&
        item.tipo === tipo
    );

    if (duplicada) {
      setErro("Você já cadastrou essa disciplina com esse tipo.");
      return;
    }

    try {
      setSalvando(true);

      const resposta = await fetch(apiUrl("/api/usuario-disciplinas"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuario: { id: usuario.id },
          disciplina: { id: Number(disciplinaId) },
          tipo,
          nivel,
          descricaoExperiencia: descricao.trim(),
        }),
      });

      if (!resposta.ok) {
        const texto = await resposta.text();

        throw new Error(
          texto ||
          `Não foi possível cadastrar a disciplina (erro ${resposta.status}).`
        );
      }

      setMensagem("Disciplina cadastrada com sucesso!");
      setDisciplinaId("");
      setTipo("");
      setNivel("");
      setDescricao("");

      await atualizarLista();
    } catch (error) {
      setErro(error.message || "Erro ao cadastrar a disciplina.");
    } finally {
      setSalvando(false);
    }
  }

  function iniciarEdicao(item) {
    setEditandoId(obterIdVinculo(item));
    setTipoEdicao(item.tipo || "");
    setNivelEdicao(item.nivel || "");
    setDescricaoEdicao(item.descricaoExperiencia || "");
    setErro("");
    setMensagem("");
  }

  async function salvarEdicao(event, item) {
    event.preventDefault();
    setErro("");
    setMensagem("");

    if (!tipoEdicao || !usuario?.id) {
      setErro("Preencha os campos obrigatórios.");
      return;
    }

    try {
      setSalvando(true);

      const resposta = await fetch(
        apiUrl(`/api/usuario-disciplinas/${obterIdVinculo(item)}`),
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            usuario: { id: usuario.id },
            tipo: tipoEdicao,
            nivel: nivelEdicao || null,
            descricaoExperiencia: descricaoEdicao.trim(),
          }),
        }
      );

      if (!resposta.ok) {
        const texto = await resposta.text();
        throw new Error(
          texto || `Erro ao atualizar disciplina (${resposta.status}).`
        );
      }

      setEditandoId(null);
      setMensagem("Disciplina atualizada com sucesso!");

      await atualizarLista();
    } catch (error) {
      setErro(error.message || "Não foi possível atualizar a disciplina.");
    } finally {
      setSalvando(false);
    }
  }

  async function alterarAtendimento(item) {
    setErro("");
    setMensagem("");

    const ativo = !Boolean(item.atendimentoAtivo);

    try {
      setSalvando(true);

      const resposta = await fetch(
        apiUrl(
          `/api/usuario-disciplinas/${obterIdVinculo(item)}/atendimento?usuarioId=${usuario.id}&ativo=${ativo}`
        ),
        {
          method: "PATCH",
        }
      );

      if (!resposta.ok) {
        const texto = await resposta.text();
        throw new Error(
          texto || `Erro ao alterar atendimento (${resposta.status}).`
        );
      }

      setMensagem(
        ativo
          ? "Atendimento reativado com sucesso!"
          : "Atendimento desativado com sucesso!"
      );

      await atualizarLista();
    } catch (error) {
      setErro(error.message || "Não foi possível alterar o atendimento.");
    } finally {
      setSalvando(false);
    }
  }

  async function removerDisciplina(item) {
    const confirmar = window.confirm(
      `Deseja realmente remover ${obterNomeDisciplina(item)} da sua lista?`
    );

    if (!confirmar) return;

    setErro("");
    setMensagem("");

    try {
      setSalvando(true);

      const resposta = await fetch(
        apiUrl(
          `/api/usuario-disciplinas/${obterIdVinculo(item)}?usuarioId=${usuario.id}`
        ),
        {
          method: "DELETE",
        }
      );

      if (!resposta.ok) {
        const texto = await resposta.text();
        throw new Error(
          texto || `Erro ao remover disciplina (${resposta.status}).`
        );
      }

      if (editandoId === obterIdVinculo(item)) {
        setEditandoId(null);
      }

      setMensagem("Disciplina removida da sua lista.");

      await atualizarLista();
    } catch (error) {
      setErro(error.message || "Não foi possível remover a disciplina.");
    } finally {
      setSalvando(false);
    }
  }

  function renderizarLista(lista, textoVazio, precisaAjuda = false) {
    if (carregandoDisciplinas) {
      return (
        <p className="mensagem-vazia">Carregando disciplinas...</p>
      );
    }

    if (lista.length === 0) {
      return <p className="mensagem-vazia">{textoVazio}</p>;
    }

    return (
      <div className="lista-disciplinas">
        {lista.map((item) => {
          const idVinculo = obterIdVinculo(item);
          const editando = editandoId === idVinculo;
          const atendimentoAtivo =
            item.atendimentoAtivo !== false;

          return (
            <article
              className="cartao-disciplina"
              key={idVinculo ?? `${obterIdDisciplina(item)}-${item.tipo}`}
            >
              <div className="cartao-disciplina-conteudo">
                <h3>{obterNomeDisciplina(item)}</h3>

                <p>Nível: {rotuloNivel(item.nivel)}</p>

                {item.descricaoExperiencia && (
                  <p>{item.descricaoExperiencia}</p>
                )}

                {!precisaAjuda && (
                  <p>
                    Atendimento:{" "}
                    <strong>
                      {atendimentoAtivo ? "Ativo" : "Desativado"}
                    </strong>
                  </p>
                )}

                {editando ? (
                  <form
                    className="formulario-disciplina"
                    onSubmit={(event) => salvarEdicao(event, item)}
                  >
                    <div className="campo-formulario">
                      <label>Tipo de vínculo</label>
                      <select
                        value={tipoEdicao}
                        onChange={(event) =>
                          setTipoEdicao(event.target.value)
                        }
                        required
                        disabled={salvando}
                      >
                        <option value="PRECISA_AJUDA">
                          Quero aprender
                        </option>
                        <option value="OFERECE_AJUDA">
                          Posso ensinar
                        </option>
                      </select>
                    </div>

                    <div className="campo-formulario">
                      <label>Nível de conhecimento</label>
                      <select
                        value={nivelEdicao}
                        onChange={(event) =>
                          setNivelEdicao(event.target.value)
                        }
                        disabled={salvando}
                      >
                        <option value="">Selecione o nível</option>
                        <option value="BASICO">Básico</option>
                        <option value="INTERMEDIARIO">
                          Intermediário
                        </option>
                        <option value="AVANCADO">Avançado</option>
                      </select>
                    </div>

                    <div className="campo-formulario">
                      <label>Descrição</label>
                      <textarea
                        rows={4}
                        value={descricaoEdicao}
                        onChange={(event) =>
                          setDescricaoEdicao(event.target.value)
                        }
                        placeholder="Conte sobre sua experiência ou suas dúvidas."
                        disabled={salvando}
                      />
                    </div>

                    <button
                      className="botao-principal"
                      type="submit"
                      disabled={salvando}
                    >
                      {salvando ? "Salvando..." : "Salvar alterações"}
                    </button>

                    <button
                      className="botao-principal"
                      type="button"
                      onClick={() => setEditandoId(null)}
                      disabled={salvando}
                    >
                      Cancelar
                    </button>
                  </form>
                ) : (
                  <>
                    {precisaAjuda && (
                      <button
                        className="botao-principal"
                        type="button"
                        onClick={() => onAbrirEstudantes?.(item)}
                      >
                        Procurar estudantes disponíveis
                      </button>
                    )}

                    <div className="acoes-disciplina">
                      <button
                        className="botao-principal"
                        type="button"
                        onClick={() => iniciarEdicao(item)}
                        disabled={salvando}
                      >
                        Editar
                      </button>

                      {!precisaAjuda && (
                        <button
                          className="botao-principal"
                          type="button"
                          onClick={() => alterarAtendimento(item)}
                          disabled={salvando}
                        >
                          {atendimentoAtivo
                            ? "Desativar atendimento"
                            : "Reativar atendimento"}
                        </button>
                      )}

                      <button
                        className="botao-principal"
                        type="button"
                        onClick={() => removerDisciplina(item)}
                        disabled={salvando}
                      >
                        Remover
                      </button>
                    </div>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  const precisoAprender = disciplinas.filter(
    (item) => item.tipo === "PRECISA_AJUDA"
  );

  const possoEnsinar = disciplinas.filter(
    (item) => item.tipo === "OFERECE_AJUDA"
  );

  return (
    <main className="painel-aluno">
      <header className="painel-cabecalho">
        <div className="painel-cabecalho-conteudo">
          <p className="painel-saudacao">CONECTA EDU</p>
          <h1>Minhas disciplinas</h1>
          <p className="painel-descricao">
            Organize as matérias que deseja aprender e aquelas que pode ensinar.
          </p>
        </div>

        <button
          className="botao-sair"
          type="button"
          onClick={onSair}
        >
          Sair da conta
        </button>
      </header>

      {mensagem && (
        <p className="mensagem-sucesso" role="status">
          {mensagem}
        </p>
      )}

      {erro && (
        <p className="mensagem-erro" role="alert">
          {erro}
        </p>
      )}

      {secao === "inicio" && (
        <>
          <button
            className="botao-principal"
            type="button"
            onClick={onInicio}
          >
            ← Voltar ao painel
          </button>

          <section className="secao-disciplinas">
            <div className="titulo-secao">
              <h2>Por onde deseja começar?</h2>
              <p>Escolha o que deseja fazer em suas disciplinas.</p>
            </div>

            <div className="lista-disciplinas">
              <article className="cartao-disciplina">
                <div className="cartao-disciplina-conteudo">
                  <h3>Cadastrar disciplinas</h3>
                  <p>
                    Adicione novas matérias e informe se deseja aprender
                    ou se pode ajudar outros estudantes.
                  </p>

                  <button
                    className="botao-principal"
                    type="button"
                    onClick={() => {
                      setSecao("cadastrar");
                      setErro("");
                      setMensagem("");
                    }}
                  >
                    Cadastrar disciplinas
                  </button>
                </div>
              </article>

              <article className="cartao-disciplina">
                <div className="cartao-disciplina-conteudo">
                  <h3>Quero aprender e posso ensinar</h3>
                  <p>
                    Consulte suas matérias cadastradas e procure estudantes
                    que possam ajudar você.
                  </p>

                  <button
                    className="botao-principal"
                    type="button"
                    onClick={async () => {
                      setSecao("gerenciar");
                      setErro("");
                      setMensagem("");
                      await atualizarLista();
                    }}
                  >
                    Ver minhas disciplinas
                  </button>
                </div>
              </article>
            </div>
          </section>
        </>
      )}

      {secao !== "inicio" && (
        <button
          className="botao-principal"
          type="button"
          onClick={voltarSecao}
        >
          ← Voltar
        </button>
      )}

      {secao === "cadastrar" && (
        <section className="secao-disciplinas">
          <div className="titulo-secao">
            <h2>Cadastrar disciplinas</h2>
            <p>
              Escolha a matéria e indique se precisa ou pode oferecer ajuda.
            </p>
          </div>

          <form
            className="formulario-disciplina"
            onSubmit={cadastrarDisciplina}
          >
            <div className="campo-formulario">
              <label htmlFor="disciplinaId">Disciplina</label>
              <select
                id="disciplinaId"
                value={disciplinaId}
                onChange={(event) => setDisciplinaId(event.target.value)}
                required
                disabled={carregandoCatalogo || salvando}
              >
                <option value="">
                  {carregandoCatalogo
                    ? "Carregando disciplinas..."
                    : "Selecione a disciplina"}
                </option>

                {catalogo.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="campo-formulario">
              <label htmlFor="tipo">O que você deseja?</label>
              <select
                id="tipo"
                value={tipo}
                onChange={(event) => setTipo(event.target.value)}
                required
                disabled={salvando}
              >
                <option value="">Selecione uma opção</option>
                <option value="PRECISA_AJUDA">Quero aprender</option>
                <option value="OFERECE_AJUDA">Posso ensinar</option>
              </select>
            </div>

            <div className="campo-formulario">
              <label htmlFor="nivel">Nível de conhecimento</label>
              <select
                id="nivel"
                value={nivel}
                onChange={(event) => setNivel(event.target.value)}
                required
                disabled={salvando}
              >
                <option value="">Selecione o nível</option>
                <option value="BASICO">Básico</option>
                <option value="INTERMEDIARIO">Intermediário</option>
                <option value="AVANCADO">Avançado</option>
              </select>
            </div>

            <div className="campo-formulario">
              <label htmlFor="descricaoExperiencia">
                Descrição (opcional)
              </label>
              <textarea
                id="descricaoExperiencia"
                value={descricao}
                onChange={(event) => setDescricao(event.target.value)}
                placeholder="Conte sobre sua experiência ou suas dúvidas."
                rows={4}
                disabled={salvando}
              />
            </div>

            <button
              className="botao-principal"
              type="submit"
              disabled={salvando || carregandoCatalogo}
            >
              {salvando ? "Salvando..." : "Cadastrar disciplina"}
            </button>
          </form>
        </section>
      )}

      {secao === "gerenciar" && (
        <>
          <section className="secao-disciplinas">
            <div className="titulo-secao">
              <h2>Quero aprender</h2>
              <p>
                Matérias em que você precisa de ajuda de outros estudantes.
              </p>
            </div>

            {erroDisciplinas && (
              <p className="mensagem-erro" role="alert">
                {erroDisciplinas}
              </p>
            )}

            {renderizarLista(
              precisoAprender,
              "Você ainda não cadastrou matérias em que precisa de ajuda.",
              true
            )}
          </section>

          <section className="secao-disciplinas">
            <div className="titulo-secao">
              <h2>Posso ensinar</h2>
              <p>
                Matérias em que você pode compartilhar seu conhecimento.
              </p>
            </div>

            {renderizarLista(
              possoEnsinar,
              "Você ainda não cadastrou matérias que pode ensinar."
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default CadastroDisciplina;
