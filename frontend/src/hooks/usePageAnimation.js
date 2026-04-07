import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';

export default function usePageAnimation(ref) {
  useLayoutEffect(() => {
    if (!ref.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { autoAlpha: 0, y: 20, filter: 'blur(10px)' },
        { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power2.out' }
      );
    }, ref);

    return () => ctx.revert();
  }, [ref]);
}
