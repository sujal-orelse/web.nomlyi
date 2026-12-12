import type { ImgHTMLAttributes } from 'react';
import { Picture } from './Picture';

export interface SafeImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle?: string;
}

export function SafeImage({ src, alt = '', fallbackTitle, className = '', ...props }: SafeImageProps) {
  return (
    <Picture
      src={src}
      alt={alt}
      caption={fallbackTitle}
      className={className}
      {...props}
    />
  );
}
