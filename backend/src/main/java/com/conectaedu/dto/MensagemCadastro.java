package com.conectaedu.dto;

public class MensagemCadastro {

    private Integer remetenteId;
    private String mensagem;

    public MensagemCadastro() {
    }

    public Integer getRemetenteId() {
        return remetenteId;
    }

    public void setRemetenteId(Integer remetenteId) {
        this.remetenteId = remetenteId;
    }

    public String getMensagem() {
        return mensagem;
    }

    public void setMensagem(String mensagem) {
        this.mensagem = mensagem;
    }
}