
package com.conectaedu.repository;

import com.conectaedu.model.Conexao;
import com.conectaedu.model.StatusConexao;
import com.conectaedu.model.StatusPedido;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConexaoRepository
        extends JpaRepository<Conexao, Integer> {

    Optional<Conexao> findByPedidoId(Integer pedidoId);

    List<Conexao> findByUsuarioAjudanteId(Integer usuarioId);

    List<Conexao> findByStatus(StatusConexao status);

    List<Conexao> findByPedidoUsuarioIdOrUsuarioAjudanteId(
            Integer solicitanteId,
            Integer ajudanteId
    );

    // Lista somente as conexões visíveis para determinado participante.
    @Query("""
        SELECT c
        FROM Conexao c
        WHERE (
            c.pedido.usuario.id = :usuarioId
            OR c.usuarioAjudante.id = :usuarioId
        )
        AND NOT EXISTS (
            SELECT u.id
            FROM Conexao cOculta
            JOIN cOculta.ocultadaPor u
            WHERE cOculta.id = c.id
              AND u.id = :usuarioId
        )
        """)
    List<Conexao> buscarVisiveisPorParticipante(
            @Param("usuarioId") Integer usuarioId
    );

    // Verifica conexão ativa entre dois estudantes na mesma disciplina,
    // ignorando o pedido atual.
    @Query("""
        SELECT CASE WHEN COUNT(c) > 0 THEN true ELSE false END
        FROM Conexao c
        WHERE c.pedido.id <> :pedidoId
          AND c.pedido.disciplina.id = :disciplinaId
          AND c.status IN :statusAtivos
          AND c.pedido.status IN :statusPedidosAtivos
          AND (
              (c.pedido.usuario.id = :usuario1
               AND c.usuarioAjudante.id = :usuario2)
              OR
              (c.pedido.usuario.id = :usuario2
               AND c.usuarioAjudante.id = :usuario1)
          )
        """)
    boolean existeConexaoAtivaEntreUsuariosNaDisciplina(
            @Param("usuario1") Integer usuario1,
            @Param("usuario2") Integer usuario2,
            @Param("disciplinaId") Integer disciplinaId,
            @Param("pedidoId") Integer pedidoId,
            @Param("statusAtivos") List<StatusConexao> statusAtivos,
            @Param("statusPedidosAtivos") List<StatusPedido> statusPedidosAtivos
    );

    // Verifica conexão ativa entre dois estudantes na mesma disciplina.
    @Query("""
        SELECT CASE WHEN COUNT(c) > 0 THEN true ELSE false END
        FROM Conexao c
        WHERE c.pedido.disciplina.id = :disciplinaId
          AND c.status IN :statusAtivos
          AND c.pedido.status IN :statusPedidosAtivos
          AND (
              (c.pedido.usuario.id = :usuario1
               AND c.usuarioAjudante.id = :usuario2)
              OR
              (c.pedido.usuario.id = :usuario2
               AND c.usuarioAjudante.id = :usuario1)
          )
        """)
    boolean existeConexaoAtivaEntreUsuarios(
            @Param("usuario1") Integer usuario1,
            @Param("usuario2") Integer usuario2,
            @Param("disciplinaId") Integer disciplinaId,
            @Param("statusAtivos") List<StatusConexao> statusAtivos,
            @Param("statusPedidosAtivos") List<StatusPedido> statusPedidosAtivos
    );
}
