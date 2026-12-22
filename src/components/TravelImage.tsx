import React, { useEffect, useRef, useState } from 'react';
import { Mountain } from 'lucide-react';

interface TravelImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  fetchPriority?: 'high' | 'low' | 'auto';
  fallbackTitle?: string;
}

function getLocalWebpSrc(src: string): string | null {
  if (
    (src.startsWith('/images/') || src.startsWith('/src/assets/images/')) &&
    /\.(jpe?g|png)$/i.test(src)
  ) {
    return src.replace(/\.(jpe?g|png)$/i, '.webp');
  }
  return null;
}

export const TravelImage: React.FC<TravelImageProps> = ({
  src,
  alt,
  className = '',
  eager = false,
  fetchPriority,
  fallbackTitle,
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(eager);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const prevSrcRef = useRef(src);

  useEffect(() => {
    const imgReady = Boolean(imgRef.current?.complete && imgRef.current.naturalWidth > 0);
    if (prevSrcRef.current !== src) {
      prevSrcRef.current = src;
      setHasError(false);
      setIsLoaded(eager || imgReady);
      return;
    }
    if (eager || imgReady) {
      setIsLoaded(true);
    }
  }, [src, eager]);

  const handleImgRef = (node: HTMLImageElement | null) => {
    imgRef.current = node;
    if (node && node.complete && node.naturalWidth > 0 && !isLoaded) {
      setIsLoaded(true);
    }
  };

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#004F50] via-[#005B5B] to-[#36B6D5] text-[#FFF9EC] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Mountain className="w-8 h-8 opacity-90 mb-2 text-[#F6C445]" strokeWidth={1.5} />
        <span className="font-display text-sm font-medium tracking-tight opacity-95">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  const webpSrc = getLocalWebpSrc(src);
  const priority = fetchPriority ?? (eager ? 'high' : 'low');
  const hasCallerOpacity = /\bopacity-/.test(className);
  const fadeClass =
    eager || hasCallerOpacity
      ? ''
      : `transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`;

  const imgElement = (
    <img
      ref={handleImgRef}
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority}
      referrerPolicy="no-referrer"
      onLoad={() => setIsLoaded(true)}
      onError={() => setHasError(true)}
      className={`${fadeClass} ${className}`.trim()}
    />
  );

  if (webpSrc) {
    return (
      <picture className="contents">
        <source srcSet={webpSrc} type="image/webp" />
        {imgElement}
      </picture>
    );
  }

  return imgElement;
};
