import { jsx as _jsx } from "react/jsx-runtime";
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
export default function ProductCarousel({ images }) {
    return (_jsx(Swiper, { pagination: { clickable: true }, loop: true, className: "w-full h-full", children: images.map((url, idx) => (_jsx(SwiperSlide, { className: "w-full h-full", children: _jsx("img", { src: url, alt: `Foto ${idx + 1}`, className: "w-full h-full object-contain" }) }, idx))) }));
}
