	
	package com.conectaedu.model;
	
	import com.fasterxml.jackson.annotation.JsonIgnore;
	import jakarta.persistence.*;
	import java.time.LocalDateTime;
	
	@Entity
	@Table(name = "usuario")
	public class Usuario {
	
	    @Id
	    @GeneratedValue(strategy = GenerationType.IDENTITY)
	    @Column(name = "id_usuario")
	    private Integer id;
	
	    @Column(nullable = false, length = 120)
	    private String nome;
	
	    @Column(nullable = false, length = 150, unique = true)
	    private String email;
	
	    @JsonIgnore
	    @Column(name = "senha_hash", nullable = false, length = 255)
	    private String senhaHash;
	
	    @Column(length = 20)
	    private String telefone;
	
	    @Column(length = 150)
	    private String instituicao;
	
	    @Column(length = 120)
	    private String curso;
	
	    @Column(name = "foto_perfil", length = 255)
	    private String fotoPerfil;
	
	    @Column(columnDefinition = "TEXT")
	    private String biografia;
	
	    @Enumerated(EnumType.STRING)
	    @Column(name = "tipo_usuario")
	    private TipoUsuario tipoUsuario = TipoUsuario.ESTUDANTE;
	
	    @Column(
	        name = "data_cadastro",
	        insertable = false,
	        updatable = false
	    )
	    private LocalDateTime dataCadastro;
	
	    @Enumerated(EnumType.STRING)
	    @Column(name = "status_conta")
	    private StatusConta statusConta = StatusConta.ATIVA;
	
	    public Usuario() {}
	
	    public Integer getId() {
	        return id;
	    }
	
	    public void setId(Integer id) {
	        this.id = id;
	    }
	
	    public String getNome() {
	        return nome;
	    }
	
	    public void setNome(String nome) {
	        this.nome = nome;
	    }
	
	    public String getEmail() {
	        return email;
	    }
	
	    public void setEmail(String email) {
	        this.email = email;
	    }
	
	    @JsonIgnore
	    public String getSenhaHash() {
	        return senhaHash;
	    }
	
	    public void setSenhaHash(String senhaHash) {
	        this.senhaHash = senhaHash;
	    }
	
	    public String getTelefone() {
	        return telefone;
	    }
	
	    public void setTelefone(String telefone) {
	        this.telefone = telefone;
	    }
	
	    public String getInstituicao() {
	        return instituicao;
	    }
	
	    public void setInstituicao(String instituicao) {
	        this.instituicao = instituicao;
	    }
	
	    public String getCurso() {
	        return curso;
	    }
	
	    public void setCurso(String curso) {
	        this.curso = curso;
	    }
	
	    public String getFotoPerfil() {
	        return fotoPerfil;
	    }
	
	    public void setFotoPerfil(String fotoPerfil) {
	        this.fotoPerfil = fotoPerfil;
	    }
	
	    public String getBiografia() {
	        return biografia;
	    }
	
	    public void setBiografia(String biografia) {
	        this.biografia = biografia;
	    }
	
	    public TipoUsuario getTipoUsuario() {
	        return tipoUsuario;
	    }
	
	    public void setTipoUsuario(TipoUsuario tipoUsuario) {
	        this.tipoUsuario = tipoUsuario;
	    }
	
	    public LocalDateTime getDataCadastro() {
	        return dataCadastro;
	    }
	
	    public StatusConta getStatusConta() {
	        return statusConta;
	    }
	
	    public void setStatusConta(StatusConta statusConta) {
	        this.statusConta = statusConta;
	    }
	}
