import { loja } from './comum.js';
const f = document.getElementById('conte');
f?.addEventListener('submit', e => { e.preventDefault(); const v = new FormData(f), t = `Hi! I stayed at ${loja.nome} and want to tell you how it went.\nRating: ${v.get('nota')} out of 5\n${String(v.get('texto')).trim()}\n${String(v.get('nome')).trim()}`; window.open(`mailto:${loja.zap}?subject=${encodeURIComponent('Our stay')}&body=${encodeURIComponent(t)}`, '_blank', 'noopener'); f.querySelector('[role=status]').textContent = 'Your email app should open with the message ready. Just press send.'; });
