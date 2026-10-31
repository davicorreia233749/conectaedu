
package com.conectaedu.repository;

import com.conectaedu.model.PedidoAjuda;
import com.conectaedu.model.StatusPedido;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PedidoAjudaRepository
        extends JpaRepository<PedidoAjuda, Integer> {

    List<PedidoAjuda> findByUsuarioId(Integer usuarioId);

    List<PedidoAjuda> findByDisciplinaId(Integer disciplinaId);

    List<PedidoAjuda> findByStatus(StatusPedido status);

    List<PedidoAjuda> findByStatusOrderByDataPedidoDesc(
            StatusPedido status);

    List<PedidoAjuda> findByResponsavel_Id(Integer responsavelId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM PedidoAjuda p WHERE p.id = :id")
    Optional<PedidoAjuda> buscarPorIdComBloqueio(
            @Param("id") Integer id);
}
