package com.conectaedu.dto;

public record EstudanteCompativelResposta(

        Integer usuarioId,

        String nome,

        String instituicao,

        String curso,

        Integer disciplinaId,

        String disciplinaNome,

        String nivel,

        String descricaoExperiencia,

        Double mediaAvaliacoes,

        Integer totalAvaliacoes

) {

}