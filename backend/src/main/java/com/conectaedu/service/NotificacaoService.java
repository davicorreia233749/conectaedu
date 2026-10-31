package com.conectaedu.service;

import com.conectaedu.model.Notificacao;
import com.conectaedu.model.Usuario;
import com.conectaedu.repository.NotificacaoRepository;
import com.conectaedu.repository.UsuarioRepository;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificacaoService {

    private final NotificacaoRepository repository;
    private final UsuarioRepository usuarioRepository;

    public NotificacaoService(
            NotificacaoRepository repository,
            UsuarioRepository usuarioRepository) {
        this.repository = repository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional(readOnly = true)
    public List<Notificacao> listarPorUsuario(Integer usuarioId) {
        validarId(usuarioId);
        return repository.findByUsuarioIdOrderByDataCriacaoDesc(usuarioId);
    }

    @Transactional(readOnly = true)
    public List<Notificacao> listarNaoLidas(Integer usuarioId) {
        validarId(usuarioId);
        return repository.findByUsuarioIdAndLidaFalseOrderByDataCriacaoDesc(
                usuarioId);
    }

    @Transactional(readOnly = true)
    public Notificacao buscarPorId(Integer id) {
        validarId(id);

        return repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "Notificação não encontrada."));
    }

    @Transactional
    public Notificacao criar(
            Integer usuarioId,
            String titulo,
            String mensagem,
            String tipo) {

        validarId(usuarioId);

        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Usuário não encontrado."));

        Notificacao notificacao = new Notificacao();
        notificacao.setUsuario(usuario);
        notificacao.setTitulo(titulo);
        notificacao.setMensagem(mensagem);
        notificacao.setTipo(tipo);
        notificacao.setLida(false);

        return salvar(notificacao);
    }

    @Transactional
    public Notificacao salvar(Notificacao notificacao) {

        if (notificacao == null) {
            throw new IllegalArgumentException(
                    "Os dados da notificação são obrigatórios.");
        }

        if (notificacao.getUsuario() == null
                || notificacao.getUsuario().getId() == null) {
            throw new IllegalArgumentException(
                    "Informe o usuário da notificação.");
        }

        if (notificacao.getTitulo() == null
                || notificacao.getTitulo().isBlank()) {
            throw new IllegalArgumentException(
                    "O título da notificação é obrigatório.");
        }

        if (notificacao.getTitulo().trim().length() > 150) {
            throw new IllegalArgumentException(
                    "O título deve ter no máximo 150 caracteres.");
        }

        if (notificacao.getMensagem() == null
                || notificacao.getMensagem().isBlank()) {
            throw new IllegalArgumentException(
                    "A mensagem da notificação é obrigatória.");
        }

        Usuario usuario = usuarioRepository
                .findById(notificacao.getUsuario().getId())
                .orElseThrow(() -> new NoSuchElementException(
                        "Usuário não encontrado."));

        notificacao.setUsuario(usuario);
        notificacao.setTitulo(notificacao.getTitulo().trim());
        notificacao.setMensagem(notificacao.getMensagem().trim());

        if (notificacao.getLida() == null) {
            notificacao.setLida(false);
        }

        return repository.save(notificacao);
    }

    @Transactional
    public Notificacao marcarComoLida(Integer id) {
        Notificacao notificacao = buscarPorId(id);
        notificacao.setLida(true);
        return repository.save(notificacao);
    }

    @Transactional
    public void excluir(Integer id) {
        validarId(id);

        if (!repository.existsById(id)) {
            throw new NoSuchElementException(
                    "Notificação não encontrada.");
        }

        repository.deleteById(id);
    }

    private void validarId(Integer id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                    "O identificador deve ser um número positivo.");
        }
    }
}