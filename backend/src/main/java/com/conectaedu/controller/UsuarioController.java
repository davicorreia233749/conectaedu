
package com.conectaedu.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.conectaedu.dto.LoginRequest;
import com.conectaedu.dto.UsuarioCadastro;
import com.conectaedu.dto.UsuarioPerfilAtualizacao;
import com.conectaedu.dto.UsuarioResposta;
import com.conectaedu.service.UsuarioService;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    public List<UsuarioResposta> listarTodos() {

        return usuarioService.listarTodos();
    }

    @GetMapping("/{id}")
    public UsuarioResposta buscarPorId(
            @PathVariable Integer id) {

        return usuarioService.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioResposta cadastrar(
            @Valid @RequestBody UsuarioCadastro dados) {

        return usuarioService.cadastrar(dados);
    }

    @PostMapping("/login")
    public UsuarioResposta login(
            @Valid @RequestBody LoginRequest dados) {

        return usuarioService.login(dados);
    }

    @PutMapping("/{id}/perfil")
    public UsuarioResposta atualizarPerfil(
            @PathVariable Integer id,
            @Valid @RequestBody UsuarioPerfilAtualizacao dados) {

        return usuarioService.atualizarPerfil(id, dados);
    }
}
