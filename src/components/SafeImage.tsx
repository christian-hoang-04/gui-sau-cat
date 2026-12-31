import { useState } from 'react';
import { Sparkles, CloudRain } from 'lucide-react';
import type { StoryPhoto } from '../data/storyData';

interface SafeImageProps {
  photo: StoryPhoto;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  tone?: 'warm' | 'storm';
  mode?: 'cover' | 'contain';
}

/**
 * Renders local photos with smart aspect framing and graceful fallback
 * if an asset file is not yet available (never displays a broken image icon).
 */
export function SafeImage({
  photo,
  className = '',
  imgClassName = '',
  eager = false,
  tone = 'warm',
  mode = 'cover',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !photo.src) {
    const isStorm = tone === 'storm';
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden text-center px-5 py-6 ${
          photo.aspectClass
        } ${
          isStorm
            ? 'bg-gradient-to-br from-[#141D2B] via-[#1A2433] to-[#0D131D] text-storm-mist/80'
            : 'bg-gradient-to-br from-[#231C26] via-[#1A1621] to-[#111520] text-champagne/80'
        } ${className}`}
        role="img"
        aria-label={photo.alt}
      >
        <div
          className={`mb-3 flex h-11 w-11 items-center justify-center rounded-full border ${
            isStorm
              ? 'border-storm-mist/25 bg-storm-mist/10'
              : 'border-champagne/25 bg-champagne/10'
          }`}
        >
          {isStorm ? (
            <CloudRain className="h-5 w-5 opacity-80" aria-hidden="true" />
          ) : (
            <Sparkles className="h-5 w-5 opacity-80" aria-hidden="true" />
          )}
        </div>
        <p className="max-w-[16rem] text-xs font-medium tracking-wide opacity-80">
          {photo.placeholderLabel}
        </p>
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            background: isStorm
              ? 'radial-gradient(circle at 30% 25%, rgba(158,176,194,0.35), transparent 60%)'
              : 'radial-gradient(circle at 30% 25%, rgba(232,201,143,0.32), transparent 60%)',
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${
        mode === 'cover' ? photo.aspectClass : ''
      } ${className}`}
    >
      <img
        src={photo.src}
        alt={photo.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
        style={{
          objectPosition: mode === 'cover' ? photo.objectPosition || 'center' : 'center',
        }}
        className={`h-full w-full ${
          mode === 'contain' ? 'object-contain' : 'object-cover'
        } ${imgClassName}`}
      />
    </div>
  );
}
