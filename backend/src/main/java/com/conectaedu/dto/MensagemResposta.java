package com.conectaedu.dto;

import com.conectaedu.model.Mensagem;
import java.time.LocalDateTime;

public class MensagemResposta {

    private Integer id;
    private Integer remetenteId;
    private String mensagem;
    private LocalDateTime dataEnvio;
    private Boolean lida;

    public MensagemResposta(Mensagem mensagem) {
        this.id = mensagem.getId();
        this.remetenteId = mensagem.getRemetente().getId();
        this.mensagem = mensagem.getMensagem();
        this.dataEnvio = mensagem.getDataEnvio();
        this.lida = mensagem.getLida();
    }

    public Integer getId() {
        return id;
    }

    public Integer getRemetenteId() {
        return remetenteId;
    }

    public String getMensagem() {
        return mensagem;
    }

    public LocalDateTime getDataEnvio() {
        return dataEnvio;
    }

    public Boolean getLida() {
        return lida;
    }
}