import confetti from 'canvas-confetti';

let confettiInstance: ReturnType<typeof confetti.create> | null = null;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Use a dedicated main-thread canvas (useWorker: false) so confetti works
 * seamlessly under strict production CSP (`script-src 'self'`) without
 * attempting to create a blocked blob: Web Worker.
 */
function getConfettiInstance() {
  if (confettiInstance) return confettiInstance;
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '60';
  document.body.appendChild(canvas);

  confettiInstance = confetti.create(canvas, {
    resize: true,
    useWorker: false,
  });
  return confettiInstance;
}

export function fireCelebrationConfetti(variant: 'resolved' | 'persona' = 'resolved'): void {
  if (prefersReducedMotion()) return;
  const fire = getConfettiInstance();
  if (!fire) return;

  const colors =
    variant === 'resolved'
      ? ['#34D399', '#60A5FA', '#A78BFA', '#FDBA74', '#FDE68A']
      : ['#818CF8', '#60A5FA', '#34D399', '#C4B5FD', '#BAE6FD'];

  fire({
    particleCount: variant === 'resolved' ? 38 : 30,
    spread: 62,
    startVelocity: 28,
    gravity: 0.85,
    scalar: 0.85,
    ticks: 130,
    origin: { x: 0.5, y: 0.38 },
    colors,
    disableForReducedMotion: true,
  });
}
