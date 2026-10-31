
package com.conectaedu.controller;

import com.conectaedu.model.Conexao;
import com.conectaedu.model.StatusConexao;
import com.conectaedu.service.ConexaoService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/conexoes")
public class ConexaoController {

    private final ConexaoService service;

    public ConexaoController(ConexaoService service) {
        this.service = service;
    }

    @GetMapping
    public List<Conexao> listar() {
        return service.listarTodos();
    }

    @GetMapping("/{id}")
    public Conexao buscar(@PathVariable Integer id) {
        return service.buscarPorId(id).orElseThrow(
                () -> new NoSuchElementException(
                        "Conexão não encontrada."));
    }

    @GetMapping("/pedido/{pedidoId}")
    public Conexao porPedido(@PathVariable Integer pedidoId) {
        return service.buscarPorPedido(pedidoId).orElseThrow(
                () -> new NoSuchElementException(
                        "Conexão não encontrada para este pedido."));
    }

    @GetMapping("/ajudante/{usuarioId}")
    public List<Conexao> porAjudante(
            @PathVariable Integer usuarioId) {

        return service.buscarPorAjudante(usuarioId);
    }

    @GetMapping("/status/{status}")
    public List<Conexao> porStatus(
            @PathVariable StatusConexao status) {

        return service.buscarPorStatus(status);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Conexao criar(@RequestBody Conexao conexao) {

        conexao.setId(null);
        conexao.setStatus(StatusConexao.PENDENTE);

        return service.salvar(conexao);
    }

    @PatchMapping("/{id}/status")
    public Conexao atualizarStatus(
            @PathVariable Integer id,
            @Valid @RequestBody AtualizacaoStatus dados) {

        return service.atualizarStatus(id, dados.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Integer id) {
        service.excluir(id);
    }

    @GetMapping("/participante/{usuarioId}")
    public List<Conexao> porParticipante(
            @PathVariable Integer usuarioId) {

        return service.buscarPorParticipante(usuarioId);
    }

    // Oculta a conversa somente para o usuário informado.
    @PatchMapping("/{id}/ocultar/{usuarioId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void ocultar(
            @PathVariable Integer id,
            @PathVariable Integer usuarioId) {

        service.ocultarParaUsuario(id, usuarioId);
    }

    public record AtualizacaoStatus(
            @NotNull(message = "Informe o novo status da conexão.")
            StatusConexao status) {
    }
}
