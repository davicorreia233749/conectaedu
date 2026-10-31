package com.conectaedu.service;

import com.conectaedu.dto.PedidoAjudaCadastro;
import com.conectaedu.model.Conexao;
import com.conectaedu.model.Disciplina;
import com.conectaedu.model.PedidoAjuda;
import com.conectaedu.model.StatusConexao;
import com.conectaedu.model.StatusPedido;
import com.conectaedu.model.Usuario;
import com.conectaedu.repository.ConexaoRepository;
import com.conectaedu.repository.DisciplinaRepository;
import com.conectaedu.repository.PedidoAjudaRepository;
import com.conectaedu.repository.UsuarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
public class PedidoAjudaService {

    private final PedidoAjudaRepository repository;
    private final UsuarioRepository usuarioRepository;
    private final DisciplinaRepository disciplinaRepository;
    private final ConexaoRepository conexaoRepository;
    private final NotificacaoService notificacaoService;

    public PedidoAjudaService(
            PedidoAjudaRepository repository,
            UsuarioRepository usuarioRepository,
            DisciplinaRepository disciplinaRepository,
            ConexaoRepository conexaoRepository,
            NotificacaoService notificacaoService) {

        this.repository = repository;
        this.usuarioRepository = usuarioRepository;
        this.disciplinaRepository = disciplinaRepository;
        this.conexaoRepository = conexaoRepository;
        this.notificacaoService = notificacaoService;
    }

    @Transactional(readOnly = true)
    public List<PedidoAjuda> listarTodos() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<PedidoAjuda> buscarPorId(Integer id) {
        validarId(id, "ID do pedido");
        return repository.findById(id);
    }

    @Transactional(readOnly = true)
    public List<PedidoAjuda> buscarPorUsuario(Integer usuarioId) {
        validarId(usuarioId, "ID do usuário");

        if (!usuarioRepository.existsById(usuarioId)) {
            throw new NoSuchElementException("Usuário não encontrado.");
        }

        return repository.findByUsuarioId(usuarioId);
    }

    @Transactional(readOnly = true)
    public List<PedidoAjuda> buscarPorDisciplina(Integer disciplinaId) {
        validarId(disciplinaId, "ID da disciplina");

        if (!disciplinaRepository.existsById(disciplinaId)) {
            throw new NoSuchElementException("Disciplina não encontrada.");
        }

        return repository.findByDisciplinaId(disciplinaId);
    }

    @Transactional(readOnly = true)
    public List<PedidoAjuda> buscarPorStatus(StatusPedido status) {
        if (status == null) {
            throw new IllegalArgumentException(
                    "Informe um status válido.");
        }

        return repository.findByStatus(status);
    }

    @Transactional(readOnly = true)
    public List<PedidoAjuda> listarAbertos() {
        return repository.findByStatusOrderByDataPedidoDesc(
                StatusPedido.ABERTO);
    }

    @Transactional(readOnly = true)
    public List<PedidoAjuda> buscarPorResponsavel(Integer responsavelId) {
        validarId(responsavelId, "ID do responsável");

        if (!usuarioRepository.existsById(responsavelId)) {
            throw new NoSuchElementException(
                    "Usuário responsável não encontrado.");
        }

        return repository.findByResponsavel_Id(responsavelId);
    }

    @Transactional
    public PedidoAjuda cadastrar(PedidoAjudaCadastro dados) {

        if (dados == null) {
            throw new IllegalArgumentException(
                    "Os dados do pedido são obrigatórios.");
        }

        validarId(dados.getUsuarioId(), "ID do usuário");
        validarId(dados.getAjudanteId(), "ID do ajudante");
        validarId(dados.getDisciplinaId(), "ID da disciplina");

        if (dados.getTitulo() == null || dados.getTitulo().isBlank()) {
            throw new IllegalArgumentException(
                    "O título do pedido é obrigatório.");
        }

        if (dados.getDescricao() == null
                || dados.getDescricao().isBlank()) {
            throw new IllegalArgumentException(
                    "A descrição do pedido é obrigatória.");
        }

        String titulo = dados.getTitulo().trim();
        String descricao = dados.getDescricao().trim();

        if (titulo.length() > 150) {
            throw new IllegalArgumentException(
                    "O título deve ter no máximo 150 caracteres.");
        }

        Usuario usuario = usuarioRepository.findById(dados.getUsuarioId())
                .orElseThrow(() -> new NoSuchElementException(
                        "Usuário não encontrado."));

        Usuario ajudante = usuarioRepository.findById(dados.getAjudanteId())
                .orElseThrow(() -> new NoSuchElementException(
                        "Usuário ajudante não encontrado."));

        Disciplina disciplina = disciplinaRepository
                .findById(dados.getDisciplinaId())
                .orElseThrow(() -> new NoSuchElementException(
                        "Disciplina não encontrada."));

        if (usuario.getId().equals(ajudante.getId())) {
            throw new IllegalArgumentException(
                    "Você não pode solicitar ajuda a si mesmo.");
        }

        boolean possuiConexaoAtiva =
                conexaoRepository.existeConexaoAtivaEntreUsuarios(
                        usuario.getId(),
                        ajudante.getId(),
                        disciplina.getId(),
                        List.of(
                                StatusConexao.PENDENTE,
                                StatusConexao.ACEITA
                        ),
                        List.of(
                                StatusPedido.ABERTO,
                                StatusPedido.EM_ATENDIMENTO
                        )
                );

        if (possuiConexaoAtiva) {
            throw new IllegalStateException(
                    "Já existe uma conexão ativa com este estudante "
                    + "nesta disciplina. Acesse a conversa existente."
            );
        }

        PedidoAjuda pedido = new PedidoAjuda();
        pedido.setUsuario(usuario);
        pedido.setDisciplina(disciplina);
        pedido.setTitulo(titulo);
        pedido.setDescricao(descricao);
        pedido.setStatus(StatusPedido.ABERTO);

        PedidoAjuda salvo = repository.save(pedido);

        notificacaoService.criar(
                ajudante.getId(),
                "Nova solicitação de ajuda",
                usuario.getNome() + " solicitou sua ajuda em "
                        + disciplina.getNome() + ".",
                "PEDIDO_AJUDA");

        return salvo;
    }

    @Transactional
    public PedidoAjuda assumir(Integer pedidoId, Integer responsavelId) {

        validarId(pedidoId, "ID do pedido");
        validarId(responsavelId, "ID do responsável");

        Usuario responsavel = usuarioRepository.findById(responsavelId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Usuário responsável não encontrado."));

        PedidoAjuda pedido = repository.buscarPorIdComBloqueio(pedidoId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Pedido de ajuda não encontrado."));

        if (pedido.getUsuario().getId().equals(responsavelId)) {
            throw new IllegalArgumentException(
                    "Você não pode assumir seu próprio pedido.");
        }

        Optional<Conexao> conexaoExistente =
                conexaoRepository.findByPedidoId(pedidoId);

        if (pedido.getStatus() == StatusPedido.EM_ATENDIMENTO) {

            if (pedido.getResponsavel() == null
                    || !pedido.getResponsavel().getId()
                            .equals(responsavelId)) {
                throw new IllegalStateException(
                        "Este pedido já está sendo atendido por outra pessoa.");
            }

            Conexao conexao = conexaoExistente.orElseThrow(
                    () -> new IllegalStateException(
                            "O pedido está em atendimento, mas não possui conexão."));

            if (conexao.getStatus() == StatusConexao.PENDENTE) {
                conexao.setStatus(StatusConexao.ACEITA);
                conexaoRepository.saveAndFlush(conexao);

            } else if (conexao.getStatus() != StatusConexao.ACEITA) {
                throw new IllegalStateException(
                        "A conexão não pode ser aceita. Status atual: "
                        + conexao.getStatus());
            }

            return pedido;
        }

        if (pedido.getStatus() != StatusPedido.ABERTO) {
            throw new IllegalStateException(
                    "Este pedido não está mais aberto.");
        }

        Integer solicitanteId = pedido.getUsuario().getId();

        if (pedido.getDisciplina() == null
                || pedido.getDisciplina().getId() == null) {
            throw new IllegalStateException(
                    "O pedido não possui uma disciplina válida.");
        }

        Integer disciplinaId = pedido.getDisciplina().getId();

        boolean possuiConexaoAtiva =
                conexaoRepository.existeConexaoAtivaEntreUsuariosNaDisciplina(
                        solicitanteId,
                        responsavelId,
                        disciplinaId,
                        pedidoId,
                        List.of(
                                StatusConexao.PENDENTE,
                                StatusConexao.ACEITA
                        ),
                        List.of(
                                StatusPedido.ABERTO,
                                StatusPedido.EM_ATENDIMENTO
                        )
                );

        if (possuiConexaoAtiva) {
            throw new IllegalStateException(
                    "Já existe uma conexão ativa com este estudante "
                    + "nesta disciplina. Acesse a conversa existente."
            );
        }

        Conexao conexao;

        if (conexaoExistente.isPresent()) {
            conexao = conexaoExistente.get();

            if (conexao.getStatus() != StatusConexao.PENDENTE) {
                throw new IllegalStateException(
                        "A conexão existente não está pendente.");
            }

            conexao.setUsuarioAjudante(responsavel);

        } else {
            conexao = new Conexao();
            conexao.setPedido(pedido);
            conexao.setUsuarioAjudante(responsavel);
        }

        pedido.setResponsavel(responsavel);
        pedido.setStatus(StatusPedido.EM_ATENDIMENTO);

        PedidoAjuda pedidoSalvo = repository.save(pedido);

        conexao.setPedido(pedidoSalvo);
        conexao.setStatus(StatusConexao.ACEITA);

        conexaoRepository.saveAndFlush(conexao);

        notificacaoService.criar(
                pedidoSalvo.getUsuario().getId(),
                "Pedido de ajuda aceito",
                responsavel.getNome() + " aceitou sua solicitação de ajuda.",
                "PEDIDO_ACEITO");

        return pedidoSalvo;
    }

    @Transactional
    public PedidoAjuda concluir(Integer pedidoId, Integer usuarioId) {

        PedidoAjuda pedido = buscarParaAlteracao(pedidoId);
        validarResponsavel(pedido, usuarioId);

        if (pedido.getStatus() != StatusPedido.EM_ATENDIMENTO) {
            throw new IllegalStateException(
                    "Somente pedidos em atendimento podem ser concluídos.");
        }

        Conexao conexao = conexaoRepository.findByPedidoId(pedidoId)
                .orElseThrow(() -> new IllegalStateException(
                        "O pedido não possui uma conexão associada."));

        if (conexao.getStatus() != StatusConexao.ACEITA) {
            throw new IllegalStateException(
                    "Somente conexões aceitas podem ser concluídas.");
        }

        pedido.setStatus(StatusPedido.CONCLUIDO);
        conexao.setStatus(StatusConexao.CONCLUIDA);

        repository.save(pedido);
        conexaoRepository.saveAndFlush(conexao);

        notificacaoService.criar(
                pedido.getUsuario().getId(),
                "Atendimento concluído",
                "Seu atendimento foi concluído. Você já pode avaliar a experiência.",
                "ATENDIMENTO_CONCLUIDO");

        notificacaoService.criar(
                pedido.getResponsavel().getId(),
                "Atendimento concluído",
                "O atendimento foi concluído.",
                "ATENDIMENTO_CONCLUIDO");

        return pedido;
    }

    @Transactional
    public PedidoAjuda cancelar(Integer pedidoId, Integer usuarioId) {

        validarId(usuarioId, "ID do usuário");

        PedidoAjuda pedido = buscarParaAlteracao(pedidoId);

        boolean ehAutor =
                pedido.getUsuario().getId().equals(usuarioId);

        boolean ehResponsavel =
                pedido.getResponsavel() != null
                && pedido.getResponsavel().getId().equals(usuarioId);

        if (!ehAutor && !ehResponsavel) {
            throw new IllegalArgumentException(
                    "Somente o autor ou responsável pode cancelar o pedido.");
        }

        if (pedido.getStatus() == StatusPedido.CONCLUIDO
                || pedido.getStatus() == StatusPedido.CANCELADO) {
            throw new IllegalStateException(
                    "Este pedido já foi encerrado.");
        }

        Conexao conexao = conexaoRepository.findByPedidoId(pedidoId)
                .orElse(null);

        pedido.setStatus(StatusPedido.CANCELADO);
        PedidoAjuda salvo = repository.save(pedido);

        if (conexao != null
                && (conexao.getStatus() == StatusConexao.ACEITA
                || conexao.getStatus() == StatusConexao.PENDENTE)) {
            conexao.setStatus(StatusConexao.CANCELADA);
            conexaoRepository.saveAndFlush(conexao);
        }

        Integer destinatarioId = null;

        if (ehAutor) {
            if (pedido.getResponsavel() != null) {
                destinatarioId = pedido.getResponsavel().getId();
            } else if (conexao != null
                    && conexao.getUsuarioAjudante() != null) {
                destinatarioId = conexao.getUsuarioAjudante().getId();
            }
        } else {
            destinatarioId = pedido.getUsuario().getId();
        }

        if (destinatarioId != null) {
            notificacaoService.criar(
                    destinatarioId,
                    "Pedido de ajuda cancelado",
                    "O outro participante cancelou o pedido de ajuda.",
                    "PEDIDO_CANCELADO");
        }

        return salvo;
    }

    @Transactional
    public void excluir(Integer id) {

        validarId(id, "ID do pedido");

        if (!repository.existsById(id)) {
            throw new NoSuchElementException(
                    "Pedido de ajuda não encontrado.");
        }

        repository.deleteById(id);
    }

    private PedidoAjuda buscarParaAlteracao(Integer pedidoId) {
        validarId(pedidoId, "ID do pedido");

        return repository.buscarPorIdComBloqueio(pedidoId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Pedido de ajuda não encontrado."));
    }

    private void validarResponsavel(
            PedidoAjuda pedido, Integer usuarioId) {

        validarId(usuarioId, "ID do usuário");

        if (!usuarioRepository.existsById(usuarioId)) {
            throw new NoSuchElementException("Usuário não encontrado.");
        }

        if (pedido.getResponsavel() == null
                || !pedido.getResponsavel().getId().equals(usuarioId)) {
            throw new IllegalArgumentException(
                    "Somente o responsável pelo atendimento "
                    + "pode concluir o pedido.");
        }
    }

    private void validarId(Integer id, String campo) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                    campo + " deve ser um número positivo.");
        }
    }
}