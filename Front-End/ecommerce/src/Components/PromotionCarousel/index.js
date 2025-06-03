import { jsx as _jsx } from "react/jsx-runtime";
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
export default function PromotionCarousel({ images }) {
    return (_jsx(Swiper, { pagination: { clickable: true }, loop: true, autoplay: {
            delay: 4000, // 4 segundos
            disableOnInteraction: false, // continua mesmo se o usuário interagir
            pauseOnMouseEnter: true, // pausa quando o mouse estiver sobre o slide
        }, className: "w-full h-full", children: images.map((url, idx) => (_jsx(SwiperSlide, { className: "w-full h-full", children: _jsx("img", { src: url, alt: `Foto ${idx + 1}`, className: "w-full h-full object-contain" }) }, idx))) }));
}
