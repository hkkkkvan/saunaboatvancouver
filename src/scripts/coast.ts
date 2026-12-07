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
const menu = document.querySelector<HTMLDetailsElement>('.mobile-menu')!;
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.open = false));

const costTool = document.querySelector<HTMLElement>('#cost-tool')!;
const route = costTool.querySelector<HTMLSelectElement>('#cost-route')!;
const guests = costTool.querySelector<HTMLSelectElement>('#cost-guests')!;
const result = costTool.querySelector<HTMLOutputElement>('output')!;
const booking = costTool.querySelector<HTMLAnchorElement>('a')!;
const dollars = new Intl.NumberFormat('en-CA', {
  style: 'currency', currency: 'CAD', minimumFractionDigits: 0, maximumFractionDigits: 2
});
function updateEstimate() {
  const total = Number(route.value);
  result.value = dollars.format(total / Number(guests.value)) + ' per guest · ' + dollars.format(total) + ' per boat';
  booking.href = route.selectedOptions[0].dataset.url!;
}
costTool.addEventListener('change', updateEstimate);
updateEstimate();
costTool.hidden = false;
