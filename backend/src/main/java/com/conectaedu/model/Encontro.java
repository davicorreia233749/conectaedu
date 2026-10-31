
package com.conectaedu.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "encontro")
public class Encontro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_encontro")
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "id_conexao", nullable = false)
    private Conexao conexao;

    @Column(nullable = false)
    private LocalDate data;

    @Column(nullable = false)
    private LocalTime horario;

    @Column(name = "local", length = 255)
    private String local;

    @Column(columnDefinition = "TEXT")
    private String observacao;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private StatusEncontro status = StatusEncontro.AGENDADO;

    public Encontro() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Conexao getConexao() { return conexao; }
    public void setConexao(Conexao conexao) {
        this.conexao = conexao;
    }

    public LocalDate getData() { return data; }
    public void setData(LocalDate data) { this.data = data; }

    public LocalTime getHorario() { return horario; }
    public void setHorario(LocalTime horario) {
        this.horario = horario;
    }

    public String getLocal() { return local; }
    public void setLocal(String local) { this.local = local; }

    public String getObservacao() { return observacao; }
    public void setObservacao(String observacao) {
        this.observacao = observacao;
    }

    public StatusEncontro getStatus() { return status; }
    public void setStatus(StatusEncontro status) {
        this.status = status;
    }
}
