'use client';

import * as React from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageCarouselProps {
  images: string[];
  alt: string;
  className?: string;
}

export function ImageCarousel({ images, alt, className }: ImageCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [canScrollPrev, setCanScrollPrev] = React.useState(false);
  const [canScrollNext, setCanScrollNext] = React.useState(false);

  const scrollPrev = React.useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = React.useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const onSelect = React.useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  React.useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  if (images.length === 0) return null;

  // Single image - no carousel needed
  if (images.length === 1) {
    return (
      <div className={cn('relative aspect-4/3 w-full overflow-hidden rounded-lg', className)}>
        <Image src={images[0]} alt={alt} fill className='object-cover' />
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      {/* Carousel viewport */}
      <div ref={emblaRef} className='overflow-hidden rounded-lg'>
        <div className='flex'>
          {images.map((url, index) => (
            <div key={index} className='relative aspect-4/3 min-w-0 flex-[0_0_100%]'>
              <Image src={url} alt={`${alt} ${index + 1}`} fill className='object-cover' />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation arrows */}
      {canScrollPrev && (
        <button
          onClick={scrollPrev}
          className='absolute left-2 top-1/2 pr-px -translate-y-1/2 rounded-full bg-black/50 flex items-center justify-center text-white transition-colors hover:bg-black/70'
          aria-label='Previous image'
        >
          <ChevronLeft className='size-4' />
        </button>
      )}
      {canScrollNext && (
        <button
          onClick={scrollNext}
          className='absolute right-2 top-1/2 pl-px -translate-y-1/2 rounded-full bg-black/50 flex items-center justify-center text-white transition-colors hover:bg-black/70'
          aria-label='Next image'
        >
          <ChevronRight className='size-4' />
        </button>
      )}

      {/* Dot indicators */}
      <div className='absolute bottom-2 left-1/2 flex items-center justify-center -translate-x-1/2 gap-1.5'>
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => emblaApi?.scrollTo(index)}
            className={cn('size-2 rounded-full transition-colors', index === selectedIndex ? 'bg-black/80' : 'bg-black/40')}
            aria-label={`Go to image ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
