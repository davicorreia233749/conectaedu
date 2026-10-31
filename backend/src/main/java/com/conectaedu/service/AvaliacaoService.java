package com.conectaedu.service;

import com.conectaedu.model.Avaliacao;
import com.conectaedu.model.Conexao;
import com.conectaedu.model.StatusConexao;
import com.conectaedu.model.Usuario;
import com.conectaedu.repository.AvaliacaoRepository;
import com.conectaedu.repository.ConexaoRepository;
import com.conectaedu.repository.UsuarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Objects;

@Service
public class AvaliacaoService {

    private final AvaliacaoRepository repository;
    private final ConexaoRepository conexaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final NotificacaoService notificacaoService;

    public AvaliacaoService(
            AvaliacaoRepository repository,
            ConexaoRepository conexaoRepository,
            UsuarioRepository usuarioRepository,
            NotificacaoService notificacaoService) {
        this.repository = repository;
        this.conexaoRepository = conexaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.notificacaoService = notificacaoService;
    }

    @Transactional(readOnly = true)
    public List<Avaliacao> listarPorConexao(Integer conexaoId) {
        validarId(conexaoId);

        if (!conexaoRepository.existsById(conexaoId)) {
            throw new NoSuchElementException(
                    "Conexão não encontrada.");
        }

        return repository.findByConexaoId(conexaoId);
    }

    @Transactional(readOnly = true)
    public List<Avaliacao> listarPorAvaliador(Integer avaliadorId) {
        validarId(avaliadorId);

        if (!usuarioRepository.existsById(avaliadorId)) {
            throw new NoSuchElementException(
                    "Avaliador não encontrado.");
        }

        return repository.findByAvaliadorId(avaliadorId);
    }

    @Transactional(readOnly = true)
    public List<Avaliacao> listarRecebidasPorUsuario(Integer usuarioId) {
        validarId(usuarioId);

        if (!usuarioRepository.existsById(usuarioId)) {
            throw new NoSuchElementException(
                    "Usuário não encontrado.");
        }

        return repository.findAvaliacoesRecebidasPorAjudante(
                usuarioId,
                StatusConexao.CONCLUIDA);
    }

    @Transactional(readOnly = true)
    public Avaliacao buscarPorId(Integer id) {
        validarId(id);

        return repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "Avaliação não encontrada."));
    }

    @Transactional
    public Avaliacao salvar(Avaliacao avaliacao) {
        if (avaliacao == null) {
            throw new IllegalArgumentException(
                    "Os dados da avaliação são obrigatórios.");
        }

        Integer nota = avaliacao.getNota();

        if (nota == null || nota < 1 || nota > 5) {
            throw new IllegalArgumentException(
                    "A nota deve estar entre 1 e 5.");
        }

        if (avaliacao.getConexao() == null
                || avaliacao.getConexao().getId() == null) {
            throw new IllegalArgumentException(
                    "Informe a conexão da avaliação.");
        }

        if (avaliacao.getAvaliador() == null
                || avaliacao.getAvaliador().getId() == null) {
            throw new IllegalArgumentException(
                    "Informe o usuário que está avaliando.");
        }

        boolean novaAvaliacao = avaliacao.getId() == null;

        Integer conexaoId = avaliacao.getConexao().getId();
        Integer avaliadorId = avaliacao.getAvaliador().getId();

        validarId(conexaoId);
        validarId(avaliadorId);

        Conexao conexao = conexaoRepository.findById(conexaoId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Conexão não encontrada."));

        Usuario avaliador = usuarioRepository.findById(avaliadorId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Avaliador não encontrado."));

        if (conexao.getStatus() != StatusConexao.CONCLUIDA) {
            throw new IllegalArgumentException(
                    "Só é possível avaliar uma conexão concluída.");
        }

        if (conexao.getPedido() == null
                || conexao.getPedido().getUsuario() == null
                || conexao.getUsuarioAjudante() == null) {
            throw new IllegalArgumentException(
                    "A conexão não possui todos os participantes.");
        }

        Integer solicitanteId =
                conexao.getPedido().getUsuario().getId();

        // A avaliação do atendimento é feita pelo estudante solicitante.
        if (!Objects.equals(avaliadorId, solicitanteId)) {
            throw new IllegalArgumentException(
                    "Somente o estudante solicitante pode avaliar o monitor.");
        }

        boolean avaliacaoDuplicada =
                repository.findByConexaoId(conexaoId)
                        .stream()
                        .anyMatch(existente ->
                                Objects.equals(
                                        existente.getAvaliador().getId(),
                                        avaliadorId)
                                && !Objects.equals(
                                        existente.getId(),
                                        avaliacao.getId()));

        if (avaliacaoDuplicada) {
            throw new IllegalArgumentException(
                    "Você já avaliou essa conexão.");
        }

        avaliacao.setConexao(conexao);
        avaliacao.setAvaliador(avaliador);

        if (avaliacao.getComentario() != null) {
            String comentario = avaliacao.getComentario().trim();

            avaliacao.setComentario(
                    comentario.isEmpty() ? null : comentario);
        }

        Avaliacao salva = repository.save(avaliacao);

        if (novaAvaliacao) {
            notificacaoService.criar(
                    conexao.getUsuarioAjudante().getId(),
                    "Nova avaliação",
                    avaliador.getNome() + " avaliou seu atendimento.",
                    "AVALIACAO");
        }

        return salva;
    }

    @Transactional
    public void excluir(Integer id) {
        validarId(id);

        if (!repository.existsById(id)) {
            throw new NoSuchElementException(
                    "Avaliação não encontrada.");
        }

        repository.deleteById(id);
    }

    private void validarId(Integer id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                    "O identificador deve ser positivo.");
        }
    }
}