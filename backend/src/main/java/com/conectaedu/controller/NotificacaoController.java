
package com.conectaedu.controller;

import com.conectaedu.model.Notificacao;
import com.conectaedu.service.NotificacaoService;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notificacoes")
public class NotificacaoController {

    private final NotificacaoService service;

    public NotificacaoController(NotificacaoService service) {
        this.service = service;
    }

    @GetMapping("/usuario/{id}")
    public List<Notificacao> porUsuario(@PathVariable Integer id) {
        return service.listarPorUsuario(id);
    }

    @GetMapping("/nao-lidas/{id}")
    public List<Notificacao> naoLidas(@PathVariable Integer id) {
        return service.listarNaoLidas(id);
    }

    @GetMapping("/{id}")
    public Notificacao buscarPorId(@PathVariable Integer id) {
        return service.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Notificacao criar(@RequestBody Notificacao notificacao) {
        notificacao.setId(null);
        return service.salvar(notificacao);
    }

    @PatchMapping("/{id}/lida")
    public Notificacao marcarComoLida(@PathVariable Integer id) {
        return service.marcarComoLida(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Integer id) {
        service.excluir(id);
    }
}
