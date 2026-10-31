
package com.conectaedu.dto;

import com.conectaedu.model.PedidoAjuda;
import java.time.LocalDateTime;

public class PedidoAjudaResposta {

    private Integer id;
    private String titulo;
    private String descricao;
    private String disciplina;
    private String status;
    private LocalDateTime dataPedido;
    private LocalDateTime dataAtualizacao;
    private UsuarioResumo usuario;
    private UsuarioResumo responsavel;

    public PedidoAjudaResposta(PedidoAjuda pedido) {
        this.id = pedido.getId();
        this.titulo = pedido.getTitulo();
        this.descricao = pedido.getDescricao();
        this.disciplina = pedido.getDisciplina().getNome();
        this.status = pedido.getStatus().name();
        this.dataPedido = pedido.getDataPedido();
        this.dataAtualizacao = pedido.getDataAtualizacao();

        if (pedido.getUsuario() != null) {
            this.usuario = new UsuarioResumo(
                pedido.getUsuario().getId(),
                pedido.getUsuario().getNome()
            );
        }

        if (pedido.getResponsavel() != null) {
            this.responsavel = new UsuarioResumo(
                pedido.getResponsavel().getId(),
                pedido.getResponsavel().getNome()
            );
        }
    }

    public Integer getId() { return id; }
    public String getTitulo() { return titulo; }
    public String getDescricao() { return descricao; }
    public String getDisciplina() { return disciplina; }
    public String getStatus() { return status; }
    public LocalDateTime getDataPedido() { return dataPedido; }
    public LocalDateTime getDataAtualizacao() { return dataAtualizacao; }
    public UsuarioResumo getUsuario() { return usuario; }
    public UsuarioResumo getResponsavel() { return responsavel; }

    public static class UsuarioResumo {
        private Integer id;
        private String nome;

        public UsuarioResumo(Integer id, String nome) {
            this.id = id;
            this.nome = nome;
        }

        public Integer getId() { return id; }
        public String getNome() { return nome; }
    }
}
