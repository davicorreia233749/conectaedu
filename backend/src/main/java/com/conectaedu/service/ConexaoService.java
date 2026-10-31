
package com.conectaedu.service;

import com.conectaedu.model.Conexao;
import com.conectaedu.model.PedidoAjuda;
import com.conectaedu.model.StatusConexao;
import com.conectaedu.model.StatusPedido;
import com.conectaedu.model.Usuario;

import com.conectaedu.repository.ConexaoRepository;
import com.conectaedu.repository.PedidoAjudaRepository;
import com.conectaedu.repository.UsuarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.Optional;

@Service
public class ConexaoService {

    private final ConexaoRepository repository;
    private final PedidoAjudaRepository pedidoRepository;
    private final UsuarioRepository usuarioRepository;

    public ConexaoService(
            ConexaoRepository repository,
            PedidoAjudaRepository pedidoRepository,
            UsuarioRepository usuarioRepository) {

        this.repository = repository;
        this.pedidoRepository = pedidoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional(readOnly = true)
    public List<Conexao> listarTodos() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Conexao> buscarPorId(Integer id) {
        validarId(id);
        return repository.findById(id);
    }

    @Transactional(readOnly = true)
    public Optional<Conexao> buscarPorPedido(Integer pedidoId) {
        validarId(pedidoId);
        return repository.findByPedidoId(pedidoId);
    }

    @Transactional(readOnly = true)
    public List<Conexao> buscarPorAjudante(Integer usuarioId) {
        validarId(usuarioId);

        if (!usuarioRepository.existsById(usuarioId)) {
            throw new NoSuchElementException(
                    "Usuário ajudante não encontrado.");
        }

        return repository.findByUsuarioAjudanteId(usuarioId);
    }

    @Transactional(readOnly = true)
    public List<Conexao> buscarPorStatus(StatusConexao status) {
        if (status == null) {
            throw new IllegalArgumentException(
                    "Informe um status de conexão válido.");
        }

        return repository.findByStatus(status);
    }

    @Transactional
    public Conexao salvar(Conexao conexao) {

        if (conexao == null) {
            throw new IllegalArgumentException(
                    "Os dados da conexão são obrigatórios.");
        }

        if (conexao.getId() != null) {
            throw new IllegalArgumentException(
                    "Não é permitido alterar uma conexão existente por este método.");
        }

        if (conexao.getPedido() == null
                || conexao.getPedido().getId() == null) {
            throw new IllegalArgumentException(
                    "Informe o pedido de ajuda da conexão.");
        }

        if (conexao.getUsuarioAjudante() == null
                || conexao.getUsuarioAjudante().getId() == null) {
            throw new IllegalArgumentException(
                    "Informe o usuário ajudante.");
        }

        Integer pedidoId = conexao.getPedido().getId();
        Integer ajudanteId = conexao.getUsuarioAjudante().getId();

        validarId(pedidoId);
        validarId(ajudanteId);

        PedidoAjuda pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Pedido de ajuda não encontrado."));

        Usuario ajudante = usuarioRepository.findById(ajudanteId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Usuário ajudante não encontrado."));

        if (pedido.getUsuario() == null
                || pedido.getUsuario().getId() == null) {
            throw new IllegalArgumentException(
                    "O pedido não possui um solicitante válido.");
        }

        if (pedido.getDisciplina() == null
                || pedido.getDisciplina().getId() == null) {
            throw new IllegalArgumentException(
                    "O pedido não possui uma disciplina válida.");
        }

        Integer solicitanteId = pedido.getUsuario().getId();
        Integer disciplinaId = pedido.getDisciplina().getId();

        if (Objects.equals(solicitanteId, ajudanteId)) {
            throw new IllegalArgumentException(
                    "Você não pode ser o ajudante do próprio pedido.");
        }

        if (pedido.getStatus() != StatusPedido.ABERTO) {
            throw new IllegalArgumentException(
                    "Só é possível criar uma conexão para um pedido aberto.");
        }

        Optional<Conexao> existente =
                repository.findByPedidoId(pedidoId);

        if (existente.isPresent()) {
            throw new IllegalArgumentException(
                    "Já existe uma conexão para este pedido.");
        }

        boolean possuiConexaoAtiva =
                repository.existeConexaoAtivaEntreUsuariosNaDisciplina(
                        solicitanteId,
                        ajudanteId,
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

        conexao.setPedido(pedido);
        conexao.setUsuarioAjudante(ajudante);
        conexao.setStatus(StatusConexao.PENDENTE);

        return repository.save(conexao);
    }

    @Transactional
    public Conexao atualizarStatus(
            Integer id, StatusConexao novoStatus) {

        validarId(id);

        if (novoStatus == null) {
            throw new IllegalArgumentException(
                    "Informe um status válido.");
        }

        Conexao conexao = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "Conexão não encontrada."));

        StatusConexao atual = conexao.getStatus();

        if (atual == null) {
            throw new IllegalArgumentException(
                    "A conexão não possui um status válido.");
        }

        if (atual == novoStatus) {
            return conexao;
        }

        boolean permitido = switch (atual) {
            case PENDENTE ->
                    novoStatus == StatusConexao.ACEITA
                    || novoStatus == StatusConexao.RECUSADA
                    || novoStatus == StatusConexao.CANCELADA;

            case ACEITA ->
                    novoStatus == StatusConexao.CONCLUIDA
                    || novoStatus == StatusConexao.CANCELADA;

            case CONCLUIDA, CANCELADA, RECUSADA -> false;
        };

        if (!permitido) {
            throw new IllegalArgumentException(
                    "Não é permitida a mudança de "
                    + atual + " para " + novoStatus + ".");
        }

        PedidoAjuda pedido = conexao.getPedido();

        if (pedido == null) {
            throw new IllegalStateException(
                    "A conexão não possui um pedido associado.");
        }

        switch (novoStatus) {

            case ACEITA -> {
                if (pedido.getStatus() != StatusPedido.ABERTO) {
                    throw new IllegalStateException(
                            "Somente pedidos abertos podem ser aceitos.");
                }

                pedido.setResponsavel(conexao.getUsuarioAjudante());
                pedido.setStatus(StatusPedido.EM_ATENDIMENTO);
            }

            case CONCLUIDA -> {
                if (pedido.getStatus() != StatusPedido.EM_ATENDIMENTO) {
                    throw new IllegalStateException(
                            "Somente pedidos em atendimento podem ser concluídos.");
                }

                pedido.setStatus(StatusPedido.CONCLUIDO);
            }

            case CANCELADA -> {
                if (pedido.getStatus() == StatusPedido.CONCLUIDO
                        || pedido.getStatus() == StatusPedido.CANCELADO) {
                    throw new IllegalStateException(
                            "Este pedido já foi encerrado.");
                }

                pedido.setStatus(StatusPedido.CANCELADO);
            }

            case RECUSADA -> {
                // O pedido permanece aberto para outro ajudante.
            }

            case PENDENTE -> {
                // Não há transição para PENDENTE neste método.
            }
        }

        conexao.setStatus(novoStatus);

        pedidoRepository.save(pedido);

        return repository.save(conexao);
    }

    @Transactional
    public void ocultarParaUsuario(Integer conexaoId, Integer usuarioId) {

        validarId(conexaoId);
        validarId(usuarioId);

        Conexao conexao = repository.findById(conexaoId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Conexão não encontrada."));

        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Usuário não encontrado."));

        boolean eSolicitante = Objects.equals(
                conexao.getPedido().getUsuario().getId(),
                usuarioId
        );

        boolean eAjudante = Objects.equals(
                conexao.getUsuarioAjudante().getId(),
                usuarioId
        );

        if (!eSolicitante && !eAjudante) {
            throw new IllegalArgumentException(
                    "Você não participa desta conversa.");
        }

        StatusConexao status = conexao.getStatus();

        if (status != StatusConexao.CONCLUIDA
                && status != StatusConexao.CANCELADA) {
            throw new IllegalStateException(
                    "Só é possível ocultar conversas com atendimento encerrado.");
        }

        conexao.getOcultadaPor().add(usuario);

        repository.save(conexao);
    }

    @Transactional
    public void excluir(Integer id) {
        validarId(id);

        Conexao conexao = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "Conexão não encontrada."));

        repository.delete(conexao);
    }

    @Transactional(readOnly = true)
    public List<Conexao> buscarPorParticipante(Integer usuarioId) {

        validarId(usuarioId);

        if (!usuarioRepository.existsById(usuarioId)) {
            throw new NoSuchElementException(
                    "Usuário não encontrado.");
        }

        return repository.buscarVisiveisPorParticipante(usuarioId);
    }

    private void validarId(Integer id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                    "O identificador deve ser um número positivo.");
        }
    }
}
