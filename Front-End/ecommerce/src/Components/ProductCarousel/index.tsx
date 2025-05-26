// src/components/ProductCarousel.tsx
import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';

interface Props {
  images: string[];
}

export default function ProductCarousel({ images }: Props) {
  return (
    <Swiper
      pagination={{ clickable: true }}
      loop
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
