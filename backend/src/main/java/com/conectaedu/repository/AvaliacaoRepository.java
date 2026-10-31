package com.conectaedu.repository;

import com.conectaedu.model.Avaliacao;
import com.conectaedu.model.StatusConexao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AvaliacaoRepository
        extends JpaRepository<Avaliacao, Integer> {

    List<Avaliacao> findByConexaoId(Integer conexaoId);

    List<Avaliacao> findByAvaliadorId(Integer avaliadorId);

    @Query("""
            SELECT a
            FROM Avaliacao a
            WHERE a.conexao.usuarioAjudante.id = :usuarioId
            AND a.conexao.status = :status
            AND a.avaliador.id = a.conexao.pedido.usuario.id
            ORDER BY a.dataAvaliacao DESC
            """)
    List<Avaliacao> findAvaliacoesRecebidasPorAjudante(
            @Param("usuarioId") Integer usuarioId,
            @Param("status") StatusConexao status);
}