// src/components/ProductCarousel.tsx
import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';

interface Props {
  images: string[];
}

export default function PromotionCarousel({ images }: Props) {
  return (
    <Swiper
      pagination={{ clickable: true }}
      loop
      autoplay={{
        delay: 4000, // 4 segundos
        disableOnInteraction: false, // continua mesmo se o usuário interagir
        pauseOnMouseEnter: true, // pausa quando o mouse estiver sobre o slide
      }}
      className="w-full h-full" 
    >
      {images.map((url, idx) => (
        <SwiperSlide key={idx} className="w-full h-full" >
          <img
            src={url}
            alt={`Foto ${idx + 1}`}
            className="w-full h-full object-contain"
          />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
