package com.conectaedu.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "mensagem")
public class Mensagem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_mensagem")
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "id_conexao", nullable = false)
    private Conexao conexao;

    @ManyToOne
    @JoinColumn(name = "id_remetente", nullable = false)
    private Usuario remetente;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String mensagem;

    @Column(
        name = "data_envio",
        insertable = false,
        updatable = false
    )
    private LocalDateTime dataEnvio;

    @Column(name = "lida")
    private Boolean lida = false;

    @JsonIgnore
    @ManyToMany
    @JoinTable(
        name = "mensagem_oculta_usuario",
        joinColumns = @JoinColumn(name = "id_mensagem"),
        inverseJoinColumns = @JoinColumn(name = "id_usuario")
    )
    private Set<Usuario> ocultadaPor = new HashSet<>();

    public Mensagem() {}

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Conexao getConexao() {
        return conexao;
    }

    public void setConexao(Conexao conexao) {
        this.conexao = conexao;
    }

    public Usuario getRemetente() {
        return remetente;
    }

    public void setRemetente(Usuario remetente) {
        this.remetente = remetente;
    }

    public String getMensagem() {
        return mensagem;
    }

    public void setMensagem(String mensagem) {
        this.mensagem = mensagem;
    }

    public LocalDateTime getDataEnvio() {
        return dataEnvio;
    }

    public Boolean getLida() {
        return lida;
    }

    public void setLida(Boolean lida) {
        this.lida = lida;
    }

    public Set<Usuario> getOcultadaPor() {
        return ocultadaPor;
    }

    public void setOcultadaPor(Set<Usuario> ocultadaPor) {
        this.ocultadaPor = ocultadaPor;
    }
}