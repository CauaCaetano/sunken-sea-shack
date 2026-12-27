import { loja, servidor, el, reais, soFone, foneOk } from './comum.js'; import { agenda, livre, total, noites, soma, semana, dataBr, meses, outroMes, ocupada, umMes, repinta, semanas, legenda } from './agenda.js';
const a = document.getElementById('agenda'), completo = a.dataset.modo === 'completo', fixo = a.dataset.chale, A = await agenda(), u = new URLSearchParams(location.search), d = { nome: '', telefone: '', recado: '' };
let erro = '', ocupado = false, chale = fixo || u.get('chale'), sel = { de: '', ate: '' }, mes = '', aviso = '', sugerida = null;
const q = () => A.quartos.find(x => x.slug === chale), dia = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(Date.parse(s)) ? s : '', curta = x => dataBr(x, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
function proximo(k) { let s = soma(A.hoje, (5 - semana(A.hoje) + 7) % 7); for (let i = 0; i < 52; i++, s = soma(s, 7)) if (livre(k, s, soma(s, Math.max(2, A.minimo)))) return { de: s, ate: soma(s, Math.max(2, A.minimo)) }; return { de: '', ate: '' }; }
function motivo(s) { if (!s.de || !s.ate) return 'Pick your check-in and check-out.'; if (s.de < A.hoje || s.ate <= s.de) return 'Check-out has to be after check-in.'; if (noites(s.de, s.ate) > 30) return 'Online bookings go up to 30 nights.'; if (noites(s.de, s.ate) < A.minimo) return `The minimum stay is ${A.minimo} nights.`; if (!livre(q(), s.de, s.ate)) return 'Some of those nights are booked. Pick others in the calendar.'; return ''; }
function escolhe(x) { erro = ''; aviso = '';
  if (!sel.de || sel.ate || x <= sel.de) { if (ocupada(q(), x)) return; sel = { de: x, ate: '' }; aviso = 'Now pick your check-out.'; }
  else if (!livre(q(), sel.de, x)) { sel = { de: x, ate: '' }; aviso = 'There was a booked night in between, so this is now your check-in.'; }
  else if (noites(sel.de, x) > 30) aviso = 'Online bookings go up to 30 nights. Pick an earlier check-out.';
  else if (noites(sel.de, x) < A.minimo) { aviso = `The minimum stay is ${A.minimo} nights.`; }
  else sel.ate = x;
  tela(x);
}
const campo = (n, r, x = {}) => { const i = el(x.area ? 'textarea' : 'input', { name: n, maxlength: 80, ...x, area: null, oninput: e => { d[n] = e.target.value; erro = ''; const z = a.querySelector('.erro'); if (z) z.textContent = ''; } }); i.value = d[n]; return el('label', {}, r, i); };
const lin = (k, v) => el('div', {}, el('dt', {}, k), el('dd', {}, v));
const pequena = matchMedia('(max-width: 860px)'); let folha = null;
function fins(k, n) { const r = [], t = Math.max(2, A.minimo); let s = soma(A.hoje, (5 - semana(A.hoje) + 7) % 7); for (let i = 0; i < 30 && r.length < n; i++, s = soma(s, 7)) if (livre(k, s, soma(s, t))) r.push({ de: s, ate: soma(s, t) }); return r; }
const curto = s => { const [a, b] = [s.de, s.ate].map(x => dataBr(x, { day: 'numeric', month: 'short' }).replace(/\./g, '')); return s.de.slice(0, 7) === s.ate.slice(0, 7) ? `${+s.de.slice(8)} to ${b.replace(' de ', ' ')}` : `${a} to ${b}`.replaceAll(' de ', ' '); };
const atalhos = f => el('div', { class: 'atalhos', role: 'group', 'aria-label': 'Free weekends' }, fins(q(), 5).map(s => el('button', { type: 'button', 'aria-pressed': String(sel.de === s.de && sel.ate === s.ate), 'data-de': s.de, 'data-ate': s.ate, onclick: () => { sel = s; aviso = ''; erro = ''; mes = s.de.slice(0, 7); tela(); f?.(s); } }, curto(s))));
function abreFolha(qual) {
  if (folha) return; const antes = { ...sel }; let valeu = false; if (qual === 'ate' && sel.de) sel = { de: sel.de, ate: '' }; else if (qual === 'de') sel = { de: '', ate: '' }; aviso = '';
  const x = () => ({ q: q(), sel, hoje: A.hoje, escolhe }), ini = A.hoje.slice(0, 7), lista = el('div', { class: 'folha-meses' }, Array.from({ length: 12 }, (_, i) => umMes(ini, i, x(), false))), rola = s => lista.querySelector(`[data-dia="${s}"]`)?.closest('.mes').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  const de = el('b', {}), ate = el('b', {}), cde = el('button', { type: 'button', onclick: () => { sel = { de: '', ate: '' }; aviso = ''; tela(); } }, el('span', {}, 'Check-in'), de), cate = el('button', { type: 'button', onclick: () => { if (sel.de) { sel = { de: sel.de, ate: '' }; aviso = ''; tela(); } } }, el('span', {}, 'Check-out'), ate), txt = el('p', { class: 'folha-conta', role: 'status' }), pronto = el('button', { type: 'button', class: 'bt', onclick: () => { valeu = true; f.close(); } }, 'Use these dates'), chips = el('div', {});
  const f = el('dialog', { class: 'folha', 'aria-label': 'Pick your nights' }, el('div', { class: 'folha-topo' }, el('h2', {}, 'When are you coming?'), el('button', { type: 'button', class: 'folha-fecha', 'aria-label': 'Close', onclick: () => f.close() })), el('div', { class: 'folha-datas' }, cde, cate), chips, el('div', { class: 'dias folha-sem' }, semanas()), lista, el('div', { class: 'folha-pe' }, txt, pronto));
  folha = () => { repinta(lista, x()); de.textContent = sel.de ? curta(sel.de) : 'Pick a day'; ate.textContent = sel.ate ? curta(sel.ate) : sel.de ? 'Pick a day' : '-'; cde.classList.toggle('vez', !sel.de); cate.classList.toggle('vez', !!sel.de && !sel.ate); const c = conta(sel); txt.replaceChildren(...(c ? [el('b', {}, reais(total(q(), sel.de, sel.ate))), el('span', {}, `${noites(sel.de, sel.ate)} ${noites(sel.de, sel.ate) > 1 ? 'nights' : 'night'}`)] : [el('span', {}, aviso || (sel.de ? 'Tap your check-out day.' : 'Tap your check-in day.'))])); pronto.disabled = !c; chips.replaceChildren(atalhos(s => rola(s.de))); };
  f.addEventListener('click', e => { if (e.target === f) f.close(); }); f.addEventListener('close', () => { folha = null; f.remove(); document.documentElement.classList.remove('parada'); if (!valeu && !sel.ate) sel = antes; aviso = ''; if (sel.de) mes = sel.de.slice(0, 7); tela(); });
  document.body.append(f); document.documentElement.classList.add('parada'); f.showModal(); folha(); const v = sel.de || antes.de; if (v) lista.scrollTop = lista.querySelector(`[data-dia="${v}"]`).closest('.mes').offsetTop - lista.offsetTop;
}
const barra = document.getElementById('barra'), tab = barra?.querySelector('.tabela'); let antes = null;
const conta = s => s.de && s.ate && !motivo(s) ? `${noites(s.de, s.ate)} ${noites(s.de, s.ate) > 1 ? 'nights' : 'night'}, ${reais(total(q(), s.de, s.ate))} in total` : '';
const mudaMes = n => { const onde = tab && !tab.hidden ? tab : a; mes = outroMes(mes, n); tela(); onde.querySelectorAll('.troca-mes button')[n < 0 ? 0 : 1]?.focus({ preventScroll: true }); };
function abre(qual) {
  if (pequena.matches) return abreFolha(qual);
  if (tab.hidden) { antes = { ...sel }; if (sel.de) mes = sel.de.slice(0, 7); }
  if (qual === 'ate' && sel.de) { sel = { de: sel.de, ate: '' }; aviso = 'Pick your check-out day.'; } else { sel = { de: '', ate: '' }; aviso = 'Pick your check-in day.'; }
  tab.hidden = false; tela(); tab.querySelector('[data-dia]:not(:disabled)')?.focus({ preventScroll: true });
  const r = tab.getBoundingClientRect(); if (r.bottom > innerHeight) scrollBy({ top: Math.min(r.bottom - innerHeight + 16, barra.getBoundingClientRect().top - 90), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function guarda() { if (!tab || tab.hidden) return; tab.hidden = true; if (!sel.ate && antes?.ate && livre(q(), antes.de, antes.ate)) sel = antes; aviso = ''; tela(); }
function pinta() {
  if (!barra) return; barra.de.value = sel.ate ? sel.de : ''; barra.ate.value = sel.ate; barra.chale.value = chale;
  for (const b of barra.querySelectorAll('.data')) { const p = b.dataset.p; b.textContent = sel[p] ? curta(sel[p]).replace(' de ', ' ') : 'Pick a date'; b.classList.toggle('vez', !tab.hidden && (p === 'de' ? !sel.de : !!sel.de && !sel.ate)); b.setAttribute('aria-expanded', String(!tab.hidden)); }
  barra.querySelector('.conta').textContent = conta(sel) || (tab.hidden ? aviso : ''); if (tab.hidden) return tab.replaceChildren();
  tab.replaceChildren(meses({ q: q(), sel, mes, hoje: A.hoje, escolhe, muda: mudaMes }), el('div', { class: 'tabela-pe' }, el('p', { class: 'dica', role: 'status' }, conta(sel) || aviso), el('button', { type: 'button', class: 'bt claro', onclick: () => { guarda(); barra.querySelector('.data').focus({ preventScroll: true }); } }, sel.ate ? 'Done' : 'Close')));
}
function espia(e) {
  const b = e.target.closest?.('[data-dia]'); if (!b || b.disabled || !sel.de || sel.ate) return; const x = b.dataset.dia, raiz = e.currentTarget;
  const s = { de: sel.de, ate: x }, vale = x > sel.de && livre(q(), sel.de, x); raiz.querySelectorAll('[data-dia]').forEach(k => k.classList.toggle('dentro', k.dataset.dia === sel.de || (vale && k.dataset.dia > sel.de && k.dataset.dia <= x)));
  const p = raiz.querySelector('.dica'); if (p) p.textContent = (vale && conta(s)) || aviso;
}
function tela(foco) {
  const k = q(), pronto = sel.de && sel.ate && !motivo(sel), t = pronto ? total(k, sel.de, sel.ate) : 0, sinal = Math.round(t * A.sinal / 100);
  const troca = !fixo && el('fieldset', { class: 'qual' }, el('legend', {}, 'Shack'), A.quartos.map(x => el('label', {}, el('input', { type: 'radio', name: 'chale', value: x.slug, checked: x.slug === chale, onchange: () => { chale = x.slug; erro = ''; aviso = ''; if (sel.ate && !livre(q(), sel.de, sel.ate)) { sel = { de: '', ate: '' }; aviso = `Those nights are booked at ${x.nome}. Pick others.`; } tela(); a.querySelector(`[value=${x.slug}]`)?.focus(); } }), el('span', {}, x.nome.replace(/^Chalé (?=\D)/, '')))));
  const resumo = el(completo ? 'form' : 'aside', { class: 'resumo', novalidate: completo, onsubmit: completo && fecha, 'aria-label': 'Booking summary' }, el('h3', {}, k.nome),
    el('dl', {}, lin('Check-in', sel.de ? curta(sel.de) : 'Pick in the calendar'), lin('Check-out', sel.ate ? curta(sel.ate) : sel.de ? 'Pick in the calendar' : '-'), pronto && lin(noites(sel.de, sel.ate) + (noites(sel.de, sel.ate) > 1 ? ' nights' : ' night'), reais(t))),
    pronto && el('p', { class: 'total' }, 'Total', el('b', {}, reais(t))), pronto && el('p', { class: 'sinal' }, `${A.sinal}% deposit now: ${reais(sinal)}. You settle the rest with your hosts.`), el('p', { class: 'dica', role: 'status' }, aviso),
    completo ? [campo('nome', 'Full name', { autocomplete: 'name' }), campo('telefone', 'Email', { type: 'email', autocomplete: 'email', maxlength: 120 }), campo('recado', 'Message for your hosts (optional)', { area: true, rows: 2, maxlength: 400 }), el('p', { class: 'erro', role: 'alert' }, erro), el('button', { class: 'bt', disabled: ocupado }, ocupado ? 'Booking...' : 'Book these nights')]
      : [el('a', { class: 'bt', href: `${loja.base}book/?chale=${chale}${sel.ate ? `&de=${sel.de}&ate=${sel.ate}` : ''}` }, 'Continue booking')]);
  const campos = el('div', { class: 'cal-cel' }, el('div', { class: 'folha-datas' }, ['de', 'ate'].map(p => el('button', { type: 'button', onclick: () => abreFolha(p) }, el('span', {}, p === 'de' ? 'Check-in' : 'Check-out'), el('b', {}, sel[p] ? curta(sel[p]) : 'Pick a date')))), el('p', { class: 'rotulo' }, 'Next free weekends'), atalhos(), el('button', { type: 'button', class: 'bt claro', onclick: () => abreFolha('') }, 'See the whole calendar'));
  a.replaceChildren(el('div', { class: 'cal' }, troca, atalhos(), meses({ q: k, sel, mes, hoje: A.hoje, escolhe, muda: mudaMes }), campos), resumo); pinta(); folha?.(); fixa?.();
  if (foco && !folha) (tab && !tab.hidden ? tab : a).querySelector(`[data-dia="${foco}"]`)?.focus({ preventScroll: true });
}
async function fecha(e) {
  e.preventDefault(); if (ocupado) return; const falha = (n, t) => { erro = t; tela(); a.querySelector(n)?.focus(); }, m = motivo(sel);
  if (m) return falha('[data-dia]:not(:disabled)', m); if (d.nome.trim().length < 2) return falha('[name=nome]', 'Please enter your name.'); if (!foneOk(d.telefone)) return falha('[name=telefone]', 'Please check your email address.');
  const t = total(q(), sel.de, sel.ate), quando = `${q().nome}, ${dataBr(sel.de)} to ${dataBr(sel.ate)}`; if (A.exemplo) return pago({ numero: 0, total_centavos: t, sinal_centavos: Math.round(t * A.sinal / 100) }, quando);
  ocupado = true; erro = ''; tela(); const r = await servidor('sites_chale_reservar', { p_loja: loja.loja, p_dados: { ...d, telefone: soFone(d.telefone), chale, chegada: sel.de, saida: sel.ate } }); ocupado = false;
  if (!r.ok) { if (r.ocupado) { const n = await agenda(); if (n.ok) Object.assign(A, n); sel = { de: '', ate: '' }; } erro = r.erro; return tela(); } pago(r, quando);
}
function pago(r, quando) {
  const t = document.getElementById('tit-r'), onde = r.pix?.chave || '', link = /^https:\/\//.test(onde); t.textContent = r.pix ? `Booking ${r.numero} received` : 'This is where your guest pays';
  a.className = 'pago sem-qr'; a.replaceChildren(el('div', {}, el('p', { class: 'preco grande' }, reais(r.sinal_centavos), el('small', {}, `deposit on ${reais(r.total_centavos)}`)), el('p', {}, quando + '.'), r.pix ? [link ? el('a', { class: 'bt', href: onde, target: '_blank', rel: 'noopener' }, 'Pay the deposit') : el('p', {}, `Bank transfer to ${r.pix.nome}, account ${onde}. Reference: booking ${r.numero}.`), el('p', {}, 'Your nights are held for 24 hours. Your hosts check the deposit and confirm by email.'), el('a', { class: 'bt claro', href: `mailto:${loja.zap}?subject=${encodeURIComponent('Booking ' + r.numero)}&body=${encodeURIComponent(`Hi! I made booking ${r.numero} on your website: ${quando}. I have paid the ${reais(r.sinal_centavos)} deposit.`)}` }, 'I have paid, tell my hosts')]
    : [el('p', {}, 'This is a demo: nothing was booked and nothing is charged. On the live website, a button here opens your own PayPal or Stripe payment link, or the guest sees your bank account number, with the deposit amount already worked out.'), el('a', { class: 'bt', href: document.body.dataset.painel || '../manage/' }, 'See your bookings page')]));
  t.focus(); scrollTo(0, 0);
}
let fixa = null;
function poeFixa() { if (completo) return; const v = el('p', {}), b = el('button', { type: 'button', class: 'bt', onclick: () => { if (sel.ate) location.href = `${loja.base}book/?chale=${chale}&de=${sel.de}&ate=${sel.ate}`; else abreFolha('de'); } }, 'Book'), datas = el('button', { type: 'button', class: 'fixa-datas', onclick: () => abreFolha('') }, v), f = el('div', { class: 'fixa', hidden: true }, datas, b);
  fixa = () => { v.replaceChildren(...(sel.ate ? [el('b', {}, reais(total(q(), sel.de, sel.ate))), el('span', {}, curto(sel))] : [el('b', {}, reais(q().preco)), el('span', {}, 'per night')])); }; document.body.append(f); fixa(); const perto = new Set(), o = new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? perto.add(e.target) : perto.delete(e.target); f.hidden = perto.size > 0; }); [barra, a, document.querySelector('.rodape'), !barra && document.querySelector('.chale-topo')].filter(Boolean).forEach(x => o.observe(x)); }
const fechada = completo && A.vende === false;
if (!A.ok || !A.quartos.length || fechada) a.replaceChildren(el('p', {}, A.erro || (fechada ? 'Online booking is not open yet. Please arrange your dates with your hosts.' : 'The calendar is not open yet.')), el('a', { class: 'bt', href: `mailto:${loja.zap}` }, 'Email your hosts'));
else {
  if (!q()) chale = A.quartos[0].slug; const p = { de: dia(u.get('de')), ate: dia(u.get('ate')) };
  if (p.de && p.ate) { const m = motivo(p); m ? aviso = m : sel = p; } else sel = sugerida = proximo(q());
  mes = (sel.de || (p.de >= A.hoje ? p.de : A.hoje)).slice(0, 7); tela();
  poeFixa(); a.addEventListener('mouseover', espia);
  if (barra) {
    tab.addEventListener('mouseover', espia); barra.querySelectorAll('.data').forEach(b => b.addEventListener('click', () => abre(b.dataset.p)));
    barra.chale.addEventListener('change', () => { chale = barra.chale.value; aviso = ''; if (sel.ate && !livre(q(), sel.de, sel.ate)) { if (sel === sugerida) { sel = sugerida = proximo(q()); if (sel.de) mes = sel.de.slice(0, 7); } else { sel = { de: '', ate: '' }; aviso = `Those nights are booked at ${q().nome}. Pick others.`; } } tela(); });
    barra.addEventListener('submit', e => { if (!sel.ate) { e.preventDefault(); abre(sel.de ? 'ate' : 'de'); } });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !tab.hidden) { guarda(); barra.querySelector('.data').focus({ preventScroll: true }); } });
    addEventListener('pointerdown', e => { if (!barra.contains(e.target) && !a.contains(e.target) && !folha) guarda(); });
    a.addEventListener('click', () => { if (!tab.hidden) { tab.hidden = true; pinta(); } }, true);
  }
}
