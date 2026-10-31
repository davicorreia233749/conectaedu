
package com.conectaedu.repository;

import com.conectaedu.model.Encontro;
import com.conectaedu.model.StatusEncontro;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EncontroRepository
        extends JpaRepository<Encontro, Integer> {

    List<Encontro> findByConexaoId(Integer conexaoId);

    List<Encontro> findByStatus(StatusEncontro status);
}
