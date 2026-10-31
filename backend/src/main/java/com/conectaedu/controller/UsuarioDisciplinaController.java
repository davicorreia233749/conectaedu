
package com.conectaedu.controller;

import com.conectaedu.model.TipoVinculo;
import com.conectaedu.model.UsuarioDisciplina;
import com.conectaedu.repository.UsuarioDisciplinaRepository;
import com.conectaedu.service.UsuarioDisciplinaService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/usuario-disciplinas")
public class UsuarioDisciplinaController {

    private final UsuarioDisciplinaRepository repository;
    private final UsuarioDisciplinaService service;

    public UsuarioDisciplinaController(
            UsuarioDisciplinaRepository repository,
            UsuarioDisciplinaService service) {

        this.repository = repository;
        this.service = service;
    }

    @GetMapping("/usuario/{usuarioId}")
    public List<UsuarioDisciplina> buscarPorUsuario(
            @PathVariable Integer usuarioId) {

        validarId(usuarioId);
        return service.buscarPorUsuario(usuarioId);
    }

    @GetMapping("/usuario/{usuarioId}/oferece-ajuda")
    public List<Map<String, Object>> disciplinasOferecidas(
            @PathVariable Integer usuarioId) {

        validarId(usuarioId);

        List<UsuarioDisciplina> registros =
                repository.findByUsuario_IdAndTipo(
                        usuarioId,
                        TipoVinculo.OFERECE_AJUDA
                );

        return registros.stream()
                .filter(registro ->
                        Boolean.TRUE.equals(registro.getAtendimentoAtivo()))
                .filter(registro -> registro.getDisciplina() != null)
                .map(registro -> Map.<String, Object>of(
                        "id", registro.getDisciplina().getId(),
                        "nome", registro.getDisciplina().getNome()
                ))
                .distinct()
                .toList();
    }

    @GetMapping("/compativeis/{usuarioId}")
    public List<com.conectaedu.dto.EstudanteCompativelResposta>
            estudantesCompativeis(@PathVariable Integer usuarioId) {

        validarId(usuarioId);
        return service.buscarEstudantesCompativeis(usuarioId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioDisciplina cadastrar(
            @RequestBody UsuarioDisciplina vinculo) {

        return service.salvar(vinculo);
    }

    @PutMapping("/{id}")
    public UsuarioDisciplina atualizar(
            @PathVariable Integer id,
            @RequestBody UsuarioDisciplina dados) {

        if (dados.getUsuario() == null
                || dados.getUsuario().getId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Informe o usuário responsável pelo vínculo."
            );
        }

        return service.atualizar(
                id,
                dados.getUsuario().getId(),
                dados
        );
    }

    @PatchMapping("/{id}/atendimento")
    public UsuarioDisciplina alterarAtendimento(
            @PathVariable Integer id,
            @RequestParam Integer usuarioId,
            @RequestParam Boolean ativo) {

        return service.alterarAtendimento(id, usuarioId, ativo);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(
            @PathVariable Integer id,
            @RequestParam Integer usuarioId) {

        service.excluir(id, usuarioId);
    }

    private void validarId(Integer id) {

        if (id == null || id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "ID inválido."
            );
        }
    }
}
