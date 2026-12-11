const ROTATION_DELAY = 6000;

export function initSensorHero() {
  document.querySelectorAll<HTMLElement>('section[aria-labelledby="sensor-catalog-title"]').forEach((hero) => {
    if (hero.dataset.sensorReady) return;
    const track = hero.querySelector<HTMLElement>('.catalog-family-hero-products');
    const cards = Array.from(hero.querySelectorAll<HTMLElement>('figure'));
    const controls = hero.querySelector<HTMLElement>('.sensor-hero-controls');
    const previous = hero.querySelector<HTMLButtonElement>('[data-sensor-previous]');
    const next = hero.querySelector<HTMLButtonElement>('[data-sensor-next]');
    const rotation = hero.querySelector<HTMLButtonElement>('[data-sensor-rotation]');
    if (!track || !cards.length || !controls || !previous || !next || !rotation) return;

    hero.dataset.sensorReady = 'true';

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let playing = !motion.matches;
    let hovered = false;
    let current = 0;
    let timer: number | undefined;

    function geometry() {
      // Read the same responsive column count that CSS uses for the grid.
      const style = getComputedStyle(track!);
      const visible = Number(style.getPropertyValue('--sensor-visible')) || 1;
      const step = cards[0].getBoundingClientRect().width + (parseFloat(style.columnGap) || 0);
      const lastGroup = Math.floor((cards.length - 1) / visible) * visible;
      return { step, visible, lastGroup };
    }

    function updateButtons() {
      const { step, lastGroup } = geometry();
      const left = track!.scrollLeft;
      current = step ? Math.min(lastGroup, Math.max(0, Math.round(left / step))) : 0;
      controls!.hidden = lastGroup === 0;
      previous!.disabled = left <= 1;
      next!.disabled = left >= track!.scrollWidth - track!.clientWidth - 1;
    }

    function showPlayingState() {
      rotation!.dataset.playing = String(playing);
      const label = playing ? rotation!.dataset.pauseLabel : rotation!.dataset.playLabel;
      if (label) rotation!.setAttribute('aria-label', label);
    }

    function goTo(index: number, immediate = false) {
      const { step, lastGroup } = geometry();
      const target = Math.min(lastGroup, Math.max(0, index));
      track!.scrollTo({
        left: target * step,
        behavior: immediate || motion.matches ? 'instant' : 'smooth',
      });
    }

    function schedule() {
      window.clearTimeout(timer);
      if (!playing || hovered || document.hidden || geometry().lastGroup === 0) return;
      timer = window.setTimeout(() => {
        const { visible, lastGroup } = geometry();
        const following = (Math.floor(current / visible) + 1) * visible;
        const wrap = following > lastGroup;
        goTo(wrap ? 0 : following, wrap);
        schedule();
      }, ROTATION_DELAY);
    }

    function setPlaying(value: boolean) {
      playing = value;
      showPlayingState();
      schedule();
    }

    function manualMove(direction: number) {
      const { visible } = geometry();
      const group = direction > 0
        ? Math.floor(current / visible) + 1
        : Math.ceil(current / visible) - 1;
      goTo(group * visible);
      schedule();
    }

    previous.addEventListener('click', () => manualMove(-1), options);
    next.addEventListener('click', () => manualMove(1), options);
    rotation.addEventListener('click', () => setPlaying(!playing), options);

    track.addEventListener('scroll', updateButtons, { ...options, passive: true });
    track.addEventListener('pointerdown', () => setPlaying(false), { ...options, passive: true });
    track.addEventListener('keydown', (event) => {
      if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      manualMove(event.key === 'ArrowLeft' ? -1 : 1);
    }, options);

    const inner = controls.parentElement;
    inner?.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      hovered = true;
      schedule();
    }, options);
    inner?.addEventListener('pointerleave', () => {
      hovered = false;
      schedule();
    }, options);
    hero.addEventListener('focusin', (event) => {
      if (event.target instanceof HTMLElement && event.target.matches(':focus-visible')) {
        setPlaying(false);
      }
    }, options);

    motion.addEventListener('change', (event) => {
      if (event.matches) setPlaying(false);
    }, options);
    document.addEventListener('visibilitychange', schedule, options);

    const observer = new ResizeObserver(() => {
      goTo(current, true);
      updateButtons();
      schedule();
    });
    observer.observe(track);
    document.addEventListener('astro:before-swap', () => {
      window.clearTimeout(timer);
      observer.disconnect();
      listeners.abort();
    }, { once: true, ...options });

    updateButtons();
    showPlayingState();
    schedule();
  });
}
