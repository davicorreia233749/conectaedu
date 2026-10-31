	
	/*
	 MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
	 Host: 127.0.0.1
	 Database: conectaedu
	 Server version 8.0.45
	*/
	
	SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT;
	SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS;
	SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION;
	SET NAMES utf8mb4;
	SET @OLD_TIME_ZONE=@@TIME_ZONE;
	SET TIME_ZONE='+00:00';
	SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
	SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
	SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
	SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0;
	
	DROP TABLE IF EXISTS `avaliacao`;
	CREATE TABLE `avaliacao` (
	  `id_avaliacao` int NOT NULL AUTO_INCREMENT,
	  `id_conexao` int NOT NULL,
	  `id_avaliador` int NOT NULL,
	  `nota` tinyint NOT NULL,
	  `comentario` text COLLATE utf8mb4_unicode_ci,
	  `data_avaliacao` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	  PRIMARY KEY (`id_avaliacao`),
	  KEY `id_conexao` (`id_conexao`),
	  KEY `id_avaliador` (`id_avaliador`),
	  CONSTRAINT `avaliacao_ibfk_1` FOREIGN KEY (`id_conexao`) REFERENCES `conexao` (`id_conexao`),
	  CONSTRAINT `avaliacao_ibfk_2` FOREIGN KEY (`id_avaliador`) REFERENCES `usuario` (`id_usuario`),
	  CONSTRAINT `avaliacao_chk_1` CHECK (`nota` BETWEEN 1 AND 5)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
	
	DROP TABLE IF EXISTS `conexao`;
	CREATE TABLE `conexao` (
	  `id_conexao` int NOT NULL AUTO_INCREMENT,
	  `id_pedido` int NOT NULL,
	  `id_usuario_ajudante` int NOT NULL,
	  `status` enum('PENDENTE','ACEITA','CONCLUIDA','CANCELADA','RECUSADA') COLLATE utf8mb4_unicode_ci DEFAULT 'PENDENTE',
	  `data_conexao` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	  PRIMARY KEY (`id_conexao`),
	  UNIQUE KEY `id_pedido` (`id_pedido`),
	  KEY `id_usuario_ajudante` (`id_usuario_ajudante`),
	  CONSTRAINT `conexao_ibfk_1` FOREIGN KEY (`id_pedido`) REFERENCES `pedido_ajuda` (`id_pedido`),
	  CONSTRAINT `conexao_ibfk_2` FOREIGN KEY (`id_usuario_ajudante`) REFERENCES `usuario` (`id_usuario`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
	
	DROP TABLE IF EXISTS `disciplina`;
	CREATE TABLE `disciplina` (
	  `id_disciplina` int NOT NULL AUTO_INCREMENT,
	  `nome` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
	  `descricao` text COLLATE utf8mb4_unicode_ci,
	  PRIMARY KEY (`id_disciplina`),
	  UNIQUE KEY `nome` (`nome`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
	
	DROP TABLE IF EXISTS `encontro`;
	CREATE TABLE `encontro` (
	  `id_encontro` int NOT NULL AUTO_INCREMENT,
	  `id_conexao` int NOT NULL,
	  `data` date NOT NULL,
	  `horario` time NOT NULL,
	  `local` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	  `observacao` text COLLATE utf8mb4_unicode_ci,
	  `status` enum('AGENDADO','REALIZADO','CANCELADO') COLLATE utf8mb4_unicode_ci DEFAULT 'AGENDADO',
	  PRIMARY KEY (`id_encontro`),
	  KEY `id_conexao` (`id_conexao`),
	  CONSTRAINT `encontro_ibfk_1` FOREIGN KEY (`id_conexao`) REFERENCES `conexao` (`id_conexao`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
	
	DROP TABLE IF EXISTS `mensagem`;
	CREATE TABLE `mensagem` (
	  `id_mensagem` int NOT NULL AUTO_INCREMENT,
	  `id_conexao` int NOT NULL,
	  `id_remetente` int NOT NULL,
	  `mensagem` text COLLATE utf8mb4_unicode_ci NOT NULL,
	  `data_envio` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	  `lida` tinyint(1) DEFAULT '0',
	  PRIMARY KEY (`id_mensagem`),
	  KEY `id_conexao` (`id_conexao`),
	  KEY `id_remetente` (`id_remetente`),
	  CONSTRAINT `mensagem_ibfk_1` FOREIGN KEY (`id_conexao`) REFERENCES `conexao` (`id_conexao`),
	  CONSTRAINT `mensagem_ibfk_2` FOREIGN KEY (`id_remetente`) REFERENCES `usuario` (`id_usuario`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
	
	DROP TABLE IF EXISTS `notificacao`;
	CREATE TABLE `notificacao` (
	  `id_notificacao` int NOT NULL AUTO_INCREMENT,
	  `id_usuario` int NOT NULL,
	  `titulo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
	  `mensagem` text COLLATE utf8mb4_unicode_ci NOT NULL,
	  `tipo` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	  `lida` tinyint(1) DEFAULT '0',
	  `data_criacao` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	  PRIMARY KEY (`id_notificacao`),
	  KEY `id_usuario` (`id_usuario`),
	  CONSTRAINT `notificacao_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
	
	DROP TABLE IF EXISTS `pedido_ajuda`;
	CREATE TABLE `pedido_ajuda` (
	  `id_pedido` int NOT NULL AUTO_INCREMENT,
	  `id_usuario` int NOT NULL,
	  `id_disciplina` int NOT NULL,
	  `titulo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
	  `descricao` text COLLATE utf8mb4_unicode_ci NOT NULL,
	  `status` enum('ABERTO','EM_ATENDIMENTO','CONCLUIDO','CANCELADO') COLLATE utf8mb4_unicode_ci DEFAULT 'ABERTO',
	  `data_pedido` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	  `data_atualizacao` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	  PRIMARY KEY (`id_pedido`),
	  KEY `id_usuario` (`id_usuario`),
	  KEY `id_disciplina` (`id_disciplina`),
	  CONSTRAINT `pedido_ajuda_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`),
	  CONSTRAINT `pedido_ajuda_ibfk_2` FOREIGN KEY (`id_disciplina`) REFERENCES `disciplina` (`id_disciplina`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
	
	DROP TABLE IF EXISTS `usuario`;
	CREATE TABLE `usuario` (
	  `id_usuario` int NOT NULL AUTO_INCREMENT,
	  `nome` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
	  `email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
	  `senha_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
	  `telefone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	  `instituicao` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	  `curso` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	  `foto_perfil` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	  `biografia` text COLLATE utf8mb4_unicode_ci,
	  `tipo_usuario` enum('ESTUDANTE','ADMINISTRADOR') COLLATE utf8mb4_unicode_ci DEFAULT 'ESTUDANTE',
	  `data_cadastro` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	  `status_conta` enum('ATIVA','INATIVA','SUSPENSA') COLLATE utf8mb4_unicode_ci DEFAULT 'ATIVA',
	  PRIMARY KEY (`id_usuario`),
	  UNIQUE KEY `email` (`email`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
	
	DROP TABLE IF EXISTS `usuario_disciplina`;
	CREATE TABLE `usuario_disciplina` (
	  `id_usuario_disciplina` int NOT NULL AUTO_INCREMENT,
	  `id_usuario` int NOT NULL,
	  `id_disciplina` int NOT NULL,
	  `tipo` enum('OFERECE_AJUDA','PRECISA_AJUDA') COLLATE utf8mb4_unicode_ci NOT NULL,
	  `nivel` enum('BASICO','INTERMEDIARIO','AVANCADO') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	  `descricao_experiencia` text COLLATE utf8mb4_unicode_ci,
	  `data_cadastro` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	  PRIMARY KEY (`id_usuario_disciplina`),
	  KEY `id_usuario` (`id_usuario`),
	  KEY `id_disciplina` (`id_disciplina`),
	  CONSTRAINT `usuario_disciplina_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`),
	  CONSTRAINT `usuario_disciplina_ibfk_2` FOREIGN KEY (`id_disciplina`) REFERENCES `disciplina` (`id_disciplina`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
	
	SET TIME_ZONE=@OLD_TIME_ZONE;
	SET SQL_MODE=@OLD_SQL_MODE;
	SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
	SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;
	SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT;
	SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS;
	SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION;
	SET SQL_NOTES=@OLD_SQL_NOTES;
	
	-- Dump completed on 2026-10-24
