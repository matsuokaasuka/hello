/**
 * Minimal circle-only pendulum favicon.
 * Colour: #eb33d3; transparent background; no string, rod, or other decoration.
 * Stays still until this document becomes visible again.
 * To preserve this behaviour across the site, include this script in every page.
 */
(() => {
  'use strict';

  if (window.__maPendulumFaviconInitialized) return;
  window.__maPendulumFaviconInitialized = true;

  const SIZE = 64;
  const COLOR = '#eb33d3';
  const RADIUS = 10;
  const CENTER_X = 32;
  // The pendulum pivot is imaginary and is NOT drawn.
  const PIVOT_Y = -10;
  const LENGTH = 42;
  const AMPLITUDE = 0.65; // radians
  const ANGULAR_FREQUENCY = 10.5; // rad/s
  const DAMPING = 1.85;
  const DURATION_MS = 3200;

  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Reuse the existing icon link where possible. Only favicon metadata is touched.
  const existingIcons = Array.from(document.querySelectorAll('link[rel~="icon"]'));
  const icon = existingIcons[0] || document.createElement('link');
  icon.rel = 'icon';
  icon.type = 'image/png';
  if (!icon.isConnected) document.head.appendChild(icon);
  // Prevent competing favicon link elements from overriding the animated icon.
  for (const other of existingIcons.slice(1)) other.remove();

  let frameId = null;

  function render(angle = 0) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    const x = CENTER_X + LENGTH * Math.sin(angle);
    const y = PIVOT_Y + LENGTH * Math.cos(angle);
    ctx.beginPath();
    ctx.arc(x, y, RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = COLOR;
    ctx.fill();
    icon.href = canvas.toDataURL('image/png');
  }

  function stop() {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
    render(0);
  }

  function swing() {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      stop();
      return;
    }
    if (frameId !== null) cancelAnimationFrame(frameId);
    const started = performance.now();
    function tick(now) {
      const elapsed = now - started;
      if (elapsed >= DURATION_MS || document.hidden) {
        stop();
        return;
      }
      const t = elapsed / 1000;
      // No rod is visible: only the circle travels along the pendulum arc.
      const angle = AMPLITUDE * Math.exp(-DAMPING * t) * Math.sin(ANGULAR_FREQUENCY * t);
      render(angle);
      frameId = requestAnimationFrame(tick);
    }
    frameId = requestAnimationFrame(tick);
  }

  render(0);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else swing();
  });
})();
