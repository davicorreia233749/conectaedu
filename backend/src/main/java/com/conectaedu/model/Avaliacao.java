
package com.conectaedu.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "avaliacao")
public class Avaliacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_avaliacao")
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "id_conexao", nullable = false)
    private Conexao conexao;

    @ManyToOne
    @JoinColumn(name = "id_avaliador", nullable = false)
    private Usuario avaliador;

    @Column(name = "nota", columnDefinition = "TINYINT")
    private Integer nota;

    @Column(columnDefinition = "TEXT")
    private String comentario;

    @Column(name = "data_avaliacao",
            insertable = false, updatable = false)
    private LocalDateTime dataAvaliacao;

    public Avaliacao() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Conexao getConexao() { return conexao; }
    public void setConexao(Conexao conexao) {
        this.conexao = conexao;
    }

    public Usuario getAvaliador() { return avaliador; }
    public void setAvaliador(Usuario avaliador) {
        this.avaliador = avaliador;
    }

    public Integer getNota() { return nota; }
    public void setNota(Integer nota) { this.nota = nota; }

    public String getComentario() { return comentario; }
    public void setComentario(String comentario) {
        this.comentario = comentario;
    }

    public LocalDateTime getDataAvaliacao() {
        return dataAvaliacao;
    }
}
