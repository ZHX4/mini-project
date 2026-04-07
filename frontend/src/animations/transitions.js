import { gsap } from 'gsap';

export function animateQuestionSwap(container) {
  if (!container) {
    return;
  }

  gsap.fromTo(
    container,
    { autoAlpha: 0, x: 32, filter: 'blur(6px)' },
    { autoAlpha: 1, x: 0, filter: 'blur(0px)', duration: 0.4, ease: 'power2.out' }
  );
}

export function animateResultCards(selector) {
  gsap.fromTo(
    selector,
    { autoAlpha: 0, y: 24 },
    { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power2.out', stagger: 0.09 }
  );
}

export function animateDashboardCards(selector) {
  gsap.fromTo(
    selector,
    { autoAlpha: 0, y: 20, scale: 0.98 },
    { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.08, ease: 'power2.out' }
  );
}
