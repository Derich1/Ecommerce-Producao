import { useState } from "react";

interface Props {
  images: string[];
}

export default function ProductCarousel({ images }: Props) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative w-full h-full transition-all duration-500 ease-in-out"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Primeira imagem */}
      <img
        src={images[0]}
        alt="Imagem 1"
        className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-500 ${
          hovered ? "opacity-0" : "opacity-100"
        }`}
      />
      {/* Segunda imagem */}
      {images[1] && (
        <img
          src={images[1]}
          alt="Imagem 2"
          className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-500 ${
            hovered ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
