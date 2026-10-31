
package com.conectaedu.dto;

public class PedidoAjudaCadastro {

    private Integer usuarioId;
    private Integer ajudanteId;
    private Integer disciplinaId;
    private String titulo;
    private String descricao;

    public Integer getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(Integer usuarioId) {
        this.usuarioId = usuarioId;
    }

    public Integer getAjudanteId() {
        return ajudanteId;
    }

    public void setAjudanteId(Integer ajudanteId) {
        this.ajudanteId = ajudanteId;
    }

    public Integer getDisciplinaId() {
        return disciplinaId;
    }

    public void setDisciplinaId(Integer disciplinaId) {
        this.disciplinaId = disciplinaId;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }
}
