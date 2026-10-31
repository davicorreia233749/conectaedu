package com.conectaedu.controller;

import com.conectaedu.model.Mensagem;
import com.conectaedu.service.MensagemService;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/mensagens")
public class MensagemController {

    private final MensagemService service;

    public MensagemController(MensagemService service) {
        this.service = service;
    }

    @GetMapping("/conexao/{id}/usuario/{usuarioId}")
    public List<Mensagem> porConexao(
            @PathVariable Integer id,
            @PathVariable Integer usuarioId) {

        return service.listarPorConexao(id, usuarioId);
    }

    @GetMapping("/nao-lidas/{id}")
    public List<Mensagem> naoLidas(@PathVariable Integer id) {
        return service.listarNaoLidas(id);
    }

    @GetMapping("/{id}")
    public Mensagem buscarPorId(@PathVariable Integer id) {
        return service.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Mensagem criar(@RequestBody Mensagem mensagem) {
        mensagem.setId(null);
        return service.salvar(mensagem);
    }

    @PatchMapping("/{id}/lida")
    public Mensagem marcarComoLida(@PathVariable Integer id) {
        return service.marcarComoLida(id);
    }

    @DeleteMapping("/{id}/usuario/{usuarioId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void ocultar(
            @PathVariable Integer id,
            @PathVariable Integer usuarioId) {

        service.ocultar(id, usuarioId);
    }
}