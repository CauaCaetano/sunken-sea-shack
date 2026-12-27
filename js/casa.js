import './calma.js';
const topo = document.querySelector('.topo'), cheio = () => topo.classList.toggle('cheio', scrollY > 50); addEventListener('scroll', cheio, { passive: true }); cheio();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const cenas = [...document.querySelectorAll('.m-pag [data-cena], main > [data-cena]')].map(c => ({ c, f: [...c.children].map(e => ({ e, a: [...e.querySelectorAll('.m-foto')], an: [...e.querySelectorAll('.m-anel')], o: 0 })) })); let q = 0;
  const v = () => { q = 0; const H = innerHeight; for (const { c, f } of cenas) { const r = c.getBoundingClientRect(); if (r.bottom < -80 || r.top > H + 80) continue; const u = r.width / (r.width > 860 ? 1345 : 520);
    f.forEach((g, i) => { const m = Math.min(1, Math.max(0, scrollY / (H * .9))); g.e.style.transform = `translate3d(0,${(i * 5 * u * m).toFixed(2)}px,0)`;
      if (g.o < 1 && g.a.length) { const t = Math.min(...g.a.map(x => x.getBoundingClientRect().top)), o = Math.min(1, Math.max(0, (H * 1.02 - t) / (H * .5))); if (o > g.o || !g.o) { g.o = o; const s = 1 - (1 - o) ** 2; g.an.forEach(x => x.style.setProperty('--o', s.toFixed(3))); } } }); } };
  const a = () => { q ||= requestAnimationFrame(v); }; addEventListener('scroll', a, { passive: true }); addEventListener('resize', a); v();
}
