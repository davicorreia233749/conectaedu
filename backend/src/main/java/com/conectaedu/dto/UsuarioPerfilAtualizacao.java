
package com.conectaedu.dto;

import jakarta.validation.constraints.Size;

public record UsuarioPerfilAtualizacao(

    @Size(max = 20)
    String telefone,

    @Size(max = 150)
    String instituicao,

    @Size(max = 120)
    String curso,

    @Size(max = 255)
    String fotoPerfil,

    String biografia

) {}
