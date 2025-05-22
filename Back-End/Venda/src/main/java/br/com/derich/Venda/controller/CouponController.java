package br.com.derich.Venda.controller;

import br.com.derich.Venda.DTO.ApplyCouponRequest;
import br.com.derich.Venda.DTO.ApplyCouponResponse;
import br.com.derich.Venda.service.CouponService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = {"https://voceperfumada.com.br", "https://www.voceperfumada.com.br"}, allowedHeaders = "*")
@RestController
@RequestMapping("/cupom")
public class CouponController {

    @Autowired
    private CouponService couponService;

    @PostMapping("/apply")
    public ApplyCouponResponse apply(@RequestBody ApplyCouponRequest req) {
        return couponService.applyCoupon(req.code(), req.cartTotal());
    }

}
