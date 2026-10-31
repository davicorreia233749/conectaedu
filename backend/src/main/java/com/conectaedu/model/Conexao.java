
package com.conectaedu.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "conexao")
public class Conexao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_conexao")
    private Integer id;

    @OneToOne
    @JoinColumn(name = "id_pedido", nullable = false, unique = true)
    private PedidoAjuda pedido;

    @ManyToOne
    @JoinColumn(name = "id_usuario_ajudante", nullable = false)
    private Usuario usuarioAjudante;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private StatusConexao status = StatusConexao.PENDENTE;

    @Column(name = "data_conexao",
            insertable = false, updatable = false)
    private LocalDateTime dataConexao;

    @JsonIgnore
    @ManyToMany
    @JoinTable(
        name = "conexao_oculta_usuario",
        joinColumns = @JoinColumn(name = "id_conexao"),
        inverseJoinColumns = @JoinColumn(name = "id_usuario")
    )
    private Set<Usuario> ocultadaPor = new HashSet<>();

    public Conexao() {}

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public PedidoAjuda getPedido() {
        return pedido;
    }

    public void setPedido(PedidoAjuda pedido) {
        this.pedido = pedido;
    }

    public Usuario getUsuarioAjudante() {
        return usuarioAjudante;
    }

    public void setUsuarioAjudante(Usuario usuarioAjudante) {
        this.usuarioAjudante = usuarioAjudante;
    }

    public StatusConexao getStatus() {
        return status;
    }

    public void setStatus(StatusConexao status) {
        this.status = status;
    }

    public LocalDateTime getDataConexao() {
        return dataConexao;
    }

    public Set<Usuario> getOcultadaPor() {
        return ocultadaPor;
    }

    public void setOcultadaPor(Set<Usuario> ocultadaPor) {
        this.ocultadaPor = ocultadaPor;
    }
}
