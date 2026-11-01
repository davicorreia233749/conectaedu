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
import PainelAlunoMobile from "./pages-mobile/PainelAlunoMobile.jsx";
import CadastroDisciplinaMobile from "./pages-mobile/CadastroDisciplinaMobile.jsx";
import EstudantesCompativeisMobile from "./pages-mobile/EstudantesCompativeisMobile.jsx";
import PedidosAjudaMobile from "./pages-mobile/PedidosAjudaMobile.jsx";
import ChatMobile from "./pages-mobile/ChatMobile.jsx";
import AvaliacoesMobile from "./pages-mobile/AvaliacoesMobile.jsx";
import PerfilMobile from "./pages-mobile/PerfilMobile.jsx";

import { apiUrl } from "./services/api.js";

function carregarUsuarioSalvo() {
  try {
    const usuarioSalvo = localStorage.getItem("conectaedu_usuario");

    if (!usuarioSalvo) return null;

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

function detectarMobile() {
  return window.matchMedia("(max-width: 800px)").matches;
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

  const [mobile, setMobile] = useState(detectarMobile);

  useEffect(() => {
    const consulta = window.matchMedia("(max-width: 800px)");

    function verificarTamanho() {
      setMobile(consulta.matches);
    }

    verificarTamanho();

    consulta.addEventListener("change", verificarTamanho);

    return () => {
      consulta.removeEventListener("change", verificarTamanho);
    };
  }, []);

  useEffect(() => {
    console.log("ConectaEdu - interface selecionada:", {
      mobile,
      tela,
      largura: window.innerWidth
    });
  }, [mobile, tela]);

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
          )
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
          atendimentoAtivo: vinculo.atendimentoAtivo ?? true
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

  // DIAGNÓSTICO TEMPORÁRIO
  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "24px",
        background: "#f7f9fc",
        color: "#17345e",
        fontFamily: "Arial, sans-serif"
      }}
    >
      <h2>Diagnóstico ConectaEdu</h2>

      <p>
        Interface selecionada: <strong>{mobile ? "MOBILE" : "DESKTOP"}</strong>
      </p>

      <p>Largura da janela: {window.innerWidth}px</p>

      <p>Breakpoint mobile (800px): {mobile ? "ATIVO" : "INATIVO"}</p>

      <p>Tela atual: {tela}</p>
    </div>
  );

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
    onSair: sair
  };

  // PERFIL
  if (tela === "perfil") {
    const propriedadesPerfil = {
      usuario,
      onInicio: () => mudarTela("inicio"),
      onSair: sair,
      onUsuarioAtualizado: setUsuario
    };

    return mobile
      ? <PerfilMobile {...propriedadesPerfil} />
      : <Perfil {...propriedadesPerfil} />;
  }

  // DISCIPLINAS
  if (tela === "disciplinas") {
    const propriedadesDisciplinas = {
      ...propriedadesComuns,
      onAbrirEstudantes: (disciplina) =>
        abrirEstudantes(disciplina, "disciplinas")
    };

    return mobile
      ? <CadastroDisciplinaMobile {...propriedadesDisciplinas} />
      : <CadastroDisciplina {...propriedadesDisciplinas} />;
  }

  // ESTUDANTES
  if (tela === "estudantes") {
    const propriedadesEstudantes = {
      usuario,
      disciplinaInicial,
      onVoltar: () => mudarTela(origemEstudantes),
      onSair: sair
    };

    return mobile
      ? <EstudantesCompativeisMobile {...propriedadesEstudantes} />
      : <EstudantesCompativeis {...propriedadesEstudantes} />;
  }

  // CHAT
  if (tela === "chat") {
    const propriedadesChat = {
      usuario,
      conexaoInicialId: conexaoChatId,
      onInicio: () => mudarTela("inicio"),
      onSair: sair
    };

    return mobile
      ? <ChatMobile {...propriedadesChat} />
      : <Chat {...propriedadesChat} />;
  }

  // SOLICITAÇÕES
  if (tela === "solicitacoes") {
    const propriedadesSolicitacoes = {
      usuario,
      onInicio: () => mudarTela("inicio"),
      onSair: sair,
      onAbrirChat: abrirChat,
      onAbrirAvaliacoes: () => mudarTela("avaliacoes")
    };

    return mobile
      ? <PedidosAjudaMobile {...propriedadesSolicitacoes} />
      : <PedidosAjuda {...propriedadesSolicitacoes} />;
  }

  // AVALIAÇÕES
  if (tela === "avaliacoes") {
    const propriedadesAvaliacoes = {
      usuario,
      onInicio: () => mudarTela("inicio"),
      onSair: sair
    };

    return mobile
      ? <AvaliacoesMobile {...propriedadesAvaliacoes} />
      : <Avaliacoes {...propriedadesAvaliacoes} />;
  }

  // PAINEL INICIAL
  const propriedadesPainel = {
    ...propriedadesComuns,
    onAbrirPerfil: () => mudarTela("perfil"),
    onAbrirDisciplinas: () => mudarTela("disciplinas"),
    onAbrirEstudantes: () => abrirEstudantes(null, "inicio"),
    onAbrirSolicitacoes: () => mudarTela("solicitacoes"),
    onAbrirChat: () => abrirChat(null),
    onAbrirAvaliacoes: () => mudarTela("avaliacoes")
  };

  return mobile
    ? <PainelAlunoMobile {...propriedadesPainel} />
    : <PainelAluno {...propriedadesPainel} />;
}