
package com.conectaedu.service;

import com.conectaedu.dto.EstudanteCompativelResposta;
import com.conectaedu.model.TipoVinculo;
import com.conectaedu.model.Disciplina;
import com.conectaedu.model.Usuario;
import com.conectaedu.model.UsuarioDisciplina;
import com.conectaedu.model.StatusConexao;
import com.conectaedu.repository.DisciplinaRepository;
import com.conectaedu.repository.UsuarioDisciplinaRepository;
import com.conectaedu.repository.UsuarioRepository;
import com.conectaedu.repository.ConexaoRepository;
import com.conectaedu.repository.AvaliacaoRepository;
import com.conectaedu.model.Conexao;
import com.conectaedu.model.Avaliacao;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UsuarioDisciplinaService {

    private final UsuarioDisciplinaRepository repository;
    private final UsuarioRepository usuarioRepository;
    private final DisciplinaRepository disciplinaRepository;
    private final ConexaoRepository conexaoRepository;
    private final AvaliacaoRepository avaliacaoRepository;

    public UsuarioDisciplinaService(
            UsuarioDisciplinaRepository repository,
            UsuarioRepository usuarioRepository,
            DisciplinaRepository disciplinaRepository,
            ConexaoRepository conexaoRepository,
            AvaliacaoRepository avaliacaoRepository) {

        this.repository = repository;
        this.usuarioRepository = usuarioRepository;
        this.disciplinaRepository = disciplinaRepository;
        this.conexaoRepository = conexaoRepository;
        this.avaliacaoRepository = avaliacaoRepository;
    }

    @Transactional(readOnly = true)
    public List<UsuarioDisciplina> listarTodos() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public UsuarioDisciplina buscarPorId(Integer id) {
        validarId(id);

        return repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "Vínculo entre usuário e disciplina não encontrado."
                ));
    }

    @Transactional(readOnly = true)
    public List<UsuarioDisciplina> buscarPorUsuario(Integer usuarioId) {
        validarId(usuarioId);
        return repository.findByUsuarioId(usuarioId);
    }

    @Transactional(readOnly = true)
    public List<UsuarioDisciplina> buscarPorDisciplina(Integer disciplinaId) {
        validarId(disciplinaId);
        return repository.findByDisciplinaId(disciplinaId);
    }

    @Transactional(readOnly = true)
    public List<EstudanteCompativelResposta> buscarEstudantesCompativeis(
            Integer usuarioId) {

        validarId(usuarioId);

        if (!usuarioRepository.existsById(usuarioId)) {
            throw new NoSuchElementException("Usuário não encontrado.");
        }

        List<UsuarioDisciplina> vinculosDoUsuario =
                repository.findByUsuarioId(usuarioId);

        List<EstudanteCompativelResposta> resultado =
                new ArrayList<>();

        for (UsuarioDisciplina necessidade : vinculosDoUsuario) {

            if (necessidade == null
                    || necessidade.getTipo() != TipoVinculo.PRECISA_AJUDA
                    || necessidade.getDisciplina() == null
                    || necessidade.getDisciplina().getId() == null) {
                continue;
            }

            Integer disciplinaId = necessidade.getDisciplina().getId();

            List<UsuarioDisciplina> ofertas =
                    repository.findByDisciplinaId(disciplinaId);

            for (UsuarioDisciplina oferta : ofertas) {

                if (oferta == null
                        || oferta.getTipo() != TipoVinculo.OFERECE_AJUDA
                        || !Boolean.TRUE.equals(oferta.getAtendimentoAtivo())
                        || oferta.getUsuario() == null
                        || oferta.getUsuario().getId() == null
                        || oferta.getDisciplina() == null) {
                    continue;
                }

                Integer ajudanteId = oferta.getUsuario().getId();

                if (Objects.equals(ajudanteId, usuarioId)) {
                    continue;
                }

                Usuario ajudante = oferta.getUsuario();
                Disciplina disciplina = oferta.getDisciplina();

                List<Conexao> conexoes =
                        conexaoRepository.findByUsuarioAjudanteId(ajudanteId);

                double somaNotas = 0.0;
                int totalAvaliacoes = 0;

                for (Conexao conexao : conexoes) {

                    if (conexao.getStatus() != StatusConexao.CONCLUIDA
                            || conexao.getPedido() == null
                            || conexao.getPedido().getUsuario() == null) {
                        continue;
                    }

                    Integer solicitanteId =
                            conexao.getPedido().getUsuario().getId();

                    List<Avaliacao> avaliacoes =
                            avaliacaoRepository.findByConexaoId(conexao.getId());

                    for (Avaliacao avaliacao : avaliacoes) {

                        if (avaliacao.getAvaliador() != null
                                && Objects.equals(
                                        avaliacao.getAvaliador().getId(),
                                        solicitanteId)) {

                            somaNotas += avaliacao.getNota();
                            totalAvaliacoes++;
                        }
                    }
                }

                double mediaAvaliacoes = totalAvaliacoes == 0
                        ? 0.0
                        : somaNotas / totalAvaliacoes;

                resultado.add(new EstudanteCompativelResposta(
                        ajudante.getId(),
                        ajudante.getNome(),
                        ajudante.getInstituicao(),
                        ajudante.getCurso(),
                        disciplina.getId(),
                        disciplina.getNome(),
                        oferta.getNivel() == null
                                ? null
                                : oferta.getNivel().name(),
                        oferta.getDescricaoExperiencia(),
                        mediaAvaliacoes,
                        totalAvaliacoes
                ));
            }
        }

        return resultado.stream()
                .distinct()
                .sorted(
                        Comparator.comparing(
                                EstudanteCompativelResposta::disciplinaNome,
                                Comparator.nullsLast(
                                        String.CASE_INSENSITIVE_ORDER
                                )
                        ).thenComparing(
                                EstudanteCompativelResposta::nome,
                                Comparator.nullsLast(
                                        String.CASE_INSENSITIVE_ORDER
                                )
                        )
                )
                .toList();
    }

    @Transactional
    public UsuarioDisciplina salvar(UsuarioDisciplina vinculo) {

        if (vinculo == null) {
            throw new IllegalArgumentException(
                    "Os dados do vínculo são obrigatórios."
            );
        }

        if (vinculo.getUsuario() == null
                || vinculo.getUsuario().getId() == null) {
            throw new IllegalArgumentException("Informe o usuário.");
        }

        if (vinculo.getDisciplina() == null
                || vinculo.getDisciplina().getId() == null) {
            throw new IllegalArgumentException("Informe a disciplina.");
        }

        if (vinculo.getTipo() == null) {
            throw new IllegalArgumentException("Informe o tipo de vínculo.");
        }

        Usuario usuario = usuarioRepository
                .findById(vinculo.getUsuario().getId())
                .orElseThrow(() -> new NoSuchElementException(
                        "Usuário não encontrado."
                ));

        Disciplina disciplina = disciplinaRepository
                .findById(vinculo.getDisciplina().getId())
                .orElseThrow(() -> new NoSuchElementException(
                        "Disciplina não encontrada."
                ));

        boolean duplicado =
                repository.existsByUsuario_IdAndDisciplina_IdAndTipo(
                        usuario.getId(),
                        disciplina.getId(),
                        vinculo.getTipo()
                );

        if (duplicado) {
            throw new IllegalArgumentException(
                    "Você já cadastrou essa disciplina com esse tipo."
            );
        }

        vinculo.setUsuario(usuario);
        vinculo.setDisciplina(disciplina);

        if (vinculo.getAtendimentoAtivo() == null) {
            vinculo.setAtendimentoAtivo(true);
        }

        return repository.save(vinculo);
    }

    @Transactional
    public UsuarioDisciplina atualizar(
            Integer id,
            Integer usuarioId,
            UsuarioDisciplina dados) {

        validarId(id);
        validarId(usuarioId);

        if (dados == null || dados.getTipo() == null) {
            throw new IllegalArgumentException(
                    "Informe os dados e o tipo do vínculo."
            );
        }

        UsuarioDisciplina existente = repository
                .findByIdAndUsuario_Id(id, usuarioId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Vínculo não encontrado para este usuário."
                ));

        boolean duplicado =
                repository.existsByUsuario_IdAndDisciplina_IdAndTipo(
                        usuarioId,
                        existente.getDisciplina().getId(),
                        dados.getTipo()
                );

        if (duplicado && existente.getTipo() != dados.getTipo()) {
            throw new IllegalArgumentException(
                    "Você já possui essa disciplina cadastrada com esse tipo."
            );
        }

        existente.setTipo(dados.getTipo());
        existente.setNivel(dados.getNivel());
        existente.setDescricaoExperiencia(
                normalizarDescricao(dados.getDescricaoExperiencia())
        );

        if (dados.getTipo() == TipoVinculo.PRECISA_AJUDA) {
            existente.setAtendimentoAtivo(true);
        }

        return repository.save(existente);
    }

    @Transactional
    public UsuarioDisciplina alterarAtendimento(
            Integer id,
            Integer usuarioId,
            Boolean ativo) {

        validarId(id);
        validarId(usuarioId);

        if (ativo == null) {
            throw new IllegalArgumentException(
                    "Informe se o atendimento ficará ativo."
            );
        }

        UsuarioDisciplina existente = repository
                .findByIdAndUsuario_Id(id, usuarioId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Vínculo não encontrado para este usuário."
                ));

        if (existente.getTipo() != TipoVinculo.OFERECE_AJUDA) {
            throw new IllegalArgumentException(
                    "Somente disciplinas oferecidas podem ter o atendimento alterado."
            );
        }

        existente.setAtendimentoAtivo(ativo);

        return repository.save(existente);
    }

    @Transactional
    public void excluir(Integer id, Integer usuarioId) {

        validarId(id);
        validarId(usuarioId);

        UsuarioDisciplina existente = repository
                .findByIdAndUsuario_Id(id, usuarioId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Vínculo não encontrado para este usuário."
                ));

        repository.delete(existente);
    }

    private String normalizarDescricao(String descricao) {

        if (descricao == null) {
            return null;
        }

        String normalizada = descricao.trim();

        return normalizada.isEmpty() ? null : normalizada;
    }

    private void validarId(Integer id) {

        if (id == null || id <= 0) {
            throw new IllegalArgumentException(
                    "O identificador deve ser um número positivo."
            );
        }
    }
}
