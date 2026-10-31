
package com.conectaedu.repository;

import com.conectaedu.model.Mensagem;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MensagemRepository
        extends JpaRepository<Mensagem, Integer> {

    List<Mensagem> findByConexaoIdOrderByDataEnvioAsc(
            Integer conexaoId);

    List<Mensagem> findByConexaoIdAndLidaFalse(
            Integer conexaoId);
}
