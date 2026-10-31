package com.conectaedu.service;

import com.conectaedu.model.Conexao;
import com.conectaedu.model.Mensagem;
import com.conectaedu.model.StatusConexao;
import com.conectaedu.model.Usuario;
import com.conectaedu.repository.ConexaoRepository;
import com.conectaedu.repository.MensagemRepository;
import com.conectaedu.repository.UsuarioRepository;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MensagemService {

    private final MensagemRepository repository;
    private final ConexaoRepository conexaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final NotificacaoService notificacaoService;

    public MensagemService(
            MensagemRepository repository,
            ConexaoRepository conexaoRepository,
            UsuarioRepository usuarioRepository,
            NotificacaoService notificacaoService) {
        this.repository = repository;
        this.conexaoRepository = conexaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.notificacaoService = notificacaoService;
    }

    @Transactional(readOnly = true)
    public List<Mensagem> listarPorConexao(
            Integer conexaoId,
            Integer usuarioId) {

        validarId(usuarioId, "ID do usuário");

        Conexao conexao = buscarConexaoParaConsulta(conexaoId);
        Usuario usuario = buscarUsuario(usuarioId);

        validarParticipante(conexao, usuario);

        return repository
                .findByConexaoIdOrderByDataEnvioAsc(conexaoId)
                .stream()
                .filter(mensagem ->
                        !mensagem.getOcultadaPor().contains(usuario))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Mensagem> listarNaoLidas(Integer conexaoId) {

        validarId(conexaoId, "ID da conexão");
        buscarConexaoParaConsulta(conexaoId);

        return repository.findByConexaoIdAndLidaFalse(conexaoId);
    }

    @Transactional(readOnly = true)
    public Mensagem buscarPorId(Integer id) {

        validarId(id, "ID da mensagem");

        Mensagem mensagem = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "Mensagem não encontrada."));

        buscarConexaoParaConsulta(
                mensagem.getConexao().getId());

        return mensagem;
    }

    @Transactional
    public Mensagem salvar(Mensagem mensagem) {

        if (mensagem == null) {
            throw new IllegalArgumentException(
                    "Os dados da mensagem são obrigatórios.");
        }

        if (mensagem.getConexao() == null
                || mensagem.getConexao().getId() == null) {
            throw new IllegalArgumentException(
                    "Informe a conexão da mensagem.");
        }

        if (mensagem.getRemetente() == null
                || mensagem.getRemetente().getId() == null) {
            throw new IllegalArgumentException(
                    "Informe o remetente da mensagem.");
        }

        if (mensagem.getMensagem() == null
                || mensagem.getMensagem().isBlank()) {
            throw new IllegalArgumentException(
                    "O conteúdo da mensagem não pode estar vazio.");
        }

        boolean novaMensagem = mensagem.getId() == null;

        String conteudo = mensagem.getMensagem().trim();

        Conexao conexao = buscarConexaoParaEnvio(
                mensagem.getConexao().getId());

        Usuario remetente = buscarUsuario(
                mensagem.getRemetente().getId());

        validarParticipante(conexao, remetente);

        mensagem.setConexao(conexao);
        mensagem.setRemetente(remetente);
        mensagem.setMensagem(conteudo);

        if (novaMensagem) {
            mensagem.setLida(false);
        }

        Mensagem mensagemSalva = repository.save(mensagem);

        if (novaMensagem) {

            if (conexao.getPedido() == null
                    || conexao.getPedido().getUsuario() == null
                    || conexao.getUsuarioAjudante() == null) {
                throw new IllegalStateException(
                        "Não foi possível identificar os participantes da conexão.");
            }

            Usuario solicitante = conexao.getPedido().getUsuario();
            Usuario ajudante = conexao.getUsuarioAjudante();
            Usuario destinatario;

            if (remetente.getId().equals(solicitante.getId())) {
                destinatario = ajudante;
            } else if (remetente.getId().equals(ajudante.getId())) {
                destinatario = solicitante;
            } else {
                throw new IllegalArgumentException(
                        "O remetente não pertence a esta conexão.");
            }

            notificacaoService.criar(
                    destinatario.getId(),
                    "Nova mensagem",
                    remetente.getNome()
                            + " enviou uma mensagem para você.",
                    "MENSAGEM");
        }

        return mensagemSalva;
    }

    @Transactional
    public Mensagem marcarComoLida(Integer id) {

        Mensagem mensagem = buscarPorId(id);
        mensagem.setLida(true);

        return repository.save(mensagem);
    }

    @Transactional
    public void ocultar(Integer id, Integer usuarioId) {

        validarId(id, "ID da mensagem");
        validarId(usuarioId, "ID do usuário");

        Mensagem mensagem = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "Mensagem não encontrada."));

        Conexao conexao = mensagem.getConexao();
        Usuario usuario = buscarUsuario(usuarioId);

        validarParticipante(conexao, usuario);

        if (conexao.getStatus() != StatusConexao.CONCLUIDA
                && conexao.getStatus() != StatusConexao.CANCELADA) {
            throw new IllegalArgumentException(
                    "Só é possível ocultar mensagens após a conclusão ou o cancelamento do atendimento.");
        }

        mensagem.getOcultadaPor().add(usuario);

        repository.save(mensagem);
    }

    private Usuario buscarUsuario(Integer usuarioId) {

        return usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Usuário não encontrado."));
    }

    private void validarParticipante(
            Conexao conexao,
            Usuario usuario) {

        boolean eSolicitante =
                conexao.getPedido() != null
                && conexao.getPedido().getUsuario() != null
                && conexao.getPedido().getUsuario().getId()
                        .equals(usuario.getId());

        boolean eAjudante =
                conexao.getUsuarioAjudante() != null
                && conexao.getUsuarioAjudante().getId()
                        .equals(usuario.getId());

        if (!eSolicitante && !eAjudante) {
            throw new IllegalArgumentException(
                    "O usuário não participa desta conexão.");
        }
    }

    private Conexao buscarConexaoParaConsulta(Integer conexaoId) {

        validarId(conexaoId, "ID da conexão");

        Conexao conexao = conexaoRepository.findById(conexaoId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Conexão não encontrada."));

        if (conexao.getStatus() != StatusConexao.ACEITA
                && conexao.getStatus() != StatusConexao.CONCLUIDA
                && conexao.getStatus() != StatusConexao.CANCELADA) {
            throw new IllegalArgumentException(
                    "A conversa não está disponível para consulta.");
        }

        return conexao;
    }

    private Conexao buscarConexaoParaEnvio(Integer conexaoId) {

        Conexao conexao = conexaoRepository.findById(conexaoId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Conexão não encontrada."));

        if (conexao.getStatus() != StatusConexao.ACEITA) {
            throw new IllegalArgumentException(
                    "Não é possível enviar mensagens em um atendimento encerrado.");
        }

        return conexao;
    }

    private void validarId(Integer id, String campo) {

        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                    campo + " inválido.");
        }
    }
}