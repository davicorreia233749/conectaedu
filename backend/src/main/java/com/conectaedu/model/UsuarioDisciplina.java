
package com.conectaedu.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "usuario_disciplina")
public class UsuarioDisciplina {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_usuario_disciplina")
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "id_usuario", nullable = false)
    private Usuario usuario;

    @ManyToOne
    @JoinColumn(name = "id_disciplina", nullable = false)
    private Disciplina disciplina;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoVinculo tipo;

    @Enumerated(EnumType.STRING)
    @Column(name = "nivel")
    private NivelConhecimento nivel;

    @Column(name = "descricao_experiencia", columnDefinition = "TEXT")
    private String descricaoExperiencia;

    @Column(name = "atendimento_ativo", nullable = false)
    private Boolean atendimentoAtivo = true;

    @Column(name = "data_cadastro",
            insertable = false, updatable = false)
    private LocalDateTime dataCadastro;

    public UsuarioDisciplina() {}

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public Disciplina getDisciplina() {
        return disciplina;
    }

    public void setDisciplina(Disciplina disciplina) {
        this.disciplina = disciplina;
    }

    public TipoVinculo getTipo() {
        return tipo;
    }

    public void setTipo(TipoVinculo tipo) {
        this.tipo = tipo;
    }

    public NivelConhecimento getNivel() {
        return nivel;
    }

    public void setNivel(NivelConhecimento nivel) {
        this.nivel = nivel;
    }

    public String getDescricaoExperiencia() {
        return descricaoExperiencia;
    }

    public void setDescricaoExperiencia(String descricaoExperiencia) {
        this.descricaoExperiencia = descricaoExperiencia;
    }

    public Boolean getAtendimentoAtivo() {
        return atendimentoAtivo;
    }

    public void setAtendimentoAtivo(Boolean atendimentoAtivo) {
        this.atendimentoAtivo = atendimentoAtivo;
    }

    public LocalDateTime getDataCadastro() {
        return dataCadastro;
    }
}
