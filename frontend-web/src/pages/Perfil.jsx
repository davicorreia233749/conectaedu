import { useEffect, useState } from "react";
import { apiUrl } from "../services/api.js";
import "../styles/perfil.css";

export default function Perfil({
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
  }

  async function salvarPerfil(event) {
    event.preventDefault();

    if (carregando) return;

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

      onUsuarioAtualizado(dados);

      setMensagem("Perfil atualizado com sucesso!");

    } catch (erro) {
      console.error("Erro ao atualizar perfil:", erro);
      setErro(erro.message || "Não foi possível atualizar o perfil.");

    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="perfil-container">

      <header className="perfil-header">
        <button
          type="button"
          onClick={onInicio}
        >
          Voltar ao início
        </button>

        <button
          type="button"
          onClick={onSair}
        >
          Sair
        </button>
      </header>

      <section className="perfil-conteudo">

        <h1>Meu perfil</h1>

        <p>
          Visualize e atualize suas informações pessoais.
        </p>

        <div className="perfil-identificacao">
          <div className="perfil-avatar">
            {formulario.fotoPerfil ? (
              <img
                src={formulario.fotoPerfil}
                alt="Foto de perfil"
              />
            ) : (
              <span>
                {usuario?.nome?.charAt(0)?.toUpperCase() || "U"}
              </span>
            )}
          </div>

          <div>
            <h2>{usuario?.nome}</h2>
            <p>{usuario?.email}</p>
          </div>
        </div>

        <form
          className="perfil-formulario"
          onSubmit={salvarPerfil}
        >

          <div className="perfil-campo">
            <label htmlFor="telefone">Telefone</label>
            <input
              id="telefone"
              name="telefone"
              type="tel"
              maxLength="20"
              value={formulario.telefone}
              onChange={atualizarCampo}
              placeholder="Informe seu telefone"
            />
          </div>

          <div className="perfil-campo">
            <label htmlFor="instituicao">Instituição</label>
            <input
              id="instituicao"
              name="instituicao"
              type="text"
              maxLength="150"
              value={formulario.instituicao}
              onChange={atualizarCampo}
              placeholder="Ex.: IFAL"
            />
          </div>

          <div className="perfil-campo">
            <label htmlFor="curso">Curso</label>
            <input
              id="curso"
              name="curso"
              type="text"
              maxLength="120"
              value={formulario.curso}
              onChange={atualizarCampo}
              placeholder="Informe seu curso"
            />
          </div>

          <div className="perfil-campo">
            <label htmlFor="fotoPerfil">
              Foto de perfil (URL)
            </label>
            <input
              id="fotoPerfil"
              name="fotoPerfil"
              type="url"
              maxLength="255"
              value={formulario.fotoPerfil}
              onChange={atualizarCampo}
              placeholder="https://exemplo.com/foto.jpg"
            />
          </div>

          <div className="perfil-campo">
            <label htmlFor="biografia">Biografia</label>
            <textarea
              id="biografia"
              name="biografia"
              rows="5"
              value={formulario.biografia}
              onChange={atualizarCampo}
              placeholder="Conte um pouco sobre você..."
            />
          </div>

          {mensagem && (
            <p className="perfil-sucesso" role="status">
              {mensagem}
            </p>
          )}

          {erro && (
            <p className="perfil-erro" role="alert">
              {erro}
            </p>
          )}

          <button
            className="botao-salvar-perfil"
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