
package com.conectaedu.controller;

import com.conectaedu.model.Encontro;
import com.conectaedu.model.StatusEncontro;
import com.conectaedu.service.EncontroService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/encontros")
public class EncontroController {

    private final EncontroService service;

    public EncontroController(EncontroService service) {
        this.service = service;
    }

    @GetMapping
    public List<Encontro> listar() {
        return service.listarTodos();
    }

    @GetMapping("/{id}")
    public Encontro buscarPorId(@PathVariable Integer id) {
        return service.buscarPorId(id);
    }

    @GetMapping("/conexao/{id}")
    public List<Encontro> porConexao(@PathVariable Integer id) {
        return service.listarPorConexao(id);
    }

    @GetMapping("/status/{status}")
    public List<Encontro> porStatus(
            @PathVariable StatusEncontro status) {
        return service.listarPorStatus(status);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Encontro criar(@RequestBody Encontro encontro) {
        encontro.setId(null);
        return service.criar(encontro);
    }

    @PutMapping("/{id}")
    public Encontro atualizar(
            @PathVariable Integer id,
            @RequestBody Encontro encontro) {
        return service.atualizar(id, encontro);
    }

    @PatchMapping("/{id}/status")
    public Encontro atualizarStatus(
            @PathVariable Integer id,
            @Valid @RequestBody AtualizacaoStatus dados) {
        return service.atualizarStatus(id, dados.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Integer id) {
        service.excluir(id);
    }

    public record AtualizacaoStatus(
            @NotNull(message = "Informe o novo status do encontro.")
            StatusEncontro status) {
    }
}
