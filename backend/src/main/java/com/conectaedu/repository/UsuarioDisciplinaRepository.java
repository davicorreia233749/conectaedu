
package com.conectaedu.repository;

import com.conectaedu.model.TipoVinculo;
import com.conectaedu.model.UsuarioDisciplina;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UsuarioDisciplinaRepository
        extends JpaRepository<UsuarioDisciplina, Integer> {

    List<UsuarioDisciplina> findByUsuarioId(Integer usuarioId);

    List<UsuarioDisciplina> findByDisciplinaId(Integer disciplinaId);

    List<UsuarioDisciplina> findByUsuario_IdAndTipo(
            Integer usuarioId,
            TipoVinculo tipo
    );

    Optional<UsuarioDisciplina> findByIdAndUsuario_Id(
            Integer id,
            Integer usuarioId
    );

    boolean existsByUsuario_IdAndDisciplina_IdAndTipo(
            Integer usuarioId,
            Integer disciplinaId,
            TipoVinculo tipo
    );
}
