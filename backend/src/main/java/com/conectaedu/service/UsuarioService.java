package com.conectaedu.service;

import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.conectaedu.dto.LoginRequest;
import com.conectaedu.dto.UsuarioCadastro;
import com.conectaedu.dto.UsuarioPerfilAtualizacao;
import com.conectaedu.dto.UsuarioResposta;
import com.conectaedu.model.StatusConta;
import com.conectaedu.model.TipoUsuario;
import com.conectaedu.model.Usuario;
import com.conectaedu.repository.UsuarioRepository;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final NotificacaoService notificacaoService;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            NotificacaoService notificacaoService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.notificacaoService = notificacaoService;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResposta> listarTodos() {
        return usuarioRepository.findAll()
                .stream()
                .map(this::paraResposta)
                .toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResposta buscarPorId(Integer id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado"));

        return paraResposta(usuario);
    }

    @Transactional
    public UsuarioResposta cadastrar(UsuarioCadastro dados) {
        String email = dados.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (usuarioRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Este e-mail já está cadastrado");
        }

        Usuario usuario = new Usuario();

        usuario.setNome(dados.nome().trim());
        usuario.setEmail(email);
        usuario.setSenhaHash(
                passwordEncoder.encode(dados.senha()));
        usuario.setTelefone(dados.telefone());
        usuario.setInstituicao(dados.instituicao());
        usuario.setCurso(dados.curso());
        usuario.setFotoPerfil(dados.fotoPerfil());
        usuario.setBiografia(dados.biografia());

        usuario.setTipoUsuario(TipoUsuario.ESTUDANTE);
        usuario.setStatusConta(StatusConta.ATIVA);

        Usuario salvo = usuarioRepository.save(usuario);

        notificacaoService.criar(
                salvo.getId(),
                "Bem-vindo ao ConectaEdu!",
                "Sua conta foi criada. Encontre estudantes, compartilhe conhecimentos e aprenda em conjunto.",
                "BEM_VINDO");

        return paraResposta(salvo);
    }

    @Transactional(readOnly = true)
    public UsuarioResposta login(LoginRequest dados) {
        String email = dados.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "E-mail ou senha inválidos"));

        if (!passwordEncoder.matches(
                dados.senha(),
                usuario.getSenhaHash())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "E-mail ou senha inválidos");
        }

        if (usuario.getStatusConta() != StatusConta.ATIVA) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Esta conta não está ativa");
        }

        return paraResposta(usuario);
    }

    @Transactional
    public UsuarioResposta atualizarPerfil(
            Integer id,
            UsuarioPerfilAtualizacao dados) {

        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado"));

        usuario.setTelefone(normalizar(dados.telefone()));
        usuario.setInstituicao(normalizar(dados.instituicao()));
        usuario.setCurso(normalizar(dados.curso()));
        usuario.setFotoPerfil(normalizar(dados.fotoPerfil()));
        usuario.setBiografia(normalizar(dados.biografia()));

        Usuario atualizado = usuarioRepository.save(usuario);

        return paraResposta(atualizado);
    }

    private String normalizar(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }

        return valor.trim();
    }

    private UsuarioResposta paraResposta(Usuario usuario) {
        return new UsuarioResposta(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getTelefone(),
                usuario.getInstituicao(),
                usuario.getCurso(),
                usuario.getFotoPerfil(),
                usuario.getBiografia()
        );
    }
}