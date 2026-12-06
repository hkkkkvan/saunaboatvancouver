import { DOCK, type Voyage } from '../data/site';

const money = (n: number) => '$' + n.toLocaleString('en-CA');
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export function initPicker() {
  const voyages: Voyage[] = (window as any).__VOYAGES;
  const sel = document.getElementById('sel')!;
  const chips = [...document.querySelectorAll<HTMLButtonElement>('.chip')];
  const rows = [...document.querySelectorAll<HTMLLIElement>('.row')];
  let map: { select(id: string): void } | null = null;
  let current = voyages.find(v => v.featured)!.id;

  const show = (id: string, fromUser = false) => {
    const v = voyages.find(x => x.id === id);
    if (!v) return;
    current = id;
    chips.forEach(c => c.setAttribute('aria-checked', String(c.dataset.id === id)));
    rows.forEach(r => r.classList.toggle('on', r.dataset.id === id));
    sel.innerHTML = `<p class="selarea">${esc(v.area)}</p><h3>${esc(v.destination)}</h3><p class="selmeta">${v.hours} hours · <strong>${money(v.price)}</strong> whole boat</p><p class="selblurb">${esc(v.blurb)}</p><a class="btn" href="${esc(v.url)}">Book this voyage</a>`;
    map?.select(id);
    if (fromUser && innerWidth < 860) document.getElementById('map')!.scrollIntoView({ block: 'center' });
  };

  chips.forEach(c => c.addEventListener('click', () => show(c.dataset.id!)));
  document.querySelector('.chips')!.addEventListener('keydown', (e: Event) => {
    const k = (e as KeyboardEvent).key;
    if (k !== 'ArrowRight' && k !== 'ArrowLeft') return;
    e.preventDefault();
    const i = voyages.findIndex(v => v.id === current) + (k === 'ArrowRight' ? 1 : -1);
    const v = voyages[(i + voyages.length) % voyages.length];
    show(v.id); chips.find(c => c.dataset.id === v.id)?.focus();
  });
  rows.forEach(r => r.addEventListener('click', e => { if ((e.target as HTMLElement).closest('a')) return; show(r.dataset.id!, true); }));

  // Load the 3D map only when its section comes near the screen, so the offer and booking button load first.
  const mapEl = document.getElementById('map')!;
  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    try {
      const { createRouteMap } = await import('./routeMap');
      map = createRouteMap(mapEl, document.getElementById('labels')!, voyages, DOCK);
      map.select(current);
      mapEl.querySelector('.mapfallback')?.remove();
    } catch (err) {
      console.warn('Route map unavailable', err);
      mapEl.querySelector('.mapfallback')!.textContent = 'Map unavailable on this device. Pick a voyage from the list below.';
    }
  }, { rootMargin: '400px' });
  io.observe(mapEl);

  // Sticky booking bar once the hero button scrolls away (mobile).
  const sticky = document.getElementById('sticky')!;
  const heroBtn = document.getElementById('heroBook')!;
  new IntersectionObserver(([e]) => sticky.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(heroBtn);

  // Video carousel arrows and keys.
  const car = document.getElementById('car')!;
  const step = (d: number) => car.scrollBy({ left: d * (car.firstElementChild as HTMLElement).offsetWidth * 1.05, behavior: 'smooth' });
  document.querySelectorAll<HTMLButtonElement>('.arr').forEach(b => b.addEventListener('click', () => step(+b.dataset.dir!)));
  car.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
}
