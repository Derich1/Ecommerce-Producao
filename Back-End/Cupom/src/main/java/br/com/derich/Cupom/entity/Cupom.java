package br.com.derich.Cupom.entity;

import java.math.BigDecimal;

import br.com.derich.Cupom.DiscountType;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "cupom")
public class Cupom {

    @Id
    private String code;

    private DiscountType type;
    private BigDecimal amount;

    public Cupom() {}

    public Cupom(String code, DiscountType type, BigDecimal amount) {
        this.code   = code;
        this.type   = type;
        this.amount = amount;
    }

    // getters e setters
    @JsonProperty("id")
    public String getId() {
        return code;
    }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public DiscountType getType() { return type; }
    public void setType(DiscountType type) { this.type = type; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
}

