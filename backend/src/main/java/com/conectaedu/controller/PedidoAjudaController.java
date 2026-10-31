
package com.conectaedu.controller;

import com.conectaedu.dto.PedidoAjudaCadastro;
import com.conectaedu.dto.PedidoAjudaResposta;
import com.conectaedu.model.PedidoAjuda;
import com.conectaedu.model.StatusPedido;
import com.conectaedu.service.PedidoAjudaService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoAjudaController {

    private final PedidoAjudaService service;

    public PedidoAjudaController(PedidoAjudaService service) {
        this.service = service;
    }

    private PedidoAjudaResposta converter(PedidoAjuda pedido) {
        return new PedidoAjudaResposta(pedido);
    }

    private List<PedidoAjudaResposta> converterLista(
            List<PedidoAjuda> pedidos) {
        return pedidos.stream()
                .map(this::converter)
                .collect(Collectors.toList());
    }

    @GetMapping
    public List<PedidoAjudaResposta> listar() {
        return converterLista(service.listarTodos());
    }

    @GetMapping("/abertos")
    public List<PedidoAjudaResposta> listarAbertos() {
        return converterLista(service.listarAbertos());
    }

    @GetMapping("/{id}")
    public PedidoAjudaResposta buscar(@PathVariable Integer id) {
        PedidoAjuda pedido = service.buscarPorId(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "Pedido de ajuda não encontrado."));

        return converter(pedido);
    }

    @GetMapping("/usuario/{usuarioId}")
    public List<PedidoAjudaResposta> porUsuario(
            @PathVariable Integer usuarioId) {
        return converterLista(service.buscarPorUsuario(usuarioId));
    }

    @GetMapping("/disciplina/{disciplinaId}")
    public List<PedidoAjudaResposta> porDisciplina(
            @PathVariable Integer disciplinaId) {
        return converterLista(service.buscarPorDisciplina(disciplinaId));
    }

    @GetMapping("/status/{status}")
    public List<PedidoAjudaResposta> porStatus(
            @PathVariable StatusPedido status) {
        return converterLista(service.buscarPorStatus(status));
    }

    @GetMapping("/responsavel/{usuarioId}")
    public List<PedidoAjudaResposta> porResponsavel(
            @PathVariable Integer usuarioId) {
        return converterLista(service.buscarPorResponsavel(usuarioId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoAjudaResposta criar(
            @RequestBody PedidoAjudaCadastro dados) {
        return converter(service.cadastrar(dados));
    }

    @PutMapping("/{pedidoId}/assumir/{usuarioId}")
    public PedidoAjudaResposta assumir(
            @PathVariable Integer pedidoId,
            @PathVariable Integer usuarioId) {
        return converter(service.assumir(pedidoId, usuarioId));
    }

    @PutMapping("/{pedidoId}/concluir/{usuarioId}")
    public PedidoAjudaResposta concluir(
            @PathVariable Integer pedidoId,
            @PathVariable Integer usuarioId) {
        return converter(service.concluir(pedidoId, usuarioId));
    }

    @PutMapping("/{pedidoId}/cancelar/{usuarioId}")
    public PedidoAjudaResposta cancelar(
            @PathVariable Integer pedidoId,
            @PathVariable Integer usuarioId) {
        return converter(service.cancelar(pedidoId, usuarioId));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Integer id) {
        service.excluir(id);
    }
}
