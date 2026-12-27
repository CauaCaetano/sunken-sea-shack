const b = document.querySelector('.abre-menu'), topo = document.querySelector('.topo');
const abre = v => { b.setAttribute('aria-expanded', v); topo.classList.toggle('aberto', v); b.textContent = v ? 'Close' : 'Menu'; };
b.addEventListener('click', () => abre(b.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && topo.classList.contains('aberto')) { abre(false); b.focus(); } });

export const loja = { ...document.body.dataset };
export async function servidor(funcao, dados) {
  try {
    const r = await fetch(`${loja.api}/rest/v1/rpc/${funcao}`, { method: 'POST', headers: { apikey: loja.chave, 'content-type': 'application/json' }, body: JSON.stringify(dados) });
    if (!r.ok) return { ok: false, erro: 'The server did not answer. Please try again.' };
    const j = await r.json(); if (j?.erro) j.erro = AVISOS[j.erro] || (/^A estadia mínima/.test(j.erro) ? 'That is shorter than the minimum stay.' : 'Something went wrong. Please try again.'); return j;
  } catch { return { ok: false, erro: 'No connection. Check your internet and try again.' }; }
}
export function el(tag, props = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (v == null || v === false) continue; k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k === 'class' ? e.className = v : e.setAttribute(k, v === true ? '' : v); }
  e.append(...filhos.flat().filter(f => f != null && f !== false)); return e;
}
export const guarda = { ler(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, por(k, v) { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { /* navegador sem memória: segue sem guardar */ } } };
export const reais = c => (c / 100).toLocaleString('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: c % 100 ? 2 : 0 });
export const centavos = t => { let s = String(t ?? '').replace(/[R$\s]/g, ''); if (!s) return null; s = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, '') : s; const n = Number(s); return n >= 0 && n < 1e6 ? Math.round(n * 100) : null; };
export const proposta = document.body.hasAttribute('data-proposta');
export const soFone = t => String(t).trim();
export const foneOk = t => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(soFone(t));
const AVISOS = {"Acesso não confere.":"That access code is not right.","A reserva pelo site ainda não está aberta.":"Online booking is not open yet.","Confira as datas.":"Please check the dates.","Confira o chalé e as datas.":"Please check the cabin and the dates.","Confira os preços e o endereço do calendário (tem que ser do Airbnb ou da Booking).":"Please check the prices and the calendar link (it has to be from Airbnb or Booking).","Dados inválidos.":"Please check what you entered.","Escolha a chegada e a saída.":"Pick your check-in and check-out.","Escolha o chalé.":"Pick a cabin.","Escreva seu nome.":"Please enter your name.","Essas datas acabaram de ser reservadas. Escolha outras.":"Those nights have just been booked. Pick others.","Essas datas já foram ocupadas por outra reserva.":"Another booking already has those nights.","Já existe reserva esperando o sinal. Chame no WhatsApp.":"You already have a booking waiting for its deposit. Please email us.","Já tem reserva nessas datas.":"There is already a booking on those dates.","Muitos pedidos agora. Chame no WhatsApp.":"Too many requests right now. Please email us.","O sinal vai de 10 a 100% e o mínimo de 1 a 14 noites.":"The deposit goes from 10 to 100% and the minimum stay from 1 to 14 nights.","Reserva não encontrada.":"Booking not found."};
