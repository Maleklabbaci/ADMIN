
import React, { useState } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectRatio?: string;
}

const OptimizedImage: React.FC<OptimizedImageProps> = ({ src, alt, className = "", aspectRatio = "aspect-video" }) => {
  const [isLoaded, setIsLoaded] = useState(false);

  // Optimisation automatique pour Unsplash si applicable
  const optimizedSrc = src.includes('unsplash.com') 
    ? `${src}${src.includes('?') ? '&' : '?'}auto=format&fit=crop&q=80&w=800`
    : src;

  return (
    <div className={`relative overflow-hidden ${aspectRatio} ${!isLoaded ? 'shimmer' : ''} ${className}`}>
      <img
        src={optimizedSrc}
        alt={alt}
        loading="lazy"
        onLoad={() => setIsLoaded(true)}
        className={`w-full h-full object-cover img-fade ${isLoaded ? 'loaded' : ''}`}
      />
    </div>
  );
};

export default OptimizedImage;
