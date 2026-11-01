
import { useEffect, useState } from "react";
import { apiUrl } from "../services/api.js";
import "../styles-mobile/perfilMobile.css";

export default function PerfilMobile({
  usuario,
  onInicio,
  onSair,
  onUsuarioAtualizado
}) {
  const [formulario, setFormulario] = useState({
    telefone: "",
    instituicao: "",
    curso: "",
    fotoPerfil: "",
    biografia: ""
  });

  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    setFormulario({
      telefone: usuario?.telefone || "",
      instituicao: usuario?.instituicao || "",
      curso: usuario?.curso || "",
      fotoPerfil: usuario?.fotoPerfil || "",
      biografia: usuario?.biografia || ""
    });
  }, [usuario]);

  function atualizarCampo(event) {
    const { name, value } = event.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));

    setMensagem("");
    setErro("");
  }

  async function salvarPerfil(event) {
    event.preventDefault();

    if (carregando) return;

    if (!usuario?.id) {
      setErro("Não foi possível identificar o usuário.");
      return;
    }

    setCarregando(true);
    setMensagem("");
    setErro("");

    try {
      const resposta = await fetch(
        apiUrl(`/api/usuarios/${usuario.id}/perfil`),
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formulario)
        }
      );

      const dados = await resposta.json().catch(() => null);

      if (!resposta.ok) {
        throw new Error(
          dados?.mensagem ||
          dados?.message ||
          dados?.erro ||
          `Erro ao atualizar perfil (${resposta.status}).`
        );
      }

      onUsuarioAtualizado?.(dados);
      setMensagem("Perfil atualizado com sucesso!");

    } catch (erro) {
      console.error("Erro ao atualizar perfil:", erro);
      setErro(erro.message || "Não foi possível atualizar o perfil.");

    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="perfil-mobile-container">
      <header className="perfil-mobile-header">
        <div className="perfil-mobile-header-titulo">
          <span> CONECTA EDU </span>
          <h1>Meu perfil</h1>
        </div>

        <div className="perfil-mobile-header-acoes">
          <button
            type="button"
            className="perfil-mobile-voltar"
            onClick={onInicio}
          >
            ← Início
          </button>

          <button
            type="button"
            className="perfil-mobile-sair"
            onClick={onSair}
          >
            Sair
          </button>
        </div>
      </header>

      <section className="perfil-mobile-conteudo">
        <div className="perfil-mobile-introducao">
          <h2>Suas informações</h2>
          <p>
            Visualize e atualize suas informações pessoais.
          </p>
        </div>

        <div className="perfil-mobile-identificacao">
          <div className="perfil-mobile-avatar">
            {formulario.fotoPerfil ? (
              <img
                src={formulario.fotoPerfil}
                alt="Foto de perfil"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <span>
                {usuario?.nome?.charAt(0)?.toUpperCase() || "U"}
              </span>
            )}
          </div>

          <div className="perfil-mobile-dados-usuario">
            <h3>{usuario?.nome || "Usuário"}</h3>
            <p>{usuario?.email || "E-mail não informado"}</p>
          </div>
        </div>

        <form
          className="perfil-mobile-formulario"
          onSubmit={salvarPerfil}
        >
          <div className="perfil-mobile-campo">
            <label htmlFor="perfil-mobile-telefone">
              Telefone
            </label>

            <input
              id="perfil-mobile-telefone"
              name="telefone"
              type="tel"
              maxLength={20}
              value={formulario.telefone}
              onChange={atualizarCampo}
              placeholder="Informe seu telefone"
            />
          </div>

          <div className="perfil-mobile-campo">
            <label htmlFor="perfil-mobile-instituicao">
              Instituição
            </label>

            <input
              id="perfil-mobile-instituicao"
              name="instituicao"
              type="text"
              maxLength={150}
              value={formulario.instituicao}
              onChange={atualizarCampo}
              placeholder="Ex.: IFAL"
            />
          </div>

          <div className="perfil-mobile-campo">
            <label htmlFor="perfil-mobile-curso">
              Curso
            </label>

            <input
              id="perfil-mobile-curso"
              name="curso"
              type="text"
              maxLength={120}
              value={formulario.curso}
              onChange={atualizarCampo}
              placeholder="Informe seu curso"
            />
          </div>

          <div className="perfil-mobile-campo">
            <label htmlFor="perfil-mobile-foto">
              Foto de perfil (URL)
            </label>

            <input
              id="perfil-mobile-foto"
              name="fotoPerfil"
              type="url"
              maxLength={255}
              value={formulario.fotoPerfil}
              onChange={atualizarCampo}
              placeholder="https://exemplo.com/foto.jpg"
            />
          </div>

          <div className="perfil-mobile-campo">
            <label htmlFor="perfil-mobile-biografia">
              Biografia
            </label>

            <textarea
              id="perfil-mobile-biografia"
              name="biografia"
              rows={5}
              value={formulario.biografia}
              onChange={atualizarCampo}
              placeholder="Conte um pouco sobre você..."
            />
          </div>

          {mensagem && (
            <p
              className="perfil-mobile-sucesso"
              role="status"
            >
              {mensagem}
            </p>
          )}

          {erro && (
            <p
              className="perfil-mobile-erro"
              role="alert"
            >
              {erro}
            </p>
          )}

          <button
            className="perfil-mobile-salvar"
            type="submit"
            disabled={carregando}
          >
            {carregando ? "Salvando..." : "Salvar alterações"}
          </button>
        </form>
      </section>
    </main>
  );
}
