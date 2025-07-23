package br.com.derich.Cliente.entity;

import org.springframework.cglib.core.Local;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.UUID;

@Document(collection = "codigo")
public class CodigoRecuperacao {

    @Id
    private String id;
    private String email;
    private LocalDateTime expiracao;
    private String codigo;
    private LocalDateTime criadoEm;
    private Boolean usado;

    public CodigoRecuperacao(String email, LocalDateTime expiracao, String codigo, LocalDateTime criadoEm, Boolean usado) {
        this.id = UUID.randomUUID().toString();
        this.email = email;
        this.expiracao = expiracao;
        this.codigo = codigo;
        this.criadoEm = criadoEm;
        this.usado = usado;
    }

    public String getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public LocalDateTime getExpiracao() {
        return expiracao;
    }

    public void setExpiracao(LocalDateTime expiracao) {
        this.expiracao = expiracao;
    }

    public String getCodigo() {
        return codigo;
    }

    public void setCodigo(String codigo) {
        this.codigo = codigo;
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }

    public Boolean getUsado() {
        return usado;
    }

    public void setUsado(Boolean usado) {
        this.usado = usado;
    }
}
