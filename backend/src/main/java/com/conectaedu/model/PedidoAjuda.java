
package com.conectaedu.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "pedido_ajuda")
public class PedidoAjuda {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_pedido")
	private Integer id;

	// Aluno que criou o pedido
	@ManyToOne
	@JoinColumn(name = "id_usuario", nullable = false)
	private Usuario usuario;

	// Aluno que assumiu o atendimento
	@ManyToOne
	@JoinColumn(name = "id_responsavel")
	private Usuario responsavel;

	@ManyToOne
	@JoinColumn(name = "id_disciplina", nullable = false)
	private Disciplina disciplina;

	@Column(nullable = false, length = 150)
	private String titulo;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String descricao;

	@Enumerated(EnumType.STRING)
	@Column(name = "status", nullable = false)
	private StatusPedido status = StatusPedido.ABERTO;

	@Column(name = "data_pedido", insertable = false, updatable = false)
	private LocalDateTime dataPedido;

	@Column(name = "data_atualizacao", insertable = false, updatable = false)
	private LocalDateTime dataAtualizacao;

	public PedidoAjuda() {
	}

	public Integer getId() {
		return id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

	public Usuario getUsuario() {
		return usuario;
	}

	public void setUsuario(Usuario usuario) {
		this.usuario = usuario;
	}

	public Usuario getResponsavel() {
		return responsavel;
	}

	public void setResponsavel(Usuario responsavel) {
		this.responsavel = responsavel;
	}

	public Disciplina getDisciplina() {
		return disciplina;
	}

	public void setDisciplina(Disciplina disciplina) {
		this.disciplina = disciplina;
	}

	public String getTitulo() {
		return titulo;
	}

	public void setTitulo(String titulo) {
		this.titulo = titulo;
	}

	public String getDescricao() {
		return descricao;
	}

	public void setDescricao(String descricao) {
		this.descricao = descricao;
	}

	public StatusPedido getStatus() {
		return status;
	}

	public void setStatus(StatusPedido status) {
		this.status = status;
	}

	public LocalDateTime getDataPedido() {
		return dataPedido;
	}

	public LocalDateTime getDataAtualizacao() {
		return dataAtualizacao;
	}
}
