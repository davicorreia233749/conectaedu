package com.conectaedu.repository;

import com.conectaedu.model.Notificacao;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificacaoRepository
        extends JpaRepository<Notificacao, Integer> {

    List<Notificacao> findByUsuarioIdOrderByDataCriacaoDesc(
            Integer usuarioId);

    List<Notificacao> findByUsuarioIdAndLidaFalseOrderByDataCriacaoDesc(
            Integer usuarioId);
}