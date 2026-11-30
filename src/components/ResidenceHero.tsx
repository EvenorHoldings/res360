import { useEffect, useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import wcWide from '@/assets/hero-wc-wide.webp.asset.json';
import wcNarrow from '@/assets/hero-wc-narrow.webp.asset.json';
import gautengWide from '@/assets/hero-gauteng-wide.webp.asset.json';
import gautengNarrow from '@/assets/hero-gauteng-narrow.webp.asset.json';

const SLIDES = [
  { caption: 'Western Cape', wide: wcWide, narrow: wcNarrow },
  { caption: 'Gauteng', wide: gautengWide, narrow: gautengNarrow },
];

/** Campus and student-life photography, one WebP for phones and one for larger screens. */
export function ResidenceHero({ children }: { children: ReactNode }) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { setReduced(media.matches); if (media.matches) setSlide(0); };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (paused || reduced) return;
    const timer = window.setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 6000);
    return () => window.clearInterval(timer);
  }, [paused, reduced]);

  return (
    <section className="res-hero relative isolate overflow-hidden bg-brand-navy text-photo-foreground">
      <div className="absolute inset-0 -z-20" aria-hidden="true">
        {SLIDES.map((image, index) => (
          <picture key={image.caption}>
            <source media="(max-width: 768px)" srcSet={image.narrow.url} />
            <img
              src={image.wide.url}
              width={1600}
              height={912}
              alt=""
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding={index === 0 ? 'sync' : 'async'}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 motion-reduce:transition-none ${slide === index ? 'opacity-100' : 'opacity-0'}`}
            />
          </picture>
        ))}
      </div>
      <div className="hero-scrim absolute inset-0 -z-10" aria-hidden="true" />
      <div className="mx-auto w-full max-w-5xl px-5 pb-12 pt-7 sm:px-8 sm:pb-16 sm:pt-12">{children}</div>
      <div className="absolute bottom-4 right-5 flex items-center gap-3 text-xs text-photo-foreground sm:right-8">
        <span className="h-px w-8 bg-brand-gold" />
        <span>{SLIDES[slide]?.caption}</span>
        <Button size="icon" variant="ghost" aria-label={paused ? 'Play background' : 'Pause background'}
          title={paused ? 'Play background' : 'Pause background'} onClick={() => setPaused(!paused)}
          className="text-photo-foreground hover:bg-photo-glass hover:text-photo-foreground">
          {paused ? <Play /> : <Pause />}
        </Button>
      </div>
    </section>
  );
}
