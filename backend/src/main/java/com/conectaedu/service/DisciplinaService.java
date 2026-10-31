
package com.conectaedu.service;

import com.conectaedu.model.Disciplina;
import com.conectaedu.repository.DisciplinaRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

@Service
public class DisciplinaService {

    private final DisciplinaRepository repository;

    public DisciplinaService(DisciplinaRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Disciplina> listarTodos() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public Disciplina buscarPorId(Integer id) {
        validarId(id);

        return repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "Disciplina não encontrada."));
    }

    @Transactional
    public Disciplina salvar(Disciplina disciplina) {
        if (disciplina == null) {
            throw new IllegalArgumentException(
                    "Os dados da disciplina são obrigatórios.");
        }

        if (disciplina.getNome() == null
                || disciplina.getNome().isBlank()) {
            throw new IllegalArgumentException(
                    "O nome da disciplina é obrigatório.");
        }

        String nome = disciplina.getNome().trim();

        if (nome.length() > 100) {
            throw new IllegalArgumentException(
                    "O nome deve ter no máximo 100 caracteres.");
        }

        Disciplina existente = null;

        if (disciplina.getId() != null) {
            validarId(disciplina.getId());

            existente = repository.findById(disciplina.getId())
                    .orElseThrow(() -> new NoSuchElementException(
                            "Disciplina não encontrada para edição."));
        }

        Integer idExistente = existente == null
                ? null
                : existente.getId();

        boolean nomeDuplicado = repository.findAll()
                .stream()
                .anyMatch(item ->
                        item.getNome() != null
                        && item.getNome().trim()
                                .equalsIgnoreCase(nome)
                        && (idExistente == null
                            || !item.getId().equals(idExistente)));

        if (nomeDuplicado) {
            throw new IllegalArgumentException(
                    "Essa disciplina já está cadastrada.");
        }

        if (existente != null) {
            existente.setNome(nome);
            existente.setDescricao(
                    normalizarDescricao(disciplina.getDescricao()));

            return repository.save(existente);
        }

        disciplina.setNome(nome);
        disciplina.setDescricao(
                normalizarDescricao(disciplina.getDescricao()));

        return repository.save(disciplina);
    }

    @Transactional
    public void excluir(Integer id) {
        validarId(id);

        if (!repository.existsById(id)) {
            throw new NoSuchElementException(
                    "Disciplina não encontrada.");
        }

        repository.deleteById(id);
    }

    private String normalizarDescricao(String descricao) {
        if (descricao == null) {
            return null;
        }

        String normalizada = descricao.trim();

        return normalizada.isEmpty() ? null : normalizada;
    }

    private void validarId(Integer id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                    "O identificador deve ser positivo.");
        }
    }
}
