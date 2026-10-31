
package com.conectaedu.repository;

import com.conectaedu.model.Disciplina;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DisciplinaRepository
        extends JpaRepository<Disciplina, Integer> {

    boolean existsByNome(String nome);
}
