import { DOCK, VOYAGES } from '../data/site';
const player = document.querySelector<HTMLDialogElement>('#player')!;
const video = player.querySelector('video')!;
const title = document.querySelector('#clip-title')!;
const direct = document.querySelector<HTMLAnchorElement>('#direct-video')!;
for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-clip]')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || !player.showModal) return;
    event.preventDefault();
    title.textContent = link.dataset.clip!;
    direct.href = video.src = link.href;
    player.showModal();
    video.play().catch(() => {});
  });
}
document.querySelector('#close')!.addEventListener('click', () => player.close());
player.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); });
const rail = document.querySelector<HTMLElement>('#reels')!;
const arrows = [...document.querySelectorAll<HTMLButtonElement>('[data-step]')];
function updateArrows() {
  arrows[0].disabled = rail.scrollLeft <= 2;
  arrows[1].disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
}
arrows.forEach(btn => btn.addEventListener('click', () => rail.scrollBy({
  left: Number(btn.dataset.step) * (rail.firstElementChild!.getBoundingClientRect().width + 13),
  behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
})));
rail.addEventListener('scroll', updateArrows, {passive:true});
new ResizeObserver(updateArrows).observe(rail);
new IntersectionObserver(([entry]) => document.querySelector('#sticky')!.classList.toggle('on', !entry.isIntersecting && entry.boundingClientRect.bottom < 0)).observe(document.querySelector('#hero-book')!);
const menu = document.querySelector<HTMLDetailsElement>('.mobile-menu')!;
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.open = false));
const mapDetail = document.querySelector<HTMLDetailsElement>('#route-detail')!;
const choice = document.querySelector<HTMLSelectElement>('#map-choice')!;
let map: {select(id:string):void} | undefined;
let requested = false;
mapDetail.addEventListener('toggle', async () => {
  if (!mapDetail.open || requested) return;
  requested = true;
  const status = document.querySelector<HTMLElement>('#map-status')!;
  try {
    const {createRouteMap} = await import('./routeMap');
    map = createRouteMap(document.querySelector('#map')!, document.querySelector('#labels')!, VOYAGES, DOCK);
    map.select(choice.value);
    status.remove();
  } catch {
    status.textContent = '3D rendering is unavailable on this device. All destinations and booking links are listed above.';
  }
});
choice.addEventListener('change', () => map?.select(choice.value));
