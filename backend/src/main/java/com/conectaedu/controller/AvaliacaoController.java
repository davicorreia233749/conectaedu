
package com.conectaedu.controller;

import com.conectaedu.model.Avaliacao;
import com.conectaedu.service.AvaliacaoService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/avaliacoes")
public class AvaliacaoController {

    private final AvaliacaoService service;

    public AvaliacaoController(AvaliacaoService service) {
        this.service = service;
    }

    @GetMapping("/conexao/{id}")
    public List<Avaliacao> porConexao(@PathVariable Integer id) {
        return service.listarPorConexao(id);
    }

    @GetMapping("/avaliador/{id}")
    public List<Avaliacao> porAvaliador(@PathVariable Integer id) {
        return service.listarPorAvaliador(id);
    }

    @GetMapping("/recebidas/{usuarioId}")
    public List<Avaliacao> recebidasPorUsuario(
            @PathVariable Integer usuarioId) {
        return service.listarRecebidasPorUsuario(usuarioId);
    }

    @GetMapping("/{id}")
    public Avaliacao buscar(@PathVariable Integer id) {
        return service.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Avaliacao criar(@RequestBody Avaliacao avaliacao) {
        if (avaliacao != null) {
            avaliacao.setId(null);
        }

        return service.salvar(avaliacao);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Integer id) {
        service.excluir(id);
    }
}
