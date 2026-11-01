
import { useCallback, useEffect, useState } from "react";

import Login from "./pages/Login.jsx";
import Cadastro from "./pages/Cadastro.jsx";
import PainelAluno from "./pages/PainelAluno.jsx";
import CadastroDisciplina from "./pages/CadastroDisciplina.jsx";
import EstudantesCompativeis from "./pages/EstudantesCompativeis.jsx";
import PedidosAjuda from "./pages/PedidosAjuda.jsx";
import Chat from "./pages/Chat.jsx";
import Avaliacoes from "./pages/Avaliacoes.jsx";
import Perfil from "./pages/Perfil.jsx";

// Versões mobile
import LoginMobile from "./pages-mobile/LoginMobile.jsx";
import CadastroMobile from "./pages-mobile/CadastroMobile.jsx";

import { apiUrl } from "./services/api.js";

// Recupera o usuário salvo no navegador.
function carregarUsuarioSalvo() {
  try {
    const usuarioSalvo = localStorage.getItem("conectaedu_usuario");

    if (!usuarioSalvo) {
      return null;
    }

    const usuario = JSON.parse(usuarioSalvo);

    if (!usuario || !usuario.id) {
      localStorage.removeItem("conectaedu_usuario");
      return null;
    }

    return usuario;

  } catch (erro) {
    console.error("Erro ao recuperar usuário:", erro);
    localStorage.removeItem("conectaedu_usuario");
    return null;
  }
}

export default function App() {

  const [usuario, setUsuario] = useState(() => carregarUsuarioSalvo());

  const [tela, setTela] = useState(() =>
    carregarUsuarioSalvo() ? "inicio" : "login"
  );

  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);

  const [disciplinas, setDisciplinas] = useState([]);
  const [carregandoDisciplinas, setCarregandoDisciplinas] = useState(false);
  const [erroDisciplinas, setErroDisciplinas] = useState("");

  const [conexaoChatId, setConexaoChatId] = useState(null);
  const [disciplinaInicial, setDisciplinaInicial] = useState(null);
  const [origemEstudantes, setOrigemEstudantes] = useState("inicio");

  // Detecta automaticamente a largura da tela.
  const [mobile, setMobile] = useState(() =>
    window.matchMedia("(max-width: 800px)").matches
  );

  useEffect(() => {
    const consulta = window.matchMedia("(max-width: 800px)");

    function verificarTamanho(event) {
      setMobile(event.matches);
    }

    setMobile(consulta.matches);

    consulta.addEventListener("change", verificarTamanho);

    return () => {
      consulta.removeEventListener("change", verificarTamanho);
    };
  }, []);

  // Mantém o usuário salvo enquanto estiver conectado.
  useEffect(() => {
    if (usuario?.id) {
      localStorage.setItem(
        "conectaedu_usuario",
        JSON.stringify(usuario)
      );
    } else {
      localStorage.removeItem("conectaedu_usuario");
    }
  }, [usuario]);

  const mudarTela = useCallback((novaTela) => {
    setMensagem("");
    setTela(novaTela);

    if (novaTela !== "chat") {
      setConexaoChatId(null);
    }

    if (novaTela !== "estudantes") {
      setDisciplinaInicial(null);
    }
  }, []);

  const abrirEstudantes = useCallback(
    (disciplina = null, origem = "inicio") => {
      setMensagem("");
      setDisciplinaInicial(disciplina);
      setOrigemEstudantes(origem);
      setTela("estudantes");
    },
    []
  );

  const abrirChat = useCallback((idConexao = null) => {
    setMensagem("");
    setConexaoChatId(idConexao == null ? null : Number(idConexao));
    setTela("chat");
  }, []);

  async function enviarFormulario(event) {
    event.preventDefault();

    if (carregando) return;

    setMensagem("");
    setCarregando(true);

    const formulario = new FormData(event.currentTarget);

    const cadastro = tela === "cadastro";
    const nome = formulario.get("nome")?.toString().trim();
    const email = formulario.get("email")?.toString().trim();
    const senha = formulario.get("senha")?.toString();
    const confirmarSenha = formulario.get("confirmarSenha")?.toString();

    if (cadastro && senha !== confirmarSenha) {
      setMensagem("As senhas não coincidem.");
      setCarregando(false);
      return;
    }

    try {
      const resposta = await fetch(
        apiUrl(cadastro ? "/api/usuarios" : "/api/usuarios/login"),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(
            cadastro
              ? { nome, email, senha }
              : { email, senha }
          ),
        }
      );

      const dados = await resposta.json().catch(() => null);

      if (!resposta.ok) {
        setMensagem(
          dados?.mensagem ||
            dados?.message ||
            (resposta.status === 409
              ? "Este e-mail já está cadastrado."
              : resposta.status === 401
                ? "E-mail ou senha incorretos."
                : resposta.status === 403
                  ? "Esta conta não está ativa."
                  : `Não foi possível ${
                      cadastro ? "criar a conta" : "entrar"
                    } (erro ${resposta.status}).`)
        );
        return;
      }

      if (cadastro) {
        setMensagem("Conta criada com sucesso! Entre com seu e-mail e senha.");
        setTela("login");
        return;
      }

      if (!dados?.id) {
        setMensagem("O servidor não retornou o identificador do usuário.");
        return;
      }

      setUsuario(dados);

      setDisciplinas([]);
      setErroDisciplinas("");
      setConexaoChatId(null);
      setDisciplinaInicial(null);
      setMensagem("");
      setTela("inicio");

    } catch (erro) {
      console.error("Erro na autenticação:", erro);

      setMensagem(
        "Não foi possível conectar ao servidor. Verifique se o backend está rodando."
      );

    } finally {
      setCarregando(false);
    }
  }

  const buscarDisciplinas = useCallback(async () => {
    if (!usuario?.id) {
      setDisciplinas([]);
      setErroDisciplinas(
        "Não foi possível identificar o usuário conectado."
      );
      return;
    }

    setCarregandoDisciplinas(true);
    setErroDisciplinas("");

    try {
      const resposta = await fetch(
        apiUrl(`/api/usuario-disciplinas/usuario/${usuario.id}`)
      );

      if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status}`);
      }

      const vinculos = await resposta.json();

      if (!Array.isArray(vinculos)) {
        throw new Error("Formato inesperado da resposta.");
      }

      const materias = vinculos
        .filter((vinculo) => vinculo.disciplina)
        .map((vinculo) => ({
          ...vinculo.disciplina,
          tipo: vinculo.tipo,
          nivel: vinculo.nivel,
          descricaoExperiencia: vinculo.descricaoExperiencia,
          idVinculo: vinculo.id,
          atendimentoAtivo: vinculo.atendimentoAtivo ?? true,
        }));

      setDisciplinas(materias);

    } catch (erro) {
      console.error("Erro ao carregar disciplinas:", erro);

      setErroDisciplinas(
        "Não foi possível carregar suas disciplinas. Tente novamente."
      );

    } finally {
      setCarregandoDisciplinas(false);
    }
  }, [usuario]);

  useEffect(() => {
    if (usuario?.id && tela !== "login" && tela !== "cadastro") {
      buscarDisciplinas();
    }
  }, [tela, usuario, buscarDisciplinas]);

  function sair() {
    localStorage.removeItem("conectaedu_usuario");

    setUsuario(null);
    setMensagem("");
    setDisciplinas([]);
    setErroDisciplinas("");
    setConexaoChatId(null);
    setDisciplinaInicial(null);
    setTela("login");
  }

  // LOGIN
  if (tela === "login") {
    const propriedadesLogin = {
      onSubmit: enviarFormulario,
      carregando,
      mensagem,
      onAbrirCadastro: () => mudarTela("cadastro"),
      onInicio: () => mudarTela("login")
    };

    return mobile
      ? <LoginMobile {...propriedadesLogin} />
      : <Login {...propriedadesLogin} />;
  }

  // CADASTRO
  if (tela === "cadastro") {
    const propriedadesCadastro = {
      onSubmit: enviarFormulario,
      carregando,
      mensagem,
      onAbrirLogin: () => mudarTela("login"),
      onInicio: () => mudarTela("login")
    };

    return mobile
      ? <CadastroMobile {...propriedadesCadastro} />
      : <Cadastro {...propriedadesCadastro} />;
  }

  if (!usuario) return null;

  const propriedadesComuns = {
    usuario,
    disciplinas,
    carregandoDisciplinas,
    erroDisciplinas,
    onAtualizar: buscarDisciplinas,
    onInicio: () => mudarTela("inicio"),
    onSair: sair,
  };

  if (tela === "perfil") {
    return (
      <Perfil
        usuario={usuario}
        onInicio={() => mudarTela("inicio")}
        onSair={sair}
        onUsuarioAtualizado={setUsuario}
      />
    );
  }

  if (tela === "disciplinas") {
    return (
      <CadastroDisciplina
        {...propriedadesComuns}
        onAbrirEstudantes={(disciplina) =>
          abrirEstudantes(disciplina, "disciplinas")
        }
      />
    );
  }

  if (tela === "estudantes") {
    return (
      <EstudantesCompativeis
        usuario={usuario}
        disciplinaInicial={disciplinaInicial}
        onVoltar={() => mudarTela(origemEstudantes)}
        onSair={sair}
      />
    );
  }

  if (tela === "chat") {
    return (
      <Chat
        usuario={usuario}
        conexaoInicialId={conexaoChatId}
        onInicio={() => mudarTela("inicio")}
        onSair={sair}
      />
    );
  }

  if (tela === "solicitacoes") {
    return (
      <PedidosAjuda
        usuario={usuario}
        onInicio={() => mudarTela("inicio")}
        onSair={sair}
        onAbrirChat={abrirChat}
        onAbrirAvaliacoes={() => mudarTela("avaliacoes")}
      />
    );
  }

  if (tela === "avaliacoes") {
    return (
      <Avaliacoes
        usuario={usuario}
        onInicio={() => mudarTela("inicio")}
        onSair={sair}
      />
    );
  }

  return (
    <PainelAluno
      {...propriedadesComuns}
      onAbrirPerfil={() => mudarTela("perfil")}
      onAbrirDisciplinas={() => mudarTela("disciplinas")}
      onAbrirEstudantes={() => abrirEstudantes(null, "inicio")}
      onAbrirSolicitacoes={() => mudarTela("solicitacoes")}
      onAbrirChat={() => abrirChat(null)}
      onAbrirAvaliacoes={() => mudarTela("avaliacoes")}
    />
  );
}
