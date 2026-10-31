
package com.conectaedu.service;

import com.conectaedu.model.Conexao;
import com.conectaedu.model.Encontro;
import com.conectaedu.model.StatusConexao;
import com.conectaedu.model.StatusEncontro;
import com.conectaedu.repository.ConexaoRepository;
import com.conectaedu.repository.EncontroRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EncontroService {

    private final EncontroRepository repository;
    private final ConexaoRepository conexaoRepository;

    public EncontroService(
            EncontroRepository repository,
            ConexaoRepository conexaoRepository) {
        this.repository = repository;
        this.conexaoRepository = conexaoRepository;
    }

    @Transactional(readOnly = true)
    public List<Encontro> listarTodos() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public Encontro buscarPorId(Integer id) {
        validarId(id);

        return repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "Encontro não encontrado."));
    }

    @Transactional(readOnly = true)
    public List<Encontro> listarPorConexao(Integer conexaoId) {
        validarId(conexaoId);

        if (!conexaoRepository.existsById(conexaoId)) {
            throw new NoSuchElementException(
                    "Conexão não encontrada.");
        }

        return repository.findByConexaoId(conexaoId);
    }

    @Transactional(readOnly = true)
    public List<Encontro> listarPorStatus(StatusEncontro status) {
        if (status == null) {
            throw new IllegalArgumentException(
                    "Informe um status de encontro válido.");
        }

        return repository.findByStatus(status);
    }

    @Transactional
    public Encontro criar(Encontro encontro) {
        validarDados(encontro);

        if (encontro.getId() != null) {
            throw new IllegalArgumentException(
                    "Um novo encontro não deve possuir identificador.");
        }

        Conexao conexao = buscarConexaoAceita(
                encontro.getConexao().getId());

        validarDataHorario(encontro);

        encontro.setConexao(conexao);
        encontro.setStatus(StatusEncontro.AGENDADO);

        return repository.save(encontro);
    }

    @Transactional
    public Encontro atualizar(Integer id, Encontro dados) {
        validarId(id);
        validarDados(dados);

        Encontro existente = buscarPorId(id);

        // A conexão original não pode ser trocada durante a edição.
        Integer conexaoIdOriginal = existente.getConexao().getId();

        if (dados.getConexao() != null
                && dados.getConexao().getId() != null
                && !conexaoIdOriginal.equals(dados.getConexao().getId())) {
            throw new IllegalArgumentException(
                    "Não é permitido trocar a conexão do encontro.");
        }

        buscarConexaoAceita(conexaoIdOriginal);
        validarDataHorario(dados);

        existente.setData(dados.getData());
        existente.setHorario(dados.getHorario());
        existente.setLocal(normalizar(dados.getLocal()));
        existente.setObservacao(normalizar(dados.getObservacao()));

        return repository.save(existente);
    }

    @Transactional
    public Encontro atualizarStatus(Integer id, StatusEncontro novoStatus) {
        validarId(id);

        if (novoStatus == null) {
            throw new IllegalArgumentException(
                    "Informe um status de encontro válido.");
        }

        Encontro encontro = buscarPorId(id);
        StatusEncontro atual = encontro.getStatus();

        if (atual == null) {
            throw new IllegalArgumentException(
                    "O encontro não possui um status válido.");
        }

        if (atual == novoStatus) {
            return encontro;
        }

        boolean permitido = switch (atual) {
            case AGENDADO ->
                    novoStatus == StatusEncontro.REALIZADO
                    || novoStatus == StatusEncontro.CANCELADO;
            case REALIZADO, CANCELADO -> false;
        };

        if (!permitido) {
            throw new IllegalArgumentException(
                    "Não é permitida a mudança de "
                    + atual + " para " + novoStatus + ".");
        }

        encontro.setStatus(novoStatus);

        return repository.save(encontro);
    }

    @Transactional
    public void excluir(Integer id) {
        validarId(id);

        Encontro encontro = buscarPorId(id);
        repository.delete(encontro);
    }

    private Conexao buscarConexaoAceita(Integer conexaoId) {
        validarId(conexaoId);

        Conexao conexao = conexaoRepository.findById(conexaoId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Conexão não encontrada."));

        if (conexao.getStatus() != StatusConexao.ACEITA) {
            throw new IllegalArgumentException(
                    "O encontro exige uma conexão aceita.");
        }

        return conexao;
    }

    private void validarDados(Encontro encontro) {
        if (encontro == null) {
            throw new IllegalArgumentException(
                    "Os dados do encontro são obrigatórios.");
        }

        if (encontro.getConexao() == null
                || encontro.getConexao().getId() == null) {
            throw new IllegalArgumentException(
                    "Informe a conexão do encontro.");
        }

        if (encontro.getData() == null
                || encontro.getHorario() == null) {
            throw new IllegalArgumentException(
                    "Informe a data e o horário do encontro.");
        }
    }

    private void validarDataHorario(Encontro encontro) {
        LocalDate hoje = LocalDate.now();

        if (encontro.getData().isBefore(hoje)) {
            throw new IllegalArgumentException(
                    "A data do encontro não pode estar no passado.");
        }

        if (encontro.getData().equals(hoje)
                && LocalDateTime.of(
                        encontro.getData(), encontro.getHorario())
                        .isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException(
                    "O horário do encontro não pode estar no passado.");
        }
    }

    private String normalizar(String valor) {
        if (valor == null) {
            return null;
        }

        String resultado = valor.trim();
        return resultado.isEmpty() ? null : resultado;
    }

    private void validarId(Integer id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                    "O identificador deve ser um número positivo.");
        }
    }
}
