
"use strict";
/* =========================================================
   UTILIDADES
   ========================================================= */
const MESES = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const MESES_L = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const DIAS = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
function miles(entero){ return String(entero).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
function eur(n, signo){
  if (n == null) return "sin importe";
  const s = Math.abs(n).toFixed(2).split(".");
  return (n < 0 ? "−" : (signo && n > 0 ? "+" : "")) + miles(s[0]) + "," + s[1] + " €";
}
const eur0 = n => (Math.round(n) < 0 ? "−" : "") + miles(Math.round(Math.abs(n))) + " €";
const eurS = n => n == null ? "¿?" : eur(n);            // saldo que puede faltar
const pct = v => v == null || !isFinite(v) ? "—" : (v < 0 ? "−" : "") + Math.abs(v).toFixed(1).replace(".", ",") + " %";
const tasa = m => !m.completo ? "mes sin cerrar" : m.ingresos ? pct(m.ahorro / m.ingresos * 100) : "—";
const r2 = n => Math.round(n * 100) / 100;
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const plural = (n, uno, varios) => n + " " + (n === 1 ? uno : varios);
const leer = t => { const [y,m,d] = t.split("-").map(Number); return new Date(y, m - 1, d || 1); };
const iso = d => d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
const ym = d => iso(d).slice(0, 7);
const sumar = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
const corta = d => String(d.getDate()).padStart(2,"0") + "/" + String(d.getMonth()+1).padStart(2,"0");
const larga = d => DIAS[d.getDay()] + " " + d.getDate() + " de " + MESES_L[d.getMonth()];
const nombreMes = k => { const [y, m] = k.split("-").map(Number); return MESES_L[m-1] + " " + y; };
const mesCorto = k => cap(MESES_L[+k.slice(5) - 1]);
const entre = (a, b) => Math.round((b - a) / 86400000);
// Sin transferencias entre bancos en la zona euro: 1 de enero, Viernes Santo, Lunes de Pascua, 1 de mayo, 25 y 26 de diciembre.
const festivoBancario = d => {
  if (["1-1", "5-1", "12-25", "12-26"].includes(`${d.getMonth() + 1}-${d.getDate()}`)) return true;
  const f = Math.floor, y = d.getFullYear(), a = y % 19, b = f(y / 100), c = y % 100;
  const h = (19 * a + b - f(b / 4) - f((b - f((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * f(c / 4) - h - c % 4) % 7, m = f((a + 11 * h + 22 * l) / 451);
  const pascua = new Date(y, f((h + l - 7 * m + 114) / 31) - 1, (h + l - 7 * m + 114) % 31 + 1);
  return +d === +sumar(pascua, -2) || +d === +sumar(pascua, 1);
};
const laborable = d => { const r = new Date(d); while (r.getDay() === 0 || r.getDay() === 6 || festivoBancario(r)) r.setDate(r.getDate() + 1); return r; };   // ese día o el siguiente hábil
const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $ = id => document.getElementById(id);
const ETQ = {exacto: "Exacto", ultimo_real: "Último real", por_confirmar: "Por confirmar", sin_importe: "Sin importe", aviso: "Aviso", hipotesis: "Hipótesis"};
// Iconos de trazo (24×24)
const ICO = {
  inicio: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  pasado: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 3"/>',
  futuro: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h3v3H8z"/>',
  herramientas: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  comprar: '<path d="M5 7h14l-1.5 11a2 2 0 0 1-2 1.7h-7A2 2 0 0 1 6.5 18z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/>',
  inversiones: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
  aportacion: '<path d="M12 3v11"/><path d="M7.5 9.5L12 14l4.5-4.5"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  ingresos: '<path d="M12 20V8"/><path d="M7.5 12.5L12 8l4.5 4.5"/><path d="M4 4h16"/>',
  financiacion: '<path d="M3 10l9-6 9 6"/><path d="M5 10v9h14v-9"/><path d="M10 19v-5h4v5"/>',
  banco: '<path d="M3 9.5l9-5.5 9 5.5"/><path d="M5 10v8M9.7 10v8M14.3 10v8M19 10v8"/><path d="M3 20h18"/>',
  escudo: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/>',
  liquidez: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
  patrimonio: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H19a1 1 0 0 1 1 1v3"/><path d="M3 7.5V18a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-9H5.5A2.5 2.5 0 0 1 3 7.5z"/><circle cx="16.5" cy="14.5" r="1.3"/>',
  tarjeta: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
  casa: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
};
const icono = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k] || ""}</svg>`;
const cert = c => `<span class="cert ${c}">${ETQ[c] || c}</span>`;

/* =========================================================
   MODELO
   ========================================================= */
const D = window.DATOS;
const C = D ? D.config : null;
const HOY = (() => { const d = new Date(); d.setHours(0,0,0,0); return d; })();

// --- Cuentas: cada banco con su color, su extracto y su saldo. Admite también un datos.js antiguo (una sola cuenta).
// Saldo de una cuenta: el del último apunte de su extracto; si no hay extracto, el dado a mano (con su fecha y su fuente)
// (saldo + a_fecha + fuente); si tampoco, no se sabe y no se suma.
const CUENTAS = (() => {
  if (!D || !C) return [];
  const l = (C.cuentas || []).filter(c => c.activa !== false).map(c => ({...c}));
  if (!l.some(c => c.principal)){
    const v = C.cuenta_principal || {};
    l.unshift({id: "cra", nombre: String(v.nombre || "Cuenta").replace(/^Cuenta /, ""), color: "verde", principal: true});
  }
  const pri = l.find(c => c.principal), por = {};
  for (const c of l){
    c.movs = []; por[c.id] = c;
    c.cls = "b-" + (["verde", "azul", "celeste"].includes(c.color) ? c.color : "gris");
    c.corto = c.corto || c.nombre;   // v18: «Ahorro» y «Gasto» cuando ya se ve que son de Ibercaja
    c.col = c.cls === "b-verde" ? "var(--verde)" : c.cls === "b-azul" ? "var(--azul)" : c.cls === "b-celeste" ? "var(--celeste)" : "var(--gris-b)";
    c.suave = c.cls === "b-verde" ? "var(--verde-suave)" : c.cls === "b-azul" ? "var(--azul-suave)" : c.cls === "b-celeste" ? "var(--celeste-suave)" : "var(--raya-2)";
  }
  for (const m of D.movimientos || []){ const x = {...m, f: leer(m.fecha)}; x.cuenta = por[m.cuenta] ? m.cuenta : pri.id; por[x.cuenta].movs.push(x); }
  for (const c of l){
    if (c.movs.length){ c.saldo = c.movs[c.movs.length - 1].saldo; c.base = c.movs.reduce((a, m) => m.f > a ? m.f : a, c.movs[0].f); c.origen = "extracto"; }
    else if (c.saldo != null && c.a_fecha){ c.base = leer(c.a_fecha); c.origen = "dato"; }
    else { c.saldo = null; c.base = null; c.origen = null; }
    c.visto = c.base && c.extracto_hasta && leer(c.extracto_hasta) > c.base ? leer(c.extracto_hasta) : c.base;
  }
  return l;
})();
const PRI = CUENTAS.find(c => c.principal) || null;
const MULTI = CUENTAS.length > 1;
const CON_SALDO = CUENTAS.filter(c => c.saldo != null);
const MOVS = CUENTAS.flatMap(c => c.movs).sort((a, b) => a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0);
// BASE: la fecha del dato más reciente (de ahí arranca el conjunto). DATO_VIEJO: la del más antiguo (frescura): hasta dónde llega el
// extracto (`extracto_hasta`), aunque esos últimos días no haya movimientos.
const BASE = CON_SALDO.length ? new Date(Math.max(...CON_SALDO.map(c => +c.base))) : new Date(HOY);
const DATO_VIEJO = CON_SALDO.length ? new Date(Math.min(...CON_SALDO.map(c => +c.visto))) : BASE;
const cuentaDe = id => CUENTAS.find(c => c.id === id) || PRI;
const idCuenta = x => x && x.cuenta && CUENTAS.some(c => c.id === x.cuenta) ? x.cuenta : PRI.id;   // sin «cuenta» = la principal
// v18: varias cuentas del mismo banco forman un grupo. «sel» puede ser "todas", el id de una cuenta o "g:" + el banco
const GRUPOS = [...new Set(CUENTAS.map(c => c.grupo).filter(Boolean))].map(g => ({id: "g:" + g, nombre: g, cs: CUENTAS.filter(c => c.grupo === g)})).filter(g => g.cs.length > 1);
const grupoDe = sel => GRUPOS.find(g => g.id === sel) || null;
const selCuentas = sel => sel === "todas" ? CUENTAS : grupoDe(sel) ? grupoDe(sel).cs : CUENTAS.filter(c => c.id === sel);
const varias = sel => selCuentas(sel).length > 1;                       // ¿hay que decir de qué cuenta es cada cosa?
const nomSel = sel => sel === "todas" ? "tus cuentas" : grupoDe(sel) ? grupoDe(sel).nombre : cuentaDe(sel).nombre;
const movsDe = sel => sel === "todas" ? MOVS : grupoDe(sel) ? MOVS.filter(m => selCuentas(sel).some(c => c.id === m.cuenta)) : cuentaDe(sel).movs;
const enSel = (x, sel) => selCuentas(sel).some(c => c.id === idCuenta(x));
const baseMovs = sel => { const l = selCuentas(sel).filter(c => c.movs.length); return l.length ? new Date(Math.min(...l.map(c => +c.base))) : BASE; };
const origenTxt = c => c.origen === "extracto" ? "Extracto al " + corta(c.visto) : c.origen === "dato" ? "Dato del " + corta(c.base) + (c.fuente ? " · " + c.fuente : "") : "Falta el saldo";
const punto = c => `<span class="pb ${c.cls}"></span>`;
const banco = c => `<span class="banco ${c.cls}"><span class="pb"></span>${esc(c.nombre)}</span>`;

// --- Categorías: primero la que fija el CSV; si no, la primera cuyo patrón encaja
const CATS = C ? C.categorias.map(c => ({...c, re: c.patron ? new RegExp(c.patron, "i") : null})) : [];
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
CAT.sin_categoria = {id: "sin_categoria", nombre: "Sin categoría", tipo: "gasto"};
function categorizar(m){
  let pat = null;
  for (const c of CATS) if (c.re && c.re.test(m.concepto)){ pat = c.id; break; }
  if (m.categoria === "neutro") return (pat && ["interno","compra_piso"].includes(CAT[pat].tipo)) ? pat : "interno";
  if (m.categoria && CAT[m.categoria]) return m.categoria;
  return pat || "sin_categoria";
}
for (const m of MOVS){
  m.cat = categorizar(m);
  m.tipo = m.cat === "sin_categoria" ? (m.importe > 0 ? "ingreso" : "gasto") : CAT[m.cat].tipo;
}
// v16 · Nombre claro: si el concepto del extracto encaja con un fijo de config.json (su patrón, mismo signo y misma cuenta),
// se enseña el nombre del fijo y el concepto original debajo. Solo cambia lo que se lee: ningún importe ni categoría.
const FIJOS_RE = (C.fijos || []).filter(f => f.patron).map(f => { try { return {re: new RegExp(f.patron, "i"), f}; } catch(e){ return null; } }).filter(Boolean);
for (const m of MOVS){
  const x = FIJOS_RE.find(({re, f}) => re.test(m.concepto) && Math.sign(m.importe) === (f.tipo === "ingreso" ? 1 : -1) && (!f.cuenta || f.cuenta === m.cuenta));
  m.alias = x ? x.f.nombre : null;
}
// v18 · Conceptos del banco en claro: solo cambia lo que se lee. El concepto original sigue en la ficha del movimiento y en la búsqueda.
const TITULAR = (() => { try { return C.titular_patron ? new RegExp(C.titular_patron, "i") : null; } catch(e){ return null; } })();
const titulo = t => cap(t.toLowerCase().replace(/(^|[\s'*.-])([a-záéíóúñü])/g, (x, a, b) => a + b.toUpperCase()).replace(/ (De|Del|La|Las|Los|Y|En|El) /g, x => x.toLowerCase()));
const persona = t => { const p = titulo(t.trim()).split(/\s+/); return p.slice(0, p.length > 3 ? 3 : 2).join(" "); };
function otraCuenta(m){   // la pareja de un traspaso: mismo importe con el signo cambiado, en otra cuenta tuya y a menos de 5 días
  const p = MOVS.find(x => x.cuenta !== m.cuenta && Math.abs(x.importe + m.importe) < 0.005 && Math.abs(entre(x.f, m.f)) <= 4 && x.tipo === "interno");
  return p ? cuentaDe(p.cuenta) : null;
}
function enClaro(t, m){
  const s = String(t || "").replace(/\s+/g, " ").trim(), entra = m ? m.importe > 0 : true; let x;
  if (/^n[oó]mina/i.test(s)) return "Nómina de Ibercaja";   // v19: antes que tu nombre, que también viene en el concepto
  if (/transferencia interna|traspaso ibercaja/i.test(s) || (m && m.tipo === "interno" && /trf|transf|trasp/i.test(s))){
    const o = m ? otraCuenta(m) : null;
    return (entra ? "Traspaso desde " : "Traspaso a ") + (o ? o.nombre : "otra cuenta tuya");
  }
  if (TITULAR && TITULAR.test(s)) return entra ? "Transferencia a tu nombre" : "Transferencia desde tu cuenta";
  if (x = s.match(/^bizum comercio · bizum (?:cargo|abono) (.+)$/i)) return titulo(x[1]);
  if (x = s.match(/^bizum · bizum (cargo|abono) (.+)$/i)) return (/cargo/i.test(x[1]) ? "Bizum a " : "Bizum de ") + persona(x[2]);
  if (x = s.match(/^(?:cargo|abono) bizum - (.+)$/i)) return "Bizum: " + x[1].toLowerCase();
  if (/^carga en tarjeta virtual/i.test(s)) return "Recarga de la tarjeta virtual";
  if (/^descarga (en|de) tarjeta virtual/i.test(s)) return "Descarga de la tarjeta virtual";
  if (/cajero/i.test(s)) return entra ? "Ingreso en cajero" : "Retirada en cajero";
  if (/^tarjeta \d+-visa|facturaci[oó]n tarjeta/i.test(s)) return "Tarjeta de crédito";
  if (/^liq\.cta|liquidacion intereses/i.test(s)) return entra ? "Intereses de la cuenta" : "Comisiones de la cuenta";
  if (/^chq/i.test(s)) return "Cheque";
  if (/eats/i.test(s)) return "Uber Eats";
  x = s.replace(/^(tj-|tarjeta visa · |rcbo\.\s*|recibo · |trf\.?\s*|transferencia otra entidad · )/i, "").replace(/^[a-z]{2,4}\*/i, "").replace(/ [a-z]*\d[a-z\d]{5,}$/i, "").replace(/ \d{4}( zaragoza)?$/i, "").replace(/ zaragoza$/i, "");
  return titulo(x.trim() || s);
}
for (const m of MOVS) m.claro = m.alias || enClaro(m.concepto, m);

// --- Resumen por mes: ingresos y gastos corrientes (sin movimientos entre cuentas propias ni la compra del piso).
// sel = "todas" o el id de una cuenta. porCta guarda lo mismo separado por banco.
function resumenMeses(sel = "todas"){
  const r = {}, base = baseMovs(sel);
  for (const m of movsDe(sel)){
    const k = m.fecha.slice(0, 7);
    const x = r[k] || (r[k] = {k, ingresos: 0, gastos: 0, porCat: {}, porIng: {}, porCta: {}, interno: 0, compra: 0, hasta: m.f, n: 0});
    const b = x.porCta[m.cuenta] || (x.porCta[m.cuenta] = {ingresos: 0, gastos: 0, porCat: {}, n: 0});
    x.n++; b.n++; if (m.f > x.hasta) x.hasta = m.f;
    if (m.tipo === "ingreso"){ x.ingresos += m.importe; b.ingresos += m.importe; x.porIng[m.cat] = (x.porIng[m.cat] || 0) + m.importe; }
    else if (m.tipo === "gasto"){ x.gastos -= m.importe; b.gastos -= m.importe; x.porCat[m.cat] = (x.porCat[m.cat] || 0) - m.importe; b.porCat[m.cat] = (b.porCat[m.cat] || 0) - m.importe; }
    else if (m.tipo === "interno") x.interno += m.importe;
    else x.compra += m.importe;
  }
  return Object.values(r).sort((a, b) => a.k < b.k ? -1 : 1).map(x => {
    const finMes = new Date(+x.k.slice(0,4), +x.k.slice(5,7), 0);
    for (const c in x.porCat) x.porCat[c] = r2(x.porCat[c]);
    for (const c in x.porIng) x.porIng[c] = r2(x.porIng[c]);
    for (const b of Object.values(x.porCta)){ b.ingresos = r2(b.ingresos); b.gastos = r2(b.gastos); for (const c in b.porCat) b.porCat[c] = r2(b.porCat[c]); }
    return {...x, ingresos: r2(x.ingresos), gastos: r2(x.gastos), ahorro: r2(x.ingresos - x.gastos), interno: r2(x.interno), compra: r2(x.compra), completo: base >= finMes, finMes};
  });
}

// --- Ocurrencias mensuales. v19: un cargo, el día que toca aunque sea fin de semana o festivo (la hipoteca se cobró el domingo 15/11 y las
// tarjetas el sábado 05/12); un cobro, ese día o el siguiente hábil. Es lo prudente: el dinero sale antes y entra después. Igual en generar_datos.py
function ocurrencias(dia, meses, desde, hasta, cobro){
  const r = []; let y = desde.getFullYear(), m = desde.getMonth() - 1;
  if (m < 0){ m = 11; y--; }
  while (new Date(y, m, 1) <= hasta){
    if (!meses || meses.includes(m + 1)){
      const d0 = new Date(y, m, Math.min(dia, new Date(y, m + 1, 0).getDate())), d = cobro ? laborable(d0) : d0;
      if (d > desde && d <= hasta) r.push(d);
    }
    m++; if (m > 11){ m = 0; y++; }
  }
  return r;
}

// --- Deudas con cuadro de amortización: cuota del mes y capital pendiente tras la última cuota pasada.
// La «última cuota pasada» se mira con la fecha del dato de la cuenta que la paga.
const deudaDe = id => C.deudas.find(d => d.id === id);
function cuotaEn(f, d){
  if (!f.cuadro || f.cuadro_vigente === false) return f.importe;   // v15: cuadro caducado → última cuota real
  const deu = deudaDe(f.cuadro), x = deu && deu.cuadro && deu.cuadro.find(x => x.fecha.slice(0, 7) === ym(d));
  return x ? x.cuota : f.importe;
}
function filaCuadro(deu, d){ let r = null; for (const x of deu.cuadro || []) if (leer(x.fecha) <= d) r = x; return r; }
const baseDeuda = deu => { const f = C.fijos.find(f => f.cuadro === deu.id); return (f && cuentaDe(idCuenta(f)).base) || BASE; };
const pendienteDe = deu => { const x = deu.cuadro ? filaCuadro(deu, baseDeuda(deu)) : null; return x ? x.pendiente : deu.pendiente; };

// --- La previsión: solo resta lo que tiene importe real; lo demás se cuenta como «sin importe».
// Cada cuenta se prevé desde la fecha de su último dato. Un traspaso entre cuentas propias resta en una y suma en la otra.
function yaEnExtracto(f, d, c){
  if (!f.patron) return false;
  const re = new RegExp(f.patron, "i"), mes = ym(d), signo = f.tipo === "ingreso" ? 1 : -1;
  return c.movs.some(m => m.fecha.slice(0, 7) === mes && Math.sign(m.importe) === signo && re.test(m.concepto));
}
// v19: un cargo que tocaba en los 7 días antes del último dato y no aparece en el extracto (el banco lo pasa más tarde: festivo, fin de
// semana) se reserva desde el primer día. Pasada esa semana, avisa el generador. Igual en generar_datos.py
const GRACIA = 7;
function yaCargado(x, e, c){
  const re = x.patron ? new RegExp(x.patron, "i") : null, a = sumar(e.fecha, -GRACIA);
  return c.movs.some(m => m.f >= a && m.importe < 0 && (re ? re.test(m.concepto) : x.tarjeta ? m.importe <= e.importe + 0.005 : Math.abs(m.importe - e.importe) < 0.005));
}
const yaPagado = (v, c) => !!v.es_cargo && v.importe != null && c.movs.some(m => m.tipo !== "interno" && m.f >= sumar(leer(v.fecha), -Math.max(v.aviso_dias || 0, GRACIA)) && Math.abs(m.importe + v.importe) < 0.005);
const sumaCompras = l => r2(l.reduce((s, x) => s + (x.tipo === "devolucion" ? -1 : 1) * x.importe, 0));
function eventosDe(c, fin){
  const desde = c.base || BASE, es = x => idCuenta(x) === c.id, ev = [], antes = c.origen === "extracto" ? sumar(desde, -GRACIA) : desde;
  const poner = (x, e) => {
    if (e.fecha > desde) ev.push(e);
    else if (e.importe != null && e.clase === "gasto" && !yaCargado(x, e, c)) ev.push({...e, fecha: sumar(desde, 1), atrasado: true, tocaba: e.fecha, nota: `Tocaba el ${corta(e.fecha)} y no está en el extracto: se reserva. ${e.nota || ""}`.trim()});
  };
  for (const f of C.fijos){
    if (f.activo === false || !es(f)) continue;
    for (const d of ocurrencias(f.dia, f.meses, antes, fin, f.tipo === "ingreso")){
      // Si ese mes ya está cobrado o cargado en el extracto (p. ej. el día 1 cae en domingo y entra antes), no se vuelve a contar
      if (yaEnExtracto(f, d, c) || (f.desde && d < leer(f.desde))) continue;   // «desde»: primer día en que cuenta
      const imp = cuotaEn(f, d), nota = f.nota || "";
      // v18: tarjeta de otro banco sin liquidación → las compras que el banco ya marca para ese cargo son el mínimo («Por confirmar»)
      if (f.tarjeta && imp == null){
        const compras = (C._tarjetas_movs || []).filter(x => x.cargo && x.tarjeta === f.tarjeta && x.cargo.slice(0, 7) === ym(d)), g = sumaCompras(compras);
        if (g > 0.005) poner(f, {fecha: d, concepto: f.nombre + " (mínimo: lo ya gastado)", importe: -g, certeza: "por_confirmar", clase: "gasto", nota, origen: "fijo", id: f.id, tarjeta: true, compras});
        else poner(f, {fecha: d, concepto: f.nombre, importe: null, certeza: "sin_importe", clase: "gasto", nota, origen: "fijo", id: f.id, tarjeta: true, compras: []});
        continue;
      }
      if (imp == null) poner(f, {fecha: d, concepto: f.nombre, importe: null, certeza: "sin_importe", clase: f.tipo, nota, origen: "fijo", id: f.id});
      else poner(f, {fecha: d, concepto: f.nombre, importe: f.tipo === "ingreso" ? imp : -imp, certeza: f.certeza, clase: f.tipo, nota, origen: "fijo", id: f.id});
    }
  }
  const T = C.tarjetas;
  if (T && T.dia_cargo && es(T)) for (const d of ocurrencias(T.dia_cargo, null, antes, fin)){
    const liq = (T.liquidaciones || []).find(l => l.cargo && l.cargo.slice(0, 7) === ym(d));
    if (liq && liq.cargado) continue;   // ya está en el extracto (el día 5 cae en sábado y se carga antes): no se cuenta dos veces
    if (liq && liq.importe != null) poner(T, {fecha: d, concepto: T.nombre, importe: -liq.importe, certeza: "exacto", clase: "gasto", nota: "Liquidación: " + (liq.fuente || ""), origen: "tarjeta", liquidada: true});
    else {
      // v9: sin liquidación, lo ya gastado en el periodo (+ cuotas de aplazado con documento) es el mínimo del cargo: «Por confirmar»
      const corte = T.dia_corte || 27, fm = (y, m) => new Date(y, m + 1, 0).getDate();
      const a = new Date(d.getFullYear(), d.getMonth() - 1, 1), b = new Date(d.getFullYear(), d.getMonth() - 2, 1);
      const ini = sumar(new Date(b.getFullYear(), b.getMonth(), Math.min(corte, fm(b.getFullYear(), b.getMonth()))), 1), finP = new Date(a.getFullYear(), a.getMonth(), Math.min(corte, fm(a.getFullYear(), a.getMonth())));
      const compras = (C._tarjetas_movs || []).filter(x => !x.cargo && leer(x.fecha) >= ini && leer(x.fecha) <= finP);   // las que llevan «cargo» son de la tarjeta de otro banco
      let g = sumaCompras(compras);
      g += (T.aplazados || []).filter(x => x.cuota && (x.primer_cargo || "0000-00") <= ym(d) && ym(d) <= (x.ultimo_cargo || "9999-99")).reduce((s, x) => s + x.cuota, 0);
      g = r2(g);
      if (g > 0.005) poner(T, {fecha: d, concepto: T.nombre + " (mínimo: lo ya gastado)", importe: -g, certeza: "por_confirmar", clase: "gasto", nota: `Compras apuntadas del ${corta(ini)} al ${corta(finP)}. El cargo real puede ser mayor`, origen: "tarjeta", tarjeta: true, compras});
      else poner(T, {fecha: d, concepto: T.nombre, importe: null, certeza: "sin_importe", clase: "gasto", nota: T.nota, origen: "tarjeta", tarjeta: true, compras: []});
    }
  }
  // v9: plazos de devolución de las deudas con plan (cuñado, madre…). Vencido y sin pagar: se reserva desde el primer día
  for (const deu of C.deudas){
    const pl = deu.plan || [];
    pl.forEach((x, i) => {
      if (x.pagado || !es(x)) return;
      let dd = leer(x.fecha); if (dd <= desde) dd = sumar(desde, 1);
      if (dd > fin) return;
      ev.push({fecha: dd, concepto: `${deu.nombre}: plazo ${i + 1} de ${pl.length}`, importe: -x.importe, certeza: "exacto", clase: "gasto", nota: deu.nota || "", origen: "devolucion", id: deu.id});
    });
  }
  for (const p of C.pendientes){
    if (!p.fecha || !es(p)) continue;
    let d = p.clase === "cobro" ? laborable(leer(p.fecha)) : leer(p.fecha), nota = p.nota || "";
    const cobro = p.clase === "cobro", tocaba = d <= desde ? d : null;   // v19: un cobro que ya tocaba y no ha llegado no se suma
    if (tocaba){ d = sumar(desde, 1); nota = `Tocaba el ${corta(tocaba)} y no está en el extracto: ${cobro ? "no se cuenta hasta que llegue" : "se reserva"}. ${nota}`.trim(); }
    if (d > fin) continue;
    const imp = p.importe == null || (cobro && tocaba) ? null : (cobro ? p.importe : -p.importe);
    ev.push({fecha: d, concepto: p.nombre, importe: imp, certeza: imp == null ? "sin_importe" : (p.certeza || "exacto"), clase: p.clase === "cobro" ? "ingreso" : "gasto", nota, origen: "pendiente", id: p.id, ...(tocaba ? {atrasado: true, tocaba} : {})});
  }
  for (const v of C.vencimientos){
    if (!v.fecha || !es(v) || yaPagado(v, c)) continue;
    const d = leer(v.fecha);
    // Recordatorio para revisarlo antes del vencimiento (aviso_dias)
    if (v.aviso_dias){ const r = laborable(sumar(d, -v.aviso_dias)); if (r > desde && r <= fin) ev.push({fecha: r, concepto: "Revisar: " + v.nombre.replace(/^Renovación del /, "").replace(/^seguro/, "Seguro"), importe: null, certeza: "aviso", clase: "aviso", nota: `Vence el ${corta(d)}${v.entidad ? " · " + v.entidad : ""}. ${v.tipo === "seguro" ? "Compara precios antes de que renueve solo" : v.nota || ""}`, origen: "revision"}); }
    // v19: un pago con fecha que ya tocaba se reserva hasta que PATRIMONIO lo quite de los datos
    if (d <= desde && v.es_cargo && v.importe != null){ if (sumar(desde, 1) <= fin) ev.push({fecha: sumar(desde, 1), concepto: v.nombre, importe: -v.importe, certeza: v.certeza || "exacto", clase: "gasto", nota: `Tocaba el ${corta(d)} y sigue pendiente en tus datos: se reserva. ${v.nota || ""}`.trim(), origen: "vencimiento", atrasado: true, tocaba: d}); continue; }
    if (d <= desde || d > fin) continue;
    if (v.es_cargo) ev.push({fecha: d, concepto: v.nombre, importe: v.importe == null ? null : -v.importe, certeza: v.importe == null ? "sin_importe" : (v.certeza || "exacto"), clase: "gasto", nota: v.nota, origen: "vencimiento"});
    else ev.push({fecha: d, concepto: v.nombre, importe: null, certeza: "aviso", clase: "aviso", nota: v.nota, origen: "vencimiento"});
  }
  for (const t of C.traspasos || []){
    if (t.activo === false || (t.de !== c.id && t.a !== c.id)) continue;
    const sale = t.de === c.id, otra = cuentaDe(sale ? t.a : t.de);
    for (const d of t.fecha ? [laborable(leer(t.fecha))] : ocurrencias(t.dia, t.meses, desde, fin, true)){
      if (!(d > desde && d <= fin) || yaEnExtracto({patron: t.patron, tipo: sale ? "gasto" : "ingreso"}, d, c)) continue;
      ev.push({fecha: d, concepto: (sale ? "Traspaso a " : "Traspaso desde ") + otra.nombre, importe: sale ? -t.importe : t.importe, certeza: t.certeza || "exacto", clase: "traspaso", sale, tr: t.id, de: t.de, a: t.a, nota: t.nota || t.nombre || "", origen: "traspaso"});
    }
  }
  for (const e of ev) e.cuenta = c.id;
  return ev;
}
// En el conjunto, las dos patas de un traspaso se anulan: queda una fila informativa que no cambia el total.
// Si solo una pata cae dentro de lo que falta por ver de su cuenta (la otra ya está en su extracto), esa sí cuenta.
function fusionarTraspasos(ev){
  const r = [], pares = {};
  for (const e of ev){ if (e.clase !== "traspaso") r.push(e); else (pares[e.tr + "|" + iso(e.fecha)] ||= []).push(e); }
  for (const l of Object.values(pares)){
    if (l.length < 2){ r.push(...l); continue; }
    const s = l.find(e => e.sale) || l[0];
    r.push({...s, concepto: "Traspaso " + cuentaDe(s.de).nombre + " → " + cuentaDe(s.a).nombre, importe: 0, mueve: Math.abs(s.importe), neutro: true, cuenta: null});
  }
  return r;
}
// Orden prudente dentro del día: gastos conocidos, sin importe, avisos y, al final, lo que entra
const ordenEv = e => e.clase === "ingreso" || (e.clase === "traspaso" && !e.sale && !e.neutro) ? 3 : e.certeza === "aviso" ? 2 : e.importe == null ? 1 : 0;
const _prev = {};
// sel: "todas" (el conjunto), un banco con varias cuentas ("g:…") o el id de una cuenta. extra: movimientos hipotéticos (validador de compras); nunca vienen de datos/.
function prevision(dias, extra, sel = "todas"){
  const clave = dias + "|" + sel;
  if (!extra && _prev[clave]) return _prev[clave];
  const cs = selCuentas(sel), todas = cs.length > 1, fin = sumar(BASE, dias);
  let ev = cs.flatMap(c => eventosDe(c, fin));
  if (todas) ev = fusionarTraspasos(ev);
  for (const x of extra || []) if (x.fecha > BASE && x.fecha <= fin) ev.push({...x, certeza: "hipotesis", origen: "hipotesis"});
  ev.sort((a, b) => a.fecha - b.fecha || ordenEv(a) - ordenEv(b) || (a.importe || 0) - (b.importe || 0));
  const conS = cs.filter(c => c.saldo != null), s0 = conS.length ? r2(conS.reduce((a, c) => a + c.saldo, 0)) : null;
  const ini = todas ? BASE : (cs[0].base || BASE);
  let s = s0, min = s0 == null ? null : {saldo: s0, fecha: ini}, sinAntes = 0;
  for (const e of ev){
    if (e.importe != null){ if (s != null) s = r2(s + e.importe); }
    else if (e.certeza === "sin_importe") sinAntes++;
    e.saldo = s; e.previos = sinAntes;
  }
  // v10 (congreso 01/12/2026): el día más justo y los negativos se miran con el saldo AL CIERRE del día
  // (dentro de un día no se sabe qué pasa antes: un pago y un cobro del mismo día se compensan)
  for (let k = ev.length - 1, c = null, f = null; k >= 0; k--){
    if (f === null || iso(ev[k].fecha) !== f){ f = iso(ev[k].fecha); c = ev[k].saldo; }
    ev[k].cierre = c;
  }
  for (let k = 0; k < ev.length; k++){
    const e = ev[k], ult = k === ev.length - 1 || iso(ev[k + 1].fecha) !== iso(e.fecha);
    if (min && ult && e.cierre != null && e.cierre < min.saldo) min = {saldo: e.cierre, fecha: e.fecha, previos: e.previos};
  }
  // Tope de cada cargo sin importe: lo máximo que puede ser sin que el saldo baje de 0 dentro del horizonte
  if (s0 != null) for (let k = 0; k < ev.length; k++){
    const e = ev[k]; if (e.certeza !== "sin_importe") continue;
    let t = e.saldo, tf = e.fecha;
    for (let j = k + 1; j < ev.length; j++) if (ev[j].importe != null && ev[j].saldo < t){ t = ev[j].saldo; tf = ev[j].fecha; }
    e.tope = t; e.topeFecha = tf;
  }
  // Día a día, desde el dato más antiguo de las cuentas elegidas
  const d0 = new Date(Math.min(+ini, ...cs.map(c => +(c.base || BASE))));
  const porDia = []; let i = 0, sd = s0;
  for (let d = new Date(d0); d <= fin; d = sumar(d, 1)){
    const del = [];
    while (i < ev.length && ev[i].fecha <= d){ del.push(ev[i]); sd = ev[i].saldo; i++; }
    porDia.push({fecha: new Date(d), saldo: sd, ev: del});
  }
  const con = ev.filter(e => e.importe != null && e.clase !== "traspaso");
  const p = {
    dias, sel, todas, ini, fin, ev, porDia, min, final: s, s0,
    sinSaldo: cs.filter(c => c.saldo == null),
    sin: ev.filter(e => e.certeza === "sin_importe"),
    porConfirmar: ev.filter(e => e.certeza === "por_confirmar"),
    ingresos: r2(con.filter(e => e.importe > 0).reduce((a, e) => a + e.importe, 0)),
    gastos: r2(-con.filter(e => e.importe < 0).reduce((a, e) => a + e.importe, 0)),
  };
  if (!extra) _prev[clave] = p;
  return p;
}

// --- Saldo real al cerrar cada día (del extracto de una cuenta), desde su primer apunte hasta el último
function diasDe(c){
  if (c._dias) return c._dias;
  const r = []; if (!c.movs.length) return (c._dias = r);
  const ini = c.movs.reduce((a, m) => m.f < a ? m.f : a, c.movs[0].f);
  let j = 0, s = r2(c.movs[0].saldo - c.movs[0].importe);
  for (let d = new Date(ini); d <= c.base; d = sumar(d, 1)){
    const k = iso(d), mov = [];
    while (j < c.movs.length && c.movs[j].fecha <= k){ if (c.movs[j].fecha === k) mov.push(c.movs[j]); s = c.movs[j].saldo; j++; }
    r.push({fecha: new Date(d), k, saldo: s, mov});
  }
  return (c._dias = r);
}
// Historia del saldo real de las cuentas elegidas. Con varias: una línea por cuenta y el total.
// Total: antes del primer apunte de una cuenta cuenta su saldo de apertura; después del dato más antiguo ya no se suma.
function historia(sel){
  const cs = selCuentas(sel).filter(c => c.movs.length);
  if (!cs.length) return null;
  const porC = cs.map(c => { const d = diasDe(c); return {c, d, mapa: Object.fromEntries(d.map(q => [q.k, q])), apertura: r2(c.movs[0].saldo - c.movs[0].importe)}; });
  const ini = new Date(Math.min(...porC.map(x => +x.d[0].fecha))), fin = new Date(Math.max(...cs.map(c => +c.base))), comun = new Date(Math.min(...cs.map(c => +c.base)));
  const dias = [], mov = [], total = [], series = porC.map(x => ({c: x.c, v: []}));
  for (let d = new Date(ini); d <= fin; d = sumar(d, 1)){
    const k = iso(d), ms = []; let t = 0;
    porC.forEach((x, i) => {
      const q = x.mapa[k];
      series[i].v.push(q ? q.saldo : null);
      if (q){ t += q.saldo; ms.push(...q.mov); } else if (d < x.d[0].fecha) t += x.apertura;
    });
    dias.push(new Date(d)); mov.push(ms); total.push(d <= comun ? r2(t) : null);
  }
  return {dias, mov, total: cs.length > 1 ? total : null, series, comun, distintas: porC.some(x => +x.d[0].fecha !== +ini)};
}

// --- Indicadores
function fijosMensuales(sel = "todas"){
  let ing = 0, gas = 0, deuda = 0, n = 0;
  for (const f of C.fijos){
    if (f.activo === false || f.importe == null || f.meses || !enSel(f, sel)) continue;
    if (f.tipo === "ingreso") ing += f.importe; else { gas += f.importe; n++; }
    if (f.deuda) deuda += f.importe;
  }
  return {ing: r2(ing), gas: r2(gas), deuda: r2(deuda), n};
}
const COLCHON_BASE = () => r2(C.reglas.gastos_fijos_mensuales_colchon * (C.reglas.colchon_meses_estable || 3));
// Sin nómina fija activa (cambio de empleo): los ratios sobre ingresos no se calculan, en vez de dar una cifra absurda
const hayNomina = () => C.fijos.some(f => f.activo !== false && f.tipo === "ingreso" && f.importe != null && /n[oó]mina/i.test(f.id + " " + f.nombre));
const SIN_NOMINA = "Se calcula con tu primera nómina con IRPF";

// --- Lo que falta para que todo sea exacto (discreto: botón de la cabecera).
// Las tarjetas y lo marcado con no_preguntar no se preguntan: se esperan al extracto.
function datosQueFaltan(){
  const items = [];
  for (const c of CUENTAS.filter(c => c.saldo == null)) items.push({t: "Saldo de " + c.nombre, q: "Falta: saldo y fecha del dato (o su extracto)", i: "Mientras falte, " + c.nombre + " no entra en el total ni en la previsión", c});
  for (const x of C.pendientes.filter(x => x.importe == null && !x.no_preguntar))
    items.push({t: x.nombre, q: "Falta: importe" + (x.fecha ? "" : " y fecha"), i: x.nota || "", c: MULTI ? cuentaDe(idCuenta(x)) : null});
  for (const v of C.vencimientos){
    const falta = [];
    if (!v.fecha) falta.push(v.mes ? "día exacto" : "fecha");
    if (v.es_cargo && v.importe == null) falta.push("importe");
    if (falta.length) items.push({t: v.nombre, q: "Falta: " + falta.join(" e "), i: v.nota || ""});
  }
  for (const b of C.bienes.filter(b => b.valor == null)) items.push({t: b.nombre, q: "Falta: valor actual", i: b.nota || ""});
  for (const q of C.preguntas || []) items.push({t: q.texto, q: "", i: q.por_que || ""});
  return items;
}

// --- Posición líquida: las cuentas + todo lo que es medianamente líquido (efectivo, capital social, fondos, acciones). El piso no.
function posicionLiquida(){
  const partes = CUENTAS.map(c => ({id: c.id, n: c.nombre, v: c.saldo, d: origenTxt(c), ic: "banco", c}));
  for (const b of C.bienes) if (b.liquido) partes.push({id: b.id, n: b.nombre, v: b.valor, d: b.nota || "", ic: b.id === "efectivo" ? "liquidez" : "escudo"});
  const inv = C.inversiones || [], K = D.cartera, vk = K && K.totales ? K.totales.valor_total_eur || 0 : 0;
  if (vk) partes.push({id: "cartera", n: "Fondos y acciones", v: vk, d: "Valoración del " + corta(leer(K.fecha_valoracion)) + " (cartera de inversiones)", ic: "inversiones"});
  else if (inv.length) for (const i of inv) partes.push({id: i.id, n: i.nombre, v: i.valor, d: i.nota || "", ic: "inversiones"});
  else partes.push({id: "inv", n: "Fondos y acciones", v: 0, d: "Aún no tienes", ic: "inversiones"});
  const enCuentas = r2(CON_SALDO.reduce((a, c) => a + c.saldo, 0));
  const total = r2(partes.filter(x => x.v != null).reduce((a, x) => a + x.v, 0));
  const comprometido = r2(C.pendientes.filter(x => x.importe != null && x.clase !== "cobro").reduce((a, x) => a + x.importe, 0));
  return {partes, enCuentas, total, comprometido, libre: r2(total - comprometido)};
}
function patrimonio(){
  const liq = posicionLiquida(), inm = C.bienes.filter(b => !b.liquido && b.valor != null);
  const deudas = C.deudas.map(d => ({...d, viva: pendienteDe(d)}));
  const activos = r2(liq.total + inm.reduce((a, b) => a + b.valor, 0));
  const pasivos = r2(deudas.reduce((a, d) => a + d.viva, 0) + liq.comprometido);
  return {liq, inm, deudas, activos, pasivos, neto: r2(activos - pasivos)};
}

// --- Segundo camino: generar_datos.py calcula por su cuenta la previsión y los meses (comprobaciones.modelo).
// La app los recalcula aquí y, si alguna cifra no coincide, lo dice en «Contraste de datos».
let _contraste = null;
function contrasteModelo(){
  if (_contraste) return _contraste;
  const M = D.comprobaciones && D.comprobaciones.modelo, av = []; let hechas = 0;
  if (!M) return (_contraste = {hechas, av});
  const igual = (a, b) => (a == null && b == null) || (a != null && b != null && Math.abs(a - b) < 0.011), e = v => v == null ? "sin dato" : eur(v);
  const comparar = (nombre, m, p) => {
    hechas++;
    const pm = p.min ? p.min.saldo : null, pf = p.min ? iso(p.min.fecha) : null;
    if (!igual(m.saldo, p.s0)) av.push(`${nombre}: el saldo de partida no coincide (la app ve ${e(p.s0)} y el generador ${e(m.saldo)})`);
    else if (!igual(m.min, pm) || !igual(m.final, p.final) || (m.min != null && m.min_fecha !== pf))
      av.push(`${nombre}: la previsión de la app (mínimo ${e(pm)}, final ${e(p.final)}) no coincide con la del generador (mínimo ${e(m.min)}, final ${e(m.final)})`);
    if (m.sin != null && m.sin !== p.sin.length) av.push(`${nombre}: la app ve ${p.sin.length} cargos sin importe y el generador ${m.sin}`);
  };
  if (M.base && M.base !== iso(BASE)) av.push(`La fecha de los datos no coincide: la app usa el ${corta(BASE)} y el generador el ${corta(leer(M.base))}`);
  else {
    for (const c of CUENTAS) if (M.cuentas && M.cuentas[c.id]) comparar(c.nombre, M.cuentas[c.id], prevision(M.dias, null, c.id));
    for (const g of GRUPOS) if (M.grupos && M.grupos[g.nombre]) comparar(g.nombre + " (sus cuentas juntas)", M.grupos[g.nombre], prevision(M.dias, null, g.id));
    // v18: el plan de traspasos, calculado dos veces por caminos distintos
    const pa = planTraspasos(M.dias), txt = p => p ? p.traspasos.map(t => [t.de, t.a, t.importe.toFixed(2), typeof t.fecha === "string" ? t.fecha : iso(t.fecha), typeof t.limite === "string" ? t.limite : iso(t.limite), t.tope == null ? "" : t.tope.toFixed(2), t.con_saldo, t.inmediata].join(" ")).join(" | ") + ` · ${p.min.toFixed(2)} ${p.cubierto}` : "sin plan";
    hechas++; if (M.plan !== undefined && txt(M.plan) !== txt(pa)) av.push(`Plan de traspasos: la app propone «${txt(pa)}» y el generador «${txt(M.plan)}»`);
    if (M.total) comparar(MULTI ? "Conjunto de cuentas" : "Previsión", M.total, prevision(M.dias, null, "todas"));
  }
  for (const [sel, meses] of Object.entries(M.meses || {})){
    if (sel !== "todas" && !CUENTAS.some(c => c.id === sel)) continue;
    hechas++;
    const mios = Object.fromEntries(resumenMeses(sel).map(x => [x.k, x])), claves = new Set([...Object.keys(meses), ...Object.keys(mios)]);
    for (const k of claves){
      const g = meses[k] || [0, 0], a = mios[k] || {ingresos: 0, gastos: 0};
      if (!igual(g[0], a.ingresos) || !igual(g[1], a.gastos)){ av.push(`${cap(nombreMes(k))}${sel === "todas" ? "" : " en " + cuentaDe(sel).nombre}: la app suma ${eur(a.ingresos)} de ingresos y ${eur(a.gastos)} de gastos; el generador, ${eur(g[0])} y ${eur(g[1])}. Alguna categoría no se lee igual`); break; }
    }
  }
  return (_contraste = {hechas, av});
}
const avisosDatos = () => ((D.comprobaciones && D.comprobaciones.avisos) || []).concat(contrasteModelo().av);

/* =========================================================
   GRÁFICOS (SVG a mano, sin librerías)
   Reglas: el color es del banco (o tinta para el total); línea continua = real, discontinua = previsto;
   el texto nunca va en el color de la serie; una sola ventanita con todas las series del día.
   ========================================================= */
function tooltipEn(contenedor){
  let tip = contenedor.querySelector(".tooltip");
  if (!tip){ tip = document.createElement("div"); tip.className = "tooltip"; tip.setAttribute("role", "status"); contenedor.appendChild(tip); }
  return {
    mostrar(html, x, y){
      tip.innerHTML = html; const w = tip.offsetWidth || 200;
      let l = x + 14; if (l + w > contenedor.clientWidth) l = x - w - 14;
      tip.style.left = Math.max(0, l) + "px"; tip.style.top = Math.max(0, y - 30) + "px"; tip.classList.add("visible");
    },
    ocultar(){ tip.classList.remove("visible"); }
  };
}
function pasoNice(rango){ for (const p of [100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000]) if (rango / p <= 6) return p; return 100000; }

// Líneas en escalón sobre días. cfg = {dias, series: [{nombre, color, v, corte, puntos, ancho, relleno}], umbral, marcas, etiquetas, tip, aria, alto}
// La primera serie es la principal (más gruesa, con relleno y encima de las demás). corte = índice del último dato real:
// hasta ahí la línea es continua y desde ahí discontinua (0 = todo previsto; sin corte = todo real).
function lineas(hueco, cfg){
  const n = cfg.dias.length;
  if (n < 2){ hueco.innerHTML = `<p class="vacio-b">Aún no hay días suficientes para dibujarlo.</p>`; return; }
  const W = Math.max(300, hueco.clientWidth || 900), estrecho = W < 560, H = (cfg.alto || 230) + (estrecho ? 0 : 60);
  const M = {t: 24, r: estrecho ? 14 : 24, b: 30, l: estrecho ? 52 : 64};
  const vals = [0]; for (const q of cfg.series) for (const v of q.v) if (v != null) vals.push(v);
  if (cfg.umbral) vals.push(cfg.umbral.v);
  const vmin0 = Math.min(...vals), vmax0 = Math.max(...vals), paso = pasoNice(vmax0 - vmin0);
  const vmin = Math.floor(vmin0 / paso) * paso, vmax = Math.max(vmin + paso, Math.ceil(vmax0 * 1.06 / paso) * paso);
  const x = i => +(M.l + (W - M.l - M.r) * (i / (n - 1))).toFixed(1), y = v => +(M.t + (H - M.t - M.b) * (1 - (v - vmin) / (vmax - vmin))).toFixed(1);
  const pri = cfg.series[0], y0 = y(Math.max(vmin, 0)), ancho = W - M.l - M.r;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" tabindex="0" style="touch-action:pan-y" aria-label="${esc(cfg.aria || "")}">`;
  if (cfg.umbral && cfg.umbral.v > 0) s += `<rect x="${M.l}" y="${y(cfg.umbral.v)}" width="${ancho}" height="${Math.max(0, y0 - y(cfg.umbral.v))}" fill="var(--aviso-suave)" opacity=".55"/>`;
  if (vmin < 0) s += `<rect x="${M.l}" y="${y(0)}" width="${ancho}" height="${y(vmin) - y(0)}" fill="var(--critico-suave)"/>`;
  for (let v = vmin; v <= vmax + 1e-6; v += paso)
    s += `<line x1="${M.l}" x2="${W - M.r}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? "var(--tinta-2)" : "var(--raya-2)"}" stroke-width="1"/><text x="${M.l - 8}" y="${y(v) + 4}" text-anchor="end" class="num">${eur0(v)}</text>`;
  const quincena = n <= 130 && !estrecho; let marcasX = 0;
  cfg.dias.forEach((d, i) => { const dd = d.getDate();
    if (dd === 1 || (dd === 15 && quincena)){ marcasX++; s += `<text x="${x(i)}" y="${H - M.b + 18}" text-anchor="${i === 0 ? "start" : i === n - 1 ? "end" : "middle"}">${dd} ${MESES[d.getMonth()]}</text><line x1="${x(i)}" x2="${x(i)}" y1="${H - M.b}" y2="${H - M.b + 4}" stroke="var(--raya)"/>`; } });
  if (marcasX < 2 && cfg.dias[n - 1].getDate() > 3) s += `<text x="${x(n - 1)}" y="${H - M.b + 18}" text-anchor="end">${cfg.dias[n - 1].getDate()} ${MESES[cfg.dias[n - 1].getMonth()]}</text>`;
  if (cfg.umbral){ const yc = y(cfg.umbral.v);
    s += `<line x1="${M.l}" x2="${W - M.r}" y1="${yc}" y2="${yc}" stroke="var(--aviso)" stroke-width="1.5" stroke-dasharray="2 3"/><text x="${W - M.r - 4}" y="${yc - 5}" text-anchor="end" font-size="11" paint-order="stroke" stroke="var(--hoja)" stroke-width="3" stroke-linejoin="round">${esc(cfg.umbral.texto)} ${eur0(cfg.umbral.v)}</text>`; }
  const camino = (v, a, b) => { let d = "", ab = false; for (let i = a; i <= b; i++){ if (v[i] == null){ ab = false; continue; } d += ab ? ` H ${x(i)} V ${y(v[i])}` : `M ${x(i)} ${y(v[i])}`; ab = true; } return d; };
  const trazo = (q, esPri) => {
    const c = q.corte == null ? n - 1 : q.corte, w = q.ancho || (esPri ? 2 : 1.5), fijo = q.puntos ? ` stroke-dasharray="${q.puntos}" stroke-linecap="round"` : "";
    return (c > 0 ? `<path d="${camino(q.v, 0, c)}" fill="none" stroke="${q.color}" stroke-width="${w}" stroke-linejoin="round"${fijo}/>` : "")
      + (c < n - 1 ? `<path d="${camino(q.v, c, n - 1)}" fill="none" stroke="${q.color}" stroke-width="${w}" stroke-linejoin="round"${fijo || ` stroke-dasharray="${esPri ? "6 4" : "4 3"}"`}/>` : "");
  };
  // Relleno bajo la serie principal (tramo sin huecos)
  const con = pri.v.map((v, i) => v == null ? -1 : i).filter(i => i >= 0);
  if (pri.relleno && con.length > 1) s += `<path d="${camino(pri.v, con[0], con[con.length - 1])} V ${y0} H ${x(con[0])} Z" fill="${pri.relleno}"/>`;
  for (const q of cfg.series.slice(1)) s += trazo(q, false);
  s += trazo(pri, true);
  for (const m of cfg.marcas || []){ const px = x(m.i), py = y(m.v);
    const mini = estrecho && n > 100;   // v19: a 180 días en el móvil, marcas pequeñas para no tapar la línea
    s += m.tipo === "sin" ? `<circle cx="${px}" cy="${py}" r="${mini ? 3.5 : 8}" fill="var(--hoja)" stroke="var(--critico)" stroke-width="${mini ? 1.5 : 2}"/>${mini ? "" : `<text x="${px}" y="${py + 4}" text-anchor="middle" style="fill:var(--critico);font-weight:800" font-size="11">?</text>`}`
      : `<rect x="${px - 6}" y="${py - 6}" width="12" height="12" rx="3" fill="var(--morado)" stroke="var(--hoja)" stroke-width="2"/>`; }
  // Etiquetas directas: solo las que caben sin pisarse
  const cajas = [];
  for (const e of cfg.etiquetas || []){
    const px = x(e.i), py = y(e.v), izq = px > W * (estrecho ? .5 : .66), texto = estrecho && e.corto ? e.corto : e.texto, largo = (texto || "").length * 7.3;
    s += `<circle cx="${px}" cy="${py}" r="${e.critico ? 6 : 4.5}" fill="${e.critico ? "var(--critico)" : pri.color}" stroke="var(--hoja)" stroke-width="2"/>`;
    if (!texto) continue;
    for (const arriba of (e.arriba || py > H - M.b - 36 ? [true, false] : [false, true])){
      const ty = arriba ? py - 10 : py + 19, caja = {x1: izq ? px - 9 - largo : px + 9, x2: izq ? px - 9 : px + 9 + largo, y1: ty - 12, y2: ty + 4};
      if (caja.y1 < 0 || caja.y2 > H - M.b + 2 || cajas.some(b => caja.x1 < b.x2 && caja.x2 > b.x1 && caja.y1 < b.y2 && caja.y2 > b.y1)) continue;
      cajas.push(caja);
      s += `<text x="${px + (izq ? -9 : 9)}" y="${ty}" text-anchor="${izq ? "end" : "start"}" paint-order="stroke" stroke="var(--hoja)" stroke-width="4" stroke-linejoin="round" style="fill:var(--tinta);font-weight:700" class="num">${esc(texto)}</text>`;
      break;
    }
  }
  s += `<line class="cur" x1="0" x2="0" y1="${M.t}" y2="${H - M.b}" stroke="var(--tinta-2)" visibility="hidden"/><rect class="zona" x="${M.l}" y="${M.t}" width="${ancho}" height="${H - M.t - M.b}" fill="transparent"/></svg>`;
  hueco.innerHTML = s;
  const svg = hueco.querySelector("svg"), cur = svg.querySelector(".cur"), zona = svg.querySelector(".zona"), fig = hueco.closest("figure") || hueco.parentElement, tt = tooltipEn(fig);
  let act = cfg.inicio != null ? cfg.inicio : n - 1, reloj = null;
  const ver = i => {
    clearTimeout(reloj);
    act = Math.max(0, Math.min(n - 1, i)); const cx = x(act);
    const fr = fig.getBoundingClientRect(), sr = svg.getBoundingClientRect(), k = sr.width / W;
    cur.setAttribute("x1", cx); cur.setAttribute("x2", cx); cur.setAttribute("visibility", "visible");
    const q = cfg.series.find(q => q.v[act] != null);
    tt.mostrar(cfg.tip(act), sr.left - fr.left + cx * k, sr.top - fr.top + y(q ? q.v[act] : 0) * k);
  };
  const oc = () => { tt.ocultar(); cur.setAttribute("visibility", "hidden"); };
  const idx = ev => { const r = svg.getBoundingClientRect(); return Math.round(((ev.clientX - r.left) * W / r.width - M.l) / ancho * (n - 1)); };
  zona.addEventListener("pointermove", ev => ver(idx(ev)));
  zona.addEventListener("pointerdown", ev => ver(idx(ev)));
  zona.addEventListener("pointerleave", ev => { if (ev.pointerType === "mouse") oc(); else { clearTimeout(reloj); reloj = setTimeout(oc, 3000); } });
  svg.addEventListener("focus", () => ver(act)); svg.addEventListener("blur", oc);
  svg.addEventListener("keydown", e => { if (e.key === "ArrowRight"){ e.preventDefault(); ver(act + 1); } if (e.key === "ArrowLeft"){ e.preventDefault(); ver(act - 1); } if (e.key === "Escape") oc(); });
}

// Saldo previsto de p (una previsión). opc.color y opc.relleno: los del banco elegido (sin ellos, tinta: es el conjunto);
// opc.otras = [{c, p}]: la previsión de cada cuenta, en su color, debajo del total; opc.comparar: la previsión sin la compra;
// opc.colchon: marca el colchón base (solo tiene sentido con todo el dinero junto).
function graficoSaldo(hueco, p, opc){
  opc = opc || {};
  if (p.s0 == null){ hueco.innerHTML = `<p class="vacio-b"><b>Falta el saldo</b>Sin saldo de partida no se puede dibujar la previsión.</p>`; return; }
  const dias = p.porDia.map(q => q.fecha), n = dias.length, pos = Object.fromEntries(dias.map((d, i) => [iso(d), i]));
  const alinear = pd => { const w = new Array(n).fill(null); for (const q of pd){ const i = pos[iso(q.fecha)]; if (i != null) w[i] = q.saldo; } return w; };
  const series = [{nombre: opc.otras ? "Total previsto" : "Saldo previsto", color: opc.color || "var(--tinta)", v: p.porDia.map(q => q.saldo), corte: 0, relleno: opc.relleno || "var(--raya-2)"}];
  for (const o of opc.otras || []) series.push({nombre: o.c.nombre, color: o.c.col, v: alinear(o.p.porDia), corte: 0});
  if (opc.comparar) series.push({nombre: "Sin la compra", color: "var(--tinta-3)", v: alinear(opc.comparar.porDia), corte: 0, puntos: "1 4", ancho: 2});
  const marcas = [];
  p.porDia.forEach((q, i) => { if (q.ev.some(e => e.certeza === "sin_importe" && e.clase !== "ingreso")) marcas.push({i, v: q.saldo, tipo: "sin"}); if (q.ev.some(e => e.certeza === "hipotesis")) marcas.push({i, v: q.saldo, tipo: "hip"}); });
  const etiquetas = [], iMin = pos[iso(p.min.fecha)];
  if (iMin != null && p.min.saldo < p.s0) etiquetas.push({i: iMin, v: p.min.saldo, critico: p.min.saldo < 0, texto: `Día más justo ${corta(p.min.fecha)}: ${eur(p.min.saldo)}`, corto: `${corta(p.min.fecha)}: ${eur0(p.min.saldo)}`});
  etiquetas.push({i: n - 1, v: p.final, texto: etiquetas.length && p.final === p.min.saldo ? "" : eur(p.final), corto: etiquetas.length && p.final === p.min.saldo ? "" : eur0(p.final)});   // v19: si acaba en el mínimo, una sola etiqueta
  lineas(hueco, {dias, series, marcas, etiquetas, inicio: iMin != null ? iMin : n - 1,
    umbral: opc.colchon ? {v: COLCHON_BASE(), texto: "Colchón base"} : null,
    aria: `Saldo previsto hasta el ${corta(p.fin)}. Día más justo: ${eur(p.min.saldo)} el ${corta(p.min.fecha)}.`,
    tip: i => { const q = p.porDia[i];
      let h = `<b>${esc(cap(larga(q.fecha)))}</b><div class="fila"><span>${i === 0 ? "Saldo real" : series[0].nombre}</span><b class="num">${eur(q.saldo)}</b></div>`;
      for (const o of series.slice(1)) if (o.v[i] != null) h += `<div class="fila"><span><i class="clave" style="background:${o.color}"></i>${esc(o.nombre)}</span><span class="num">${eur(o.v[i])}</span></div>`;
      for (const e of q.ev) h += `<div class="fila"><span>${esc(e.concepto)}</span><span class="num">${e.neutro ? "↔ " + eur0(e.mueve) : e.importe == null ? (e.certeza === "aviso" ? "aviso" : "¿?") : eur(e.importe, true)}</span></div>`;
      return h; }});
}
const leyendaSaldo = o => `<div class="leyenda"><span><i class="discontinua" style="border-top-color:${o.color || "var(--tinta)"}"></i>${o.otras ? "Total previsto" : "Saldo previsto"}</span>`
  + (o.otras || []).map(x => `<span><i class="discontinua" style="border-top-color:${x.c.col}"></i>${esc(x.c.nombre)}</span>`).join("")
  + (o.comparar ? `<span><i class="discontinua" style="border-top-style:dotted;border-top-color:var(--tinta-3)"></i>Sin la compra</span><span><i style="background:var(--morado)"></i>La compra (Hipótesis)</span>` : "")
  + `<span><b class="mal">?</b> cargo sin importe</span></div>`;

// Saldo real día a día (Pasado). h = historia(sel); k = mes "AAAA-MM" o null para todo
function graficoHistoria(hueco, h, k){
  const idx = []; if (h) h.dias.forEach((d, i) => { if (!k || ym(d) === k) idx.push(i); });
  if (idx.length < 2){ hueco.innerHTML = `<p class="vacio-b">${h ? "Aún no hay días suficientes para dibujarlo." : "Sin extracto todavía."}</p>`; return; }
  const a = idx[0], b = idx[idx.length - 1], tramo = v => v.slice(a, b + 1), dias = tramo(h.dias), mov = tramo(h.mov);
  const total = h.total ? tramo(h.total) : null, varias = total && total.some(v => v != null);
  const series = h.series.map(q => ({nombre: q.c.nombre, color: q.c.col, v: tramo(q.v), relleno: varias ? null : q.c.suave})).filter(q => q.v.some(v => v != null));
  if (varias) series.unshift({nombre: "Total", color: "var(--tinta)", v: total, relleno: "var(--raya-2)"});
  if (!series.length){ hueco.innerHTML = `<p class="vacio-b">Sin movimientos en este periodo.</p>`; return; }
  const pv = series[0].v, con = pv.map((v, i) => v == null ? -1 : i).filter(i => i >= 0), etiquetas = [];
  if (con.length){ let mx = con[0], mn = con[0]; for (const i of con){ if (pv[i] > pv[mx]) mx = i; if (pv[i] <= pv[mn]) mn = i; }
    etiquetas.push({i: mx, v: pv[mx], arriba: true, texto: `Máx. ${eur0(pv[mx])} · ${corta(dias[mx])}`, corto: `Máx. ${eur0(pv[mx])}`});
    if (mn !== mx) etiquetas.push({i: mn, v: pv[mn], texto: `Mín. ${eur0(pv[mn])} · ${corta(dias[mn])}`, corto: `Mín. ${eur0(pv[mn])}`}); }
  lineas(hueco, {dias, series, etiquetas, alto: 210,
    aria: `Saldo real del ${corta(dias[0])} al ${corta(dias[dias.length - 1])}`,
    tip: i => { let t = `<b>${esc(cap(larga(dias[i])))}</b>`;
      for (const q of series) if (q.v[i] != null) t += `<div class="fila"><span>${series.length > 1 ? `<i class="clave" style="background:${q.color}"></i>` : ""}${series.length > 1 ? esc(q.nombre) : "Saldo"}</span><b class="num">${eur(q.v[i])}</b></div>`;
      if (mov[i].length) t += `<div class="fila"><span>${plural(mov[i].length, "movimiento", "movimientos")}</span><span class="num">${eur(r2(mov[i].reduce((s, m) => s + m.importe, 0)), true)}</span></div>`;
      return t; }});
}
const leyendaHistoria = h => h && h.total ? `<div class="leyenda"><span><i class="linea" style="background:var(--tinta)"></i>Total</span>${h.series.map(q => `<span><i class="linea" style="background:${q.c.col}"></i>${esc(q.c.nombre)}</span>`).join("")}</div>` : "";

/* =========================================================
   PIEZAS
   ========================================================= */
const ESTADO = {cuenta: "todas", verTodos: false, abiertas: {}, horizonte: 60, futuro: "lista", mesCal: ym(HOY > BASE ? HOY : BASE), diaSel: null, mesPasado: null, filtro: {cat: "", q: "", tipo: ""},
  compra: {que: "", importe: "", fecha: iso(sumar(HOY > BASE ? HOY : BASE, 1)), forma: "cuenta", tipo: "consumo", cuota: "", plazo: "", entrada: "", reventa: "", ingreso: ""}, evaluada: false};
try { const g = JSON.parse(localStorage.getItem("estado-finanzas") || "{}"); if ([30, 60, 90, 180].includes(g.horizonte)) ESTADO.horizonte = g.horizonte; if (["lista", "calendario"].includes(g.futuro)) ESTADO.futuro = g.futuro; } catch(e) {}
const guardar = () => { try { localStorage.setItem("estado-finanzas", JSON.stringify({horizonte: ESTADO.horizonte, futuro: ESTADO.futuro})); } catch(e) {} };

const selectorHorizonte = () => `<span class="segmentos" role="group" aria-label="Horizonte">${[30, 60, 90, 180].map(d => `<button type="button" data-horizonte="${d}" aria-pressed="${ESTADO.horizonte === d}">${d} d</button>`).join("")}</span>`;
const seg = (k, obj, sel) => `<span class="segmentos" role="group">${Object.entries(obj).map(([v, n]) => `<button type="button" data-${k}="${v}" aria-pressed="${sel === v}">${Array.isArray(n) ? n[0] : n}</button>`).join("")}</span>`;
function anillo(frac, color, texto){
  const r = 22, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac));
  return `<svg class="anillo" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="${r}" fill="none" stroke="var(--raya-2)" stroke-width="7"/><circle cx="28" cy="28" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 28 28)"/><text x="28" y="32" text-anchor="middle" font-size="12" font-weight="800" style="fill:var(--tinta)">${texto ?? Math.round(f * 100) + "%"}</text></svg>`;
}
const vacio = (t, x) => `<div class="bloque"><p class="vacio-b"><b>${t}</b>${x}</p></div>`;

// Fila de un movimiento previsto. conBanco: enseña de qué cuenta es (punto de color + nombre)
function filaMov(e, conSaldo, conBanco){
  const cobro = e.certeza === "sin_importe" && e.clase === "ingreso";   // v18: un cobro sin importe no es un problema: no va en rojo
  const tipo = e.clase === "traspaso" ? "tra" : cobro ? "ing" : e.certeza === "sin_importe" ? "sin" : e.certeza === "aviso" ? "ven" : e.certeza === "hipotesis" ? "hip" : e.importe > 0 ? "ing" : "gas";
  const ic = {sin: "?", ven: "!", hip: "◆", ing: "↑", gas: "↓", tra: "↔"}[tipo];
  const sub = (e.fecha < HOY || e.atrasado) && tipo !== "ven" && tipo !== "hip" ? "Falta en el extracto" : tipo === "tra" ? (e.neutro ? "Entre tus cuentas · no cambia el total" : "Entre tus cuentas")
    : cobro ? "Importe por saber"
    : e.certeza === "sin_importe" ? (e.tarjeta ? "Sin compras todavía" : "Sin importe · no se resta")
    : e.certeza === "aviso" ? (e.origen === "revision" ? "Recordatorio" : "Aviso") : ETQ[e.certeza];
  const c = conBanco && e.cuenta ? cuentaDe(e.cuenta) : null;
  return `<li class="mov ${tipo}"><span class="fd"><b>${e.fecha.getDate()}</b>${MESES[e.fecha.getMonth()]}</span><span class="mi" aria-hidden="true">${ic}</span>
    <span class="mc"><span class="mn">${esc(cap(e.concepto.replace(/ \([^()]*\)/g, "").replace(/: plazo (\d+) de (\d+)$/, " · $1/$2")))}</span><span class="ms">${c ? punto(c) + esc(c.nombre) + " · " : ""}${esc(sub)}</span></span>
    <span class="mv"><b class="num ${e.importe > 0 ? "positivo" : tipo === "sin" ? "mal" : ""}">${e.neutro ? eur(e.mueve) : e.importe == null ? (e.certeza === "aviso" ? "" : "¿?") : eur(e.importe, true)}</b>${conSaldo && e.importe != null && e.saldo != null ? `<span class="num ${e.cierre < 0 ? "mal" : ""}">${eur0(e.saldo)}</span>` : ""}</span></li>`;
}
const listaAlertas = l => `<ul class="alertas">${l.map(a => `<li class="${a.nivel}"><span class="ico" aria-hidden="true">${a.nivel === "info" ? "i" : "!"}</span><span>${esc(a.texto)}</span></li>`).join("")}</ul>`;
// Notas del agente: sin rutas de archivos y, en las filas, solo la primera frase
const sinRutas = t => String(t || "").replace(/\s*\((?:acta )?[^()]*(?:documentos|_organizador|inversiones|contexto|aportaciones|piso-viriato)\/[^()]*\)/g, "").replace(/,?\s*(?:en\s+)?(?:documentos|_organizador|inversiones|contexto|aportaciones|piso-viriato)\/[^\s,;)]*/g, "").replace(/\*\*/g, "");
const breve = t => { const x = sinRutas(t).match(/^.{12,}?[.;](?=\s|$)/); return (x ? x[0] : sinRutas(t)).replace(/[.;]$/, "").slice(0, 140); };


// --- Cargos que no se pueden cubrir en una previsión: el primero, cuánto falta, para qué día y qué pasa si se devuelve
const anteriorLaborable = d => { const r = sumar(d, -1); while (r.getDay() === 0 || r.getDay() === 6) r.setDate(r.getDate() - 1); return r; };
function siDevuelve(e){
  const x = e.origen === "tarjeta" || e.tarjeta ? C.tarjetas : e.origen === "pendiente" ? C.pendientes.find(q => q.id === e.id) : C.fijos.find(f => f.id === e.id);
  return (x && x.si_no_hay_saldo) || C.reglas.si_no_hay_saldo_general || {gravedad: "media", texto: "Recibo domiciliado: si no hay saldo, se devuelve."};
}
// v18 · PLAN DE TRASPASOS: cuánto pasar desde la cuenta de ahorro (rol «ahorro»: la de la nómina) y qué día para que ninguna
// cuenta de pagos se quede en negativo. Un traspaso por cuenta y mes, a la decena de arriba. Límite: un día hábil antes del hueco
// si es el mismo banco, dos si es otro. Si antes se cobra una tarjeta sin liquidación, se adelanta con el mismo margen (y si no lo hay, inmediata).
// El hueco empieza dentro del horizonte, pero el importe mira el mes entero: así no cambia con el horizonte elegido.
// Es una propuesta: no entra en datos/ ni cambia ningún saldo previsto. generar_datos.py hace el mismo cálculo por su cuenta.
const DIAS_SEM = ["dom","lun","mar","mié","jue","vie","sáb"];
const habilAntes = (d, n) => { let x = d; for (let i = 0; i < n; i++) do x = anteriorLaborable(x); while (festivoBancario(x)); return x; };
const _plan = {};
function planTraspasos(H){
  if (_plan[H] !== undefined) return _plan[H];
  const o = CON_SALDO.find(c => c.rol === "ahorro");
  if (!o || CON_SALDO.length < 2) return (_plan[H] = null);
  const man = sumar(BASE, 1), l = [], fin = sumar(BASE, H), finMes = new Date(fin.getFullYear(), fin.getMonth() + 1, 0), HM = Math.round((finMes - BASE) / 864e5);
  for (const c of CON_SALDO){
    if (c === o) continue;
    const p = prevision(HM, null, c.id), hab = c.entidad === o.entidad ? 1 : 2, meses = {};
    for (const q of p.porDia) if (q.fecha >= p.ini) (meses[ym(q.fecha)] ||= []).push(q);
    let puesto = 0, previo = p.ini;
    for (const dias of Object.values(meses)){
      const hueco = dias.find(q => r2(q.saldo + puesto) < -0.005); if (!hueco || hueco.fecha > fin) continue;
      const peor = r2(Math.min(...dias.map(q => q.saldo)) + puesto), importe = Math.ceil(-peor / 10) * 10;
      const tj = p.ev.find(e => e.tarjeta && e.fecha > previo && e.fecha < hueco.fecha);
      const lim = habilAntes(hueco.fecha, hab);
      l.push({de: o.id, a: c.id, importe, limite: lim < man ? man : lim, hueco_fecha: hueco.fecha, hueco: r2(hueco.saldo + puesto), tarjeta: tj || null, hab, tope: tj ? r2(Math.min(...p.porDia.filter(q => q.fecha >= tj.fecha && q.fecha < hueco.fecha).map(q => q.saldo)) + puesto - (tj.importe || 0)) : null,
        cubre: p.ev.filter(e => e.importe < 0 && e.fecha >= hueco.fecha && ym(e.fecha) === ym(hueco.fecha)).sort((a, b) => a.importe - b.importe)[0]});
      puesto = r2(puesto + importe); previo = hueco.fecha;
    }
  }
  l.sort((a, b) => a.limite - b.limite || (a.a < b.a ? -1 : 1));
  const F = prevision(H, null, o.id).porDia.map(q => ({f: q.fecha, s: q.saldo}));
  for (const t of l){
    const ventana = F.filter(q => q.f > BASE && q.f <= t.limite), falla = ventana.findLastIndex(q => q.s < t.importe), listo = ventana[falla + 1];
    t.con_saldo = !!listo; t.fecha = t.limite;
    const antes = t.tarjeta && habilAntes(t.tarjeta.fecha, t.hab);
    if (listo && antes){ const d = antes > listo.f ? antes : listo.f; if (d < t.fecha) t.fecha = d; }
    t.ya = o.saldo >= t.importe && !!(habilAntes(t.hueco_fecha, t.hab) < man || (antes && antes < man)) && t.fecha <= man;   // v19
    t.fecha = laborable(t.fecha); t.inmediata = !!antes && antes < t.fecha && t.fecha <= t.tarjeta.fecha;
    for (const q of F) if (q.f >= t.fecha) q.s = r2(q.s - t.importe);
    const dia = F.find(q => iso(q.f) === iso(t.fecha)); t.queda = dia ? dia.s : null;
  }
  const fut = F.filter(q => q.f > BASE), peor = fut.reduce((a, q) => q.s < a.s ? q : a, fut[0]);
  const seg = C.pendientes.filter(p => p.cobro_seguro && p.importe == null && p.cuenta === o.id && p.fecha).sort((a, b) => a.fecha < b.fecha ? -1 : 1);
  const tope = d => seg.filter(p => leer(p.fecha) <= d).reduce((a, p) => a + p.cobro_seguro.tope, 0);
  return (_plan[H] = {traspasos: l, origen: o.id, min: peor.s, min_fecha: peor.f, cubierto: fut.every(q => q.s >= -0.005 || -q.s <= tope(q.f)), nominas: seg.filter(p => leer(p.fecha) <= peor.f), primera: seg[0]});
}
const conceptoCorto = e => e.concepto.replace(/ \(.*\)/g, "").replace(/ piso Viriato.*$/, "").replace(/ Viriato 3$/, "").replace(/: plazo.*$/, "");
const GRAV = {alta: ["rojo", "Grave"], media: ["oro", "Media"], baja: ["", "Leve"]};
// ¿Lo más bajo de la cuenta llega con el cargo de una tarjeta que aún puede subir? Entonces ese mínimo no es seguro
const trasTarjeta = p => p.min && p.min.saldo >= 0 ? p.ev.find(e => e.tarjeta && e.importe != null && e.fecha <= p.min.fecha) || null : null;
// Cómo está una cuenta contando con el plan: una frase corta y su estado
function estadoCuenta(c, H){
  if (c.saldo == null) return {cls: "malo", t: "Falta el saldo"};
  const p = prevision(H, null, c.id), P = planTraspasos(H), m = p.min;
  const t = P && (juntarTarde(P.traspasos.map((t, i) => ({t, i}))).find(x => x.t.a === c.id) || {}).t;
  if (t) return {cls: "justo", t: `Necesita ${eur0(t.importe)} ${t.fecha >= HOY && !t.ya ? "el " + corta(t.fecha) : t.hueco_fecha > HOY ? "el " + corta(t.hueco_fecha) : "ya"}`};
  if (P && P.origen === c.id && P.min < 0) return P.cubierto ? {cls: "justo", t: P.nominas.length ? `Necesita tu nómina del ${corta(leer(P.primera.fecha))}` : "Necesita tu nómina"} : {cls: "malo", t: `El ${corta(P.min_fecha)} no llega ni con tu nómina`};
  if (P && P.origen === c.id && P.traspasos.length && P.min < p.s0 && P.min < m.saldo) return {cls: "bueno", t: `Baja a ${eur(P.min)} con los traspasos`};
  const tj = trasTarjeta(p); if (tj) return {cls: "justo", t: `Quedan ${eur(m.saldo)} tras la tarjeta (${corta(tj.fecha)})`};
  if (m.saldo < 0) return {cls: "malo", t: `Faltan ${eur0(-m.saldo)} el ${corta(m.fecha)}`};
  return {cls: "bueno", t: m.saldo < p.s0 ? `Baja a ${eur(m.saldo)} el ${corta(m.fecha)}` : `No baja hasta el ${corta(p.fin)}`};
}
// Lo que se cobra y se paga cada mes en las cuentas elegidas (fijos, tarjetas y traspasos periódicos)
function listaFijos(sel, largo){
  const conBanco = varias(sel), sub = (x, t) => (conBanco ? punto(cuentaDe(idCuenta(x))) + esc(cuentaDe(idCuenta(x)).nombre) + " · " : "") + t;
  const prox = f => { const e = largo.ev.find(e => f(e)); return e ? corta(e.fecha) : "—"; };
  const anual = f => f.importe == null ? null : f.cuadro ? r2(Math.abs(largo.ev.filter(e => e.id === f.id && e.origen === "fijo" && e.fecha < sumar(BASE, 365)).reduce((a, e) => a + (e.importe || 0), 0))) : r2(f.importe * (f.meses ? f.meses.length : 12));
  let h = C.fijos.filter(f => f.activo !== false && enSel(f, sel)).map(f => {
    const ing = f.tipo === "ingreso", s = largo.ev.find(e => e.id === f.id && e.origen === "fijo"), imp = s && s.importe != null ? Math.abs(s.importe) : f.importe;
    const cambio = f.cuadro && deudaDe(f.cuadro) && deudaDe(f.cuadro).cuadro ? deudaDe(f.cuadro).cuadro.find(x => leer(x.fecha) > BASE && x.cuota !== imp) : null;
    return `<li class="mov ${ing ? "ing" : "gas"}"><span class="mi" aria-hidden="true">${ing ? "↑" : "↓"}</span><span class="mc"><span class="mn">${esc(f.nombre)}</span><span class="ms">${sub(f, (f.meses ? "Día " + f.dia + " de " + f.meses.map(x => MESES[x - 1]).join(", ") : "Día " + f.dia) + " · próximo " + prox(e => e.id === f.id && e.origen === "fijo") + (cambio ? ` · ${eur(cambio.cuota)} desde ${MESES[leer(cambio.fecha).getMonth()]}` : ""))}</span></span>
      <span class="mv"><b class="num ${ing ? "positivo" : ""}">${imp == null ? "¿?" : eur(ing ? imp : -imp, true)}</b><span class="num">${anual(f) == null ? "" : eur0(anual(f)) + "/año"}</span></span></li>`; }).join("");
  const T = C.tarjetas;
  if (T && T.dia_cargo && enSel(T, sel)) h += `<li class="mov sin"><span class="mi" aria-hidden="true">?</span><span class="mc"><span class="mn">${esc(T.nombre)}</span><span class="ms">${sub(T, "Día " + T.dia_cargo + " · próximo " + prox(e => e.origen === "tarjeta") + "")}</span></span><span class="mv"><b class="mal">¿?</b></span></li>`;
  for (const t of (C.traspasos || []).filter(t => t.activo !== false && t.dia && selCuentas(sel).some(c => c.id === t.de || c.id === t.a))){
    const sale = varias(sel) ? null : t.de === sel;
    h += `<li class="mov tra"><span class="mi" aria-hidden="true">↔</span><span class="mc"><span class="mn">${esc(t.nombre || "Traspaso")}</span><span class="ms">${punto(cuentaDe(t.de))}${esc(cuentaDe(t.de).nombre)} → ${punto(cuentaDe(t.a))}${esc(cuentaDe(t.a).nombre)} · día ${t.dia}</span></span><span class="mv"><b class="num ${sale === false ? "positivo" : ""}">${sale == null ? eur(t.importe) : eur(sale ? -t.importe : t.importe, true)}</b><span>${sale == null ? "no cambia el total" : ""}</span></span></li>`;
  }
  return h;
}

/* =========================================================
   PESTAÑAS
   Arriba se elige «Todas» o un banco (SEL). Lo que es del dinero en cuentas (saldo, movimientos, previsión, resultado
   del mes) cambia con esa elección. Lo que es de todo tu dinero (patrimonio, deudas, colchón, endeudamiento) solo sale en «Todas».
   ========================================================= */
// INICIO (v8, 29/11/2026, congreso): cada dato en un solo sitio. Inicio = ¿llego? + ahorro total + una tarjeta compacta por banco
// + lo próximo. La suma banco a banco y todos los pagos están en Futuro; deudas, tarjetas, colchón y fondos, en Patrimonio.
// Todo sale de prevision(): solo importes exactos o último real. Lo que no tiene importe se enseña como «¿?» y no se resta.
const HZ = () => [30, 60, 90, 180].includes(ESTADO.horizonte) ? ESTADO.horizonte : 60;
const etq = (t, cls) => `<span class="etq ${cls || ""}">${t}</span>`;
const ETQ_REAL = etq("Real", "real"), ETQ_PREV = etq("Previsto", "prev"), ETQ_SIN = etq("¿? Sin importe", "sin");
let EVS = [];   // movimientos previstos pintados en Inicio: data-ev es su posición y abre su ficha
const tocable = (html, e) => html.replace('<li class="mov', `<li data-ev="${EVS.push(e) - 1}" tabindex="0" role="button" aria-label="Ver detalle" class="tap mov`);

// 1) Qué hacer: los traspasos que hacen falta (v18). Si no hace falta ninguno, una frase con lo más bajo del periodo
const cobertura = P => P.min >= 0 ? "" : P.cubierto
  ? `Después, ${esc(cuentaDe(P.origen).nombre)} cuenta con ${P.nominas.length > 1 ? "tus nóminas" : "tu nómina"} (${P.nominas.map(p => corta(leer(p.fecha))).join(" y ")}).`
  : `Ni con tu nómina llega: a ${esc(cuentaDe(P.origen).nombre)} le faltarían ${eur(-P.min)} el ${corta(P.min_fecha)}.`;
// v19: nunca un día pasado. Dentro del mismo banco, hoy; a otro banco, hoy o el siguiente día hábil
const fechaHacer = t => t.hab === 1 && (t.ya || t.hueco_fecha <= HOY) ? new Date(HOY) : t.fecha >= HOY && !t.ya ? t.fecha : t.hab === 1 ? new Date(HOY) : laborable(HOY);
const tarde = t => t.fecha < HOY;
const justo = (t, d) => t.hab > 1 && d >= fechaHacer(t) && habilAntes(d, t.hab) < fechaHacer(t);   // la transferencia normal puede no llegar a tiempo
const urgente = t => (!!t.tarjeta && justo(t, t.tarjeta.fecha)) || justo(t, t.hueco_fecha) || (t.hab > 1 && t.hueco_fecha < HOY);
// Traspasos ya atrasados a la misma cuenta: se hacen de una vez, así que se enseñan juntos y sumados
function juntarTarde(l){
  const r = [], por = {};
  for (const x of l){ const k = x.t.a, y = tarde(x.t) && por[k];
    if (y) y.t = {...y.t, importe: r2(y.t.importe + x.t.importe), queda: x.t.queda, otros: [...(y.t.otros || []), x.t]};
    else { const z = {...x}; r.push(z); if (tarde(x.t)) por[k] = z; } }
  return r;
}
const minimo = t => !!t.tarjeta || !!(t.cubre && t.cubre.tarjeta);   // la tarjeta aún puede subir
function filaTraspaso(t, i, H){
  const a = cuentaDe(t.a), f = fechaHacer(t), nom = e => /^hipoteca/i.test(e.concepto) ? "la hipoteca" : e.tarjeta ? "la tarjeta" : "«" + conceptoCorto(e) + "»",
    partes = new Map(), apunta = (n, d) => partes.set(n, [...(partes.get(n) || []), corta(d)]);
  if (t.tarjeta && t.tarjeta.fecha >= HOY) apunta("las tarjetas", t.tarjeta.fecha);
  for (const x of [t, ...(t.otros || [])]) if (x.cubre) apunta(nom(x.cubre), x.cubre.tocaba || x.cubre.fecha);
  const antes = [...partes].map(([n, d]) => `${n} (${d.join(" y ")})`).join(" y "), ya = t.hueco_fecha <= HOY;
  return `<button type="button" class="hc-f" data-traspaso="${H}|${i}"><span class="hc-d"><b>${f.getDate()}</b>${MESES[f.getMonth()]}</span>
    <span class="hc-c"><b>${esc(cuentaDe(t.de).corto)} <span class="fl" aria-label="a">→</span> ${esc(a.grupo && a.grupo === cuentaDe(t.de).grupo ? a.corto : a.nombre)}</b><small>${!antes ? "Hace falta ya: está en negativo" : (ya ? "Hace falta ya, para " : "Para ") + esc(antes)}${justo(t, t.hueco_fecha) ? " · inmediata" : ""}</small></span>
    <span class="hc-v num">${eur0(t.importe)}${minimo(t) ? "<small>como mínimo</small>" : ""}</span><span class="chev" aria-hidden="true">›</span></button>`;
}
function queHacer(sel, H, max = 2){
  const cs = selCuentas(sel), p = prevision(H, null, sel), P = planTraspasos(H), una = cs.length === 1 ? cs[0] : null;
  const caja = (cls, ic, t, x, dia) => `<button type="button" class="verd ${cls}" ${dia ? `data-irdia="${dia}"` : "data-ir=\"futuro\""}><span class="verd-ic" aria-hidden="true">${ic}</span><span class="verd-t"><b>${t}</b><span>${x}</span></span><span class="verd-ir" aria-hidden="true">›</span></button>`;
  if (!p.min) return caja("neutro", "?", "Falta el saldo", "Sin saldo no se puede saber si llegas.");
  const l = P ? juntarTarde(P.traspasos.map((t, i) => ({t, i})).filter(({t}) => cs.some(c => c.id === t.de || c.id === t.a))).sort((a, b) => fechaHacer(a.t) - fechaHacer(b.t)) : [];
  // Cuentas en negativo que el plan no arregla (sin cuenta de ahorro, o la de ahorro sin nómina que la cubra)
  const rojas = cs.filter(c => c.saldo != null && !(P && (P.origen === c.id ? P.cubierto : P.traspasos.some(t => t.a === c.id)))).map(c => ({c, p: prevision(H, null, c.id)})).filter(x => x.p.min.saldo < 0);
  if (l.length){
    const nota = P.min < 0 && cs.some(c => c.id === P.origen) ? `<p class="hc-p ${P.cubierto ? "" : "mal"}">${cobertura(P)}</p>` : "";
    return `<section class="hacer"><div class="hc-t"><span>Qué hacer</span>${l.length > max ? `<button class="enlace" type="button" data-ir="futuro">y ${l.length - max} más</button>` : ""}</div>${l.slice(0, max).map(({t, i}) => filaTraspaso(t, i, H)).join("")}${nota}</section>`;
  }
  if (rojas.length){ const x = rojas[0];
    return caja("malo", "!", `Faltan ${eur(-x.p.min.saldo)} en ${esc(x.c.nombre)}`, `El ${larga(x.p.min.fecha)}. Toca para ver qué cargos lo provocan.`, iso(x.p.min.fecha)); }
  if (p.min.saldo < 0) return caja("justo", "✓", `${una ? esc(una.nombre) + " llega" : "Llegas"} con tu nómina`, `Sin contarla, ${eur(p.min.saldo)} el ${corta(p.min.fecha)}. Su importe aún no se sabe.`, iso(p.min.fecha));
  const tj = una && trasTarjeta(p);
  if (tj) return caja("justo", "!", `Quedan ${eur(p.min.saldo)} para gastar`, `Tras la tarjeta del ${corta(tj.fecha)} (${eur(-tj.importe)} hasta ahora). Si vas a gastar más, pasa dinero antes.`, iso(tj.fecha));
  return caja("bueno", "✓", una ? `${esc(una.nombre)} llega al ${corta(p.fin)}` : `Llegas al ${corta(p.fin)}`, `Lo más bajo: ${eur(p.min.saldo)} el ${corta(p.min.fecha)}, sin contar el día a día.`);
}
// Ficha de un traspaso propuesto
function hojaTraspaso(clave){
  const [H, i] = clave.split("|").map(Number), P = planTraspasos(H), x = P && juntarTarde(P.traspasos.map((t, i) => ({t, i}))).find(x => x.i === i), t = x && x.t; if (!t) return;
  const de = cuentaDe(t.de), a = cuentaDe(t.a), f = fechaHacer(t), ult = (C.tarjetas.liquidaciones || []).filter(l => l.importe != null).pop();
  // Cobros con importe que la cuenta de ahorro necesita antes de poder hacerlo
  const entran = de.saldo < t.importe && t.con_saldo ? prevision(H, null, de.id).ev.filter(e => e.importe > 0 && e.fecha <= f) : [];
  const f3 = (n, v, d) => `<li><span class="nom">${n}</span><span class="val num">${v}</span>${d ? `<span class="det">${d}</span>` : ""}</li>`;
  abrirHoja("Traspaso propuesto", `<p class="gran num">${eur(t.importe)}</p><p class="sub">${banco(de)} → ${banco(a)}</p>
    <ul class="lista">
      ${f3("Cuándo", cap(DIAS_SEM[f.getDay()]) + " " + corta(f), [entran.length ? `Cuando hayan entrado ${entran.map(e => `«${esc(conceptoCorto(e))}» (${eur(e.importe)})`).join(" y ")}.` : "", t.inmediata || urgente(t) ? "Con transferencia inmediata: la normal puede llegar tarde." : "", +t.limite > +f ? `Para la ${t.cubre && /^hipoteca/i.test(t.cubre.concepto) ? "hipoteca" : "fecha del hueco"}, como muy tarde el ${corta(t.limite)}.` : ""].filter(Boolean).join(" "))}
      ${f3(`Sin él, ${esc(a.nombre)}`, `<span class="mal">${eur(t.hueco)}</span>`, `El ${corta(t.hueco_fecha)}${t.cubre ? `, con «${esc(conceptoCorto(t.cubre))}» (${eur(t.cubre.importe)}, ${esc((ETQ[t.cubre.certeza] || "").toLowerCase())})` : ""}.`)}
      ${t.tarjeta ? f3(`Tarjetas del ${corta(t.tarjeta.fecha)}`, t.tarjeta.importe == null ? "¿?" : eur(-t.tarjeta.importe), `Es solo lo ya gastado: el cargo puede ser mayor. Sin este traspaso, ${esc(a.nombre)} aguanta hasta ${eur(Math.max(0, t.tope))}.${ult && a.principal ? ` El último cargo fue de ${eur(ult.importe)}.` : ""} Cuando salga la liquidación, suma lo que pase de ${eur(-(t.tarjeta.importe || 0))}.`) : ""}
      ${t.queda != null ? f3(`Le queda a ${esc(de.nombre)}`, `<span class="${t.queda < 0 ? "mal" : ""}">${eur(t.queda)}</span>`, t.con_saldo ? cobertura(P) : "Con lo que ya tiene importe no llega: hazlo después de cobrar la nómina.") : ""}
    </ul><p class="nota">Es una propuesta: no está restada en ningún saldo. El traspaso lo haces tú y se recalcula con cada extracto.${tarde(t) ? " Si ya lo has hecho, se quita al cargar el extracto." : ""}</p>`);
}

// Gráfico pequeño del saldo previsto de una cuenta, en escalones (el saldo cambia el día del cargo)
function chispa(p){
  const v = p.porDia.filter(q => q.saldo != null && q.fecha >= p.ini);
  if (v.length < 2) return "";
  const W = 320, Hh = 56, ys = v.map(q => q.saldo), mn = Math.min(0, ...ys), mx = Math.max(0, ...ys), rg = (mx - mn) || 1;
  const x = i => (i / (v.length - 1) * W).toFixed(1), y = s => (6 + (Hh - 12) * (1 - (s - mn) / rg)).toFixed(1);
  const pts = [];
  v.forEach((q, i) => { if (i) pts.push(x(i) + "," + y(v[i - 1].saldo)); pts.push(x(i) + "," + y(q.saldo)); });
  const lo = Math.min(...ys), iMin = ys.indexOf(lo);
  return `<svg class="chispa" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" role="img" aria-label="Saldo previsto: lo más bajo ${eur(lo)} el ${corta(v[iMin].fecha)}">
    <polygon points="0,${y(mn)} ${pts.join(" ")} ${W},${y(mn)}" fill="var(--b-suave)"/>
    ${mn < 0 ? `<rect x="0" y="${y(0)}" width="${W}" height="${(+y(mn) - +y(0)).toFixed(1)}" fill="var(--critico-suave)"/><line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="var(--critico)" stroke-dasharray="4 4" stroke-width="1" vector-effect="non-scaling-stroke"/>` : ""}
    <polyline points="${pts.join(" ")}" fill="none" stroke="var(--b)" stroke-width="2.2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
}

function resumenBanco(c, H){
  const p = c.saldo == null ? null : prevision(H, null, c.id), ev = p ? p.ev : [];
  const con = ev.filter(e => e.importe != null && e.importe !== 0);
  const entra = r2(con.filter(e => e.importe > 0).reduce((a, e) => a + e.importe, 0));
  const sale = r2(-con.filter(e => e.importe < 0).reduce((a, e) => a + e.importe, 0));
  const lista = ev.filter(e => e.certeza !== "aviso");
  const siguiente = !lista.length && c.saldo != null ? prevision(180, null, c.id).ev.find(e => e.certeza !== "aviso") || null : null;
  return {c, p, entra, sale, lista, siguiente, estado: estadoCuenta(c, H)};
}
const valPrev = v => v == null ? "¿?" : `<span class="${v < 0 ? "mal" : ""}">${eur(v)}</span>`;
const fila = (n, v, e, d) => `<li><span class="bf-n">${n}${d ? `<small>${d}</small>` : ""}</span><span class="bf-v num">${v}</span>${e || ""}</li>`;

// Próximo cargo de tarjeta de una cuenta, con las compras que lleva (v18: vale para la tarjeta de cualquier banco)
const cargoTarjeta = c => c.saldo == null ? null : prevision(60, null, c.id).ev.find(e => e.tarjeta || e.liquidada) || null;
const iniciales = c => (c.corto !== c.nombre ? c.corto : c.nombre).split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
// 2) Una cuenta en una fila; al abrirla, su gráfico y lo suyo. Los pagos completos están en Futuro.
function filaCuenta(r, enGrupo, abierta){
  const {c, p} = r, m = p ? p.min : null, prox = r.lista.find(e => e.fecha >= HOY && (e.importe == null || e.importe !== 0)) || r.siguiente, tj = cargoTarjeta(c);
  const tocar = (e, n, d, v, tag) => `<li data-ev="${EVS.push(e) - 1}" tabindex="0" role="button" class="tap-f"><span class="bf-n">${n}<small>${d}${tag || ""}</small></span><span class="bf-v num">${v}</span></li>`;
  return `<details class="cb ${c.cls}" data-cb="${esc(c.id)}" ${abierta || ESTADO.abiertas[c.id] ? "open" : ""}><summary><span class="bc-logo" aria-hidden="true">${esc(iniciales(c))}</span>
      <span class="cb-n">${esc(enGrupo ? c.corto : c.nombre)}<small class="${r.estado.cls}">${esc(r.estado.t)}</small></span><span class="cb-v num">${eurS(c.saldo)}</span><span class="chev" aria-hidden="true">›</span></summary>
    <div class="cb-d">${p ? `<div class="bc-graf">${chispa(p)}<div class="bc-graf-pie"><span>${entre(p.ini, HOY) ? corta(p.ini) : "Hoy"}</span><span>${m.saldo !== p.s0 ? `Mínimo <b class="num ${m.saldo < 0 ? "mal" : ""}">${eur(m.saldo)}</b> el ${corta(m.fecha)}` : "No baja"}</span><span>${corta(p.fin)}</span></div></div>
      <ul class="bc-filas">
        ${prox ? tocar(prox, "Próximo movimiento", `${corta(prox.fecha)} · ${esc(cap(conceptoCorto(prox)))}`, `<span class="${prox.importe > 0 ? "positivo" : ""}">${prox.importe == null ? "¿?" : eur(prox.importe, true)}</span>`) : ""}
        ${tj ? tocar(tj, "Tarjeta de crédito", `${tj.atrasado || tj.fecha < HOY ? "tocaba el" : "se cobra el"} ${corta(tj.tocaba || tj.fecha)} · ${tj.compras && tj.compras.length ? plural(tj.compras.length, "compra", "compras") : tj.liquidada ? "liquidada" : "sin compras todavía"}`, tj.importe == null ? "¿?" : eur(tj.importe), tj.certeza === "por_confirmar" ? etq("Por confirmar", "prev") : "") : ""}
      </ul>` : `<p class="sub">Sin saldo no se puede prever.</p>`}
      <p class="nota" style="margin:0">${esc(origenTxt(c))}</p>
      <button class="bc-ver" type="button" data-verbanco="${esc(c.id)}">Ver sus pagos</button></div></details>`;
}
function bloqueCuentas(sel, H){
  const cs = selCuentas(sel), una = cs.length === 1, vistos = new Set(); let h = "";
  for (const c of cs){
    const g = GRUPOS.find(q => q.cs.includes(c));
    if (g && !una){ if (vistos.has(g.id)) continue; vistos.add(g.id);
      h += `<div class="cb-g"><span>${esc(g.nombre)}</span><b class="num">${eur(r2(g.cs.reduce((a, q) => a + (q.saldo || 0), 0)))}</b></div>${g.cs.map(q => filaCuenta(resumenBanco(q, H), true)).join("")}`;
    } else h += filaCuenta(resumenBanco(c, H), false, una);
  }
  return `<section class="bloque cuentas-b">${h}</section>`;
}

// 3) La suma, en Futuro: una fila por cuenta (v18: con tres cuentas, las columnas no cabían en el móvil)
function tablaSuma(sel, H){
  const R = selCuentas(sel).map(c => resumenBanco(c, H)), pt = prevision(H, null, sel), conS = R.filter(r => r.p), sum = k => r2(conS.reduce((a, r) => a + r[k], 0));
  const cel = v => `<td class="num ${v < 0 ? "mal" : ""}">${eur0(v)}</td>`, fila = (n, entra, sale, p, cls) => `<tr class="${cls || ""}"><td>${n}</td><td class="num positivo">${eur0(entra)}</td><td class="num">${eur0(-sale)}</td>${cel(p.final)}<td class="num ${p.min.saldo < 0 ? "mal" : ""}">${eur0(p.min.saldo)}<small>${corta(p.min.fecha)}</small></td></tr>`;
  return `<table class="ts2"><thead><tr><th></th><th>Entra</th><th>Sale</th><th>El ${corta(pt.fin)}</th><th>Mínimo</th></tr></thead><tbody>
    ${R.map(r => r.p ? fila(punto(r.c) + esc(r.c.corto), r.entra, r.sale, r.p) : `<tr><td>${punto(r.c)}${esc(r.c.nombre)}</td><td colspan="4">Falta el saldo</td></tr>`).join("")}
    ${fila("Total", sum("entra"), sum("sale"), pt, "total")}</tbody></table>
    <p class="nota">Sin los traspasos propuestos ni la nómina, que aún no tiene importe.</p>`;
}

// Ficha de un movimiento previsto (al tocarlo)
function hojaEvento(e){
  const c = e.cuenta ? cuentaDe(e.cuenta) : null;
  const pc = c ? prevision(HZ(), null, c.id).ev.find(x => x.concepto === e.concepto && +x.fecha === +e.fecha) || e : e;
  const aviso = e.certeza === "aviso", etqC = e.certeza === "sin_importe" ? ETQ_SIN : e.certeza === "hipotesis" ? etq("Hipótesis", "hip") : etq(ETQ[e.certeza] || "Exacto", "prev");
  const si = e.importe != null && e.importe < 0 && pc.saldo != null && pc.saldo < 0 ? siDevuelve(e) : null, g = si ? (GRAV[si.gravedad] || GRAV.media) : null;
  abrirHoja(esc(cap(e.concepto.replace(" (mínimo: lo ya gastado)", ""))), `${aviso ? "" : `<p class="gran num ${e.importe > 0 ? "positivo" : ""}">${e.importe == null ? "¿?" : eur(e.importe, true)}</p>`}
    <p class="sub">${cap(larga(e.fecha))} de ${e.fecha.getFullYear()}${c ? " · " + banco(c) : ""}</p>
    <ul class="lista">
      ${e.fecha < HOY && !aviso ? `<li><span class="nom">Ya tocaba</span><span></span><span class="det">Aún no está en el extracto cargado. Si ya ha pasado, se quita al cargar el nuevo.</span></li>` : ""}
      ${aviso ? "" : `<li><span class="nom">Qué cifra es</span><span class="val">${etqC}</span><span class="det">${e.certeza === "sin_importe" ? (e.importe == null && e.clase === "ingreso" ? (e.atrasado ? "Aún no ha llegado: no se suma en la previsión." : "Aún no se sabe: no se suma en la previsión.") : "Aún no se sabe: no se resta en la previsión.") : e.certeza === "ultimo_real" ? "El último importe real del extracto." : e.certeza === "por_confirmar" ? (e.tarjeta ? "Lo que ya has comprado. El cargo puede ser mayor hasta que salga la liquidación." : "Calculado con documentos: falta ver el primer cargo.") : e.liquidada ? "La liquidación real de la tarjeta." : "Importe exacto (recibo, contrato o documento)."}</span></li>`}
      ${c && pc.saldo != null && e.importe != null ? `<li><span class="nom">Saldo de ${esc(c.nombre)} después</span><span class="val num ${pc.saldo < 0 ? "mal" : ""}">${eur(pc.saldo)}</span><span class="det">Previsto, sin contar el día a día.</span></li>` : ""}
      ${e.compras && e.compras.length ? `<li><span class="nom">Compras</span><span class="val">${e.compras.length}</span></li>${e.compras.slice().reverse().map(x => `<li><span class="det" style="grid-column:1">${corta(leer(x.fecha))} · ${esc(x.comercio)}</span><span class="val num" style="font-size:14px">${eur(x.importe)}</span></li>`).join("")}` : ""}
      ${e.certeza === "sin_importe" && e.clase !== "ingreso" && pc.tope != null ? `<li><span class="nom">Tope sin quedarte en negativo</span><span class="val num ${pc.tope < 0 ? "mal" : ""}">${pc.tope < 0 ? "ninguno" : eur(pc.tope)}</span><span class="det">Lo máximo que puede ser para que ${c ? esc(c.nombre) : "la cuenta"} no baje de 0 hasta el ${corta(pc.topeFecha)}. Es un cálculo, no una estimación.</span></li>` : ""}
      ${si ? `<li><span class="nom">Si no hay saldo</span><span class="val"><span class="chip ${g[0]}">${g[1]}</span></span><span class="det">${esc(si.texto)}</span></li>` : ""}
      ${e.nota ? `<li><span class="nom">Nota</span><span></span><span class="det">${esc(breve(e.nota))}.${sinRutas(e.nota).length > breve(e.nota).length + 2 ? ` <details class="mas"><summary>Nota completa</summary>${esc(sinRutas(e.nota))}</details>` : ""}</span></li>` : ""}
    </ul>
    <div class="botones" style="margin-top:14px"><button class="boton" type="button" data-irdia="${iso(e.fecha)}">Verlo en el calendario</button></div>`);
}
// Ficha de un movimiento real del extracto (v18): aquí está el concepto tal cual lo escribe el banco
function hojaMov(m){
  const c = cuentaDe(m.cuenta);
  abrirHoja(esc(m.claro), `<p class="gran num ${m.importe > 0 ? "positivo" : ""}">${eur(m.importe, true)}</p><p class="sub">${cap(larga(m.f))} · ${banco(c)}</p>
    <ul class="lista"><li><span class="nom">Categoría</span><span class="val">${esc(CAT[m.cat].nombre)}</span></li>
      <li><span class="nom">Saldo después</span><span class="val num">${eur(m.saldo)}</span></li>
      <li><span class="nom">Concepto del banco</span><span></span><span class="det">${esc(cap(m.concepto))}</span></li></ul>`);
}

// v19 · Datos antiguos: con más de 7 días, se dice en Inicio qué cuenta hay que poner al día
function avisoDatos(sel){
  const l = selCuentas(sel).filter(c => c.visto && entre(c.visto, HOY) > 7); if (!l.length) return "";
  const quien = cs => [...new Set(cs.map(c => { const g = GRUPOS.find(g => g.cs.includes(c)); return g && g.cs.every(x => cs.includes(x)) ? g.nombre : c.nombre; }))].join(" y ");
  const partes = [...new Set(l.map(c => iso(c.visto)))].sort().map(d => `del ${corta(leer(d))} en ${quien(l.filter(c => iso(c.visto) === d))}`);
  const dias = Math.max(...l.map(c => entre(c.visto, HOY)));
  return `<p class="av-datos"><span aria-hidden="true">↻</span><span><b>${partes.length === 1 && l.length === selCuentas(sel).length ? `Tus datos son del ${corta(l[0].visto)}` : "Datos " + esc(partes.join(" y ")).replace(/ y I/g, " e I")}.</b> Pasa el extracto nuevo a PATRIMONIO.${dias > 15 ? " Mientras, lo de abajo puede haber cambiado." : ""}</span></p>`;
}
// v19 · «No olvides»: los vencimientos con su aviso ya abierto (aviso_dias), hasta que pasan. Lo que es un cargo enseña su importe
function noOlvides(sel){
  const l = C.vencimientos.filter(v => v.fecha && v.aviso_dias && enSel(v, sel) && (leer(v.fecha) >= HOY || v.es_cargo) && !yaPagado(v, cuentaDe(idCuenta(v))) && sumar(leer(v.fecha), -v.aviso_dias) <= HOY).sort((a, b) => a.fecha < b.fecha ? -1 : 1);
  if (!l.length) return "";
  return `<section class="hacer olv"><div class="hc-t"><span>No olvides</span></div>${l.map(v => { const d = leer(v.fecha), c = cuentaDe(idCuenta(v)),
    e = {fecha: d, concepto: v.nombre, importe: v.es_cargo && v.importe != null ? -v.importe : null, certeza: v.es_cargo ? (v.importe == null ? "sin_importe" : v.certeza || "exacto") : "aviso", clase: v.es_cargo ? "gasto" : "aviso", nota: v.nota, origen: "vencimiento", cuenta: c.id};
    return `<button type="button" class="hc-f" data-ev="${EVS.push(e) - 1}"><span class="hc-d"><b>${d.getDate()}</b>${MESES[d.getMonth()]}</span><span class="hc-c"><b>${esc(v.nombre.replace(/ \([^()]*\)/g, "").replace(/^Renovación del /, "Renovación "))}</b><small>${punto(c)}${esc(c.nombre)} · ${d < HOY ? "tocaba hace " + plural(entre(d, HOY), "día", "días") : entre(HOY, d) ? "en " + plural(entre(HOY, d), "día", "días") : "hoy"}</small></span><span class="hc-v num">${e.importe == null ? "" : eur0(-e.importe)}</span><span class="chev" aria-hidden="true">›</span></button>`; }).join("")}</section>`;
}

function vistaInicio(el){
  const sel = SEL(), cs = selCuentas(sel), H = HZ(), p = prevision(H, null, sel), conS = cs.filter(c => c.saldo != null);
  const total = r2(conS.reduce((a, c) => a + c.saldo, 0)), reservado = sel === "todas" ? posicionLiquida().comprometido : 0;
  const tarjetas = r2(-conS.reduce((a, c) => { const e = cargoTarjeta(c); return a + (e && e.importe != null ? e.importe : 0); }, 0)), queda = r2(total - tarjetas - reservado);
  let h = "";
  if (cs.length > 1) h += `<div class="heroe b-neutro panel">
      <div class="n">${sel === "todas" ? "Tienes en tus cuentas" : "Tienes en " + esc(nomSel(sel))}</div>
      <div class="grande num">${eur(total)}</div>
      <div class="h-barra" aria-hidden="true">${conS.filter(q => q.saldo > 0).map(q => `<i class="${q.cls}" style="flex:${q.saldo}"></i>`).join("")}</div>
      <div class="h-libre"><span>Ya gastado con tarjeta<b class="num">${eur(-tarjetas)}</b></span><span>${reservado ? `Queda, sin ${eur0(reservado)} reservados` : "Queda cuando se cobren"}<b class="num ${queda < 0 ? "rojo" : ""}">${eur(queda)}</b></span></div>
    </div>`;
  h += avisoDatos(sel) + queHacer(sel, H) + noOlvides(sel) + bloqueCuentas(sel, H);
  const previstos = p.ev.filter(e => e.certeza !== "aviso" && !e.neutro), prox = previstos.filter(e => e.fecha >= HOY).slice(0, 5), yaT = previstos.filter(e => e.fecha < HOY);
  h += `<div class="bloque"><h3>Lo próximo <button class="enlace" type="button" data-ir="futuro">Ver todo</button></h3>${prox.length ? `<ul class="movs">${prox.map(e => tocable(filaMov(e, cs.length === 1, cs.length > 1), e)).join("")}</ul>` : `<p class="sub">Nada previsto en ${H} días.</p>`}
    ${yaT.length ? `<details class="mas"><summary>${plural(yaT.length, "movimiento ya tocaba", "movimientos ya tocaban")} y no ${yaT.length === 1 ? "está" : "están"} en el extracto</summary><ul class="movs">${yaT.map(e => tocable(filaMov(e, cs.length === 1, cs.length > 1), e)).join("")}</ul></details>` : ""}</div>`;
  if (sel === "todas"){
    h += bloqueMetas();
    const K = D.cartera, vF = K && K.totales ? K.totales.valor_total_eur || 0 : 0;   // v18: sin fondos, la tarjeta sobra (están en Patrimonio y en Herramientas)
    if (vF) h += `<button class="tile solo" type="button" data-tab="patrimonio"><div class="n">Fondos</div><div class="v num">${eur(vF)}</div></button>`;
  }
  el.innerHTML = h;
}

// PATRIMONIO (v8): todo tu dinero junto. Lo que tienes, lo que debes en cada banco (deudas, tarjetas y pagos comprometidos),
// el colchón, los fondos y acciones (de la cartera del agente de inversiones, sin recalcular) y qué hacer con lo que sobra.
const GRUPO_SIN = {id: "_sin", nombre: "Sin banco (familia)", cls: "b-gris"};
function bloqueCartera(){
  const K = D.cartera;
  if (!K) return `<section class="bloque"><h3>${icono("inversiones")}Fondos y acciones</h3><p class="sub">No encuentro la cartera. Pídesela a PATRIMONIO.</p></section>`;
  const t = K.totales || {}, pos = K.posiciones || [], plan = K.plan_mensual || {}, sem = plan.semaforo || "—";
  const semCls = sem === "rojo" ? "rojo" : sem === "ambar" || sem === "ámbar" ? "oro" : "verde";
  const fv = K.fecha_valoracion ? corta(leer(K.fecha_valoracion)) + "/" + K.fecha_valoracion.slice(0, 4) : "—";
  const pesos = K.pesos_largo_plazo || {}, obj = b => pesos[b] && pesos[b].peso_objetivo != null ? Math.round(pesos[b].peso_objetivo * 100) : null;
  const barraObj = `<div class="obj"><div class="obj-t"><span>Objetivo de tu política</span><span>Núcleo ${obj("nucleo") ?? "—"} % · Satélite ${obj("satelite") ?? "—"} %</span></div><div class="obj-b"><i style="flex:${obj("nucleo") || 85}"></i><i class="sat" style="flex:${obj("satelite") || 15}"></i></div>
    ${pos.length ? `<div class="obj-t"><span>Ahora</span><span>${["nucleo", "satelite"].map(b => pesos[b] && pesos[b].peso_actual != null ? `${b === "nucleo" ? "Núcleo" : "Satélite"} ${Math.round(pesos[b].peso_actual * 100)} %${pesos[b].fuera_de_banda ? " ⚠ fuera de banda" : ""}` : "").filter(Boolean).join(" · ") || "—"}</span></div>` : ""}</div>`;
  let h = `<section class="bloque cartera"><h3><span>${icono("inversiones")}Fondos y acciones</span><span class="chip ${semCls}">Semáforo ${esc(sem)}</span></h3>`;
  if (!pos.length){
    h += `<div class="vacio-inv"><b class="num">${eur(t.valor_total_eur || 0)}</b><span>Aún no tienes fondos ni acciones.</span><p>${esc(D.aportacion && D.aportacion.fase_texto ? D.aportacion.fase_texto + "." : plan.nota || "")} Cuando compres, pasa el justificante a PATRIMONIO y aquí verás cuánto vale y cuánto ganas o pierdes.</p></div>${barraObj}`;
  } else {
    const coste = r2(pos.reduce((a, x) => a + (x.coste_eur || 0), 0)), valorados = pos.every(x => x.valor_eur != null);
    const valor = t.valor_total_eur || 0, gan = valorados ? r2(valor - coste) : null, pct = gan != null && coste ? gan / coste * 100 : null;
    const tir = (K.rentabilidad_tir_anual || {}).largo_plazo;
    h += `<div class="cifras cart">
        <div class="tile"><div class="n">Invertido ${ETQ_REAL}</div><div class="v num">${eur(coste)}</div><div class="d">lo que pagaste, con comisiones</div></div>
        <div class="tile"><div class="n">Vale hoy ${ETQ_REAL}</div><div class="v num">${eur(valor)}</div><div class="d">valoración del ${fv}</div></div>
        <div class="tile"><div class="n">Ganas o pierdes</div><div class="v num ${gan < 0 ? "mal" : "bien"}">${gan == null ? "¿?" : eur(gan, true)}</div><div class="d">${pct == null ? "falta algún precio" : pct.toFixed(2).replace(".", ",") + " % sobre lo invertido"}</div></div>
        <div class="tile"><div class="n">Rentabilidad anual (TIR)</div><div class="v num">${tir == null ? "—" : (tir * 100).toFixed(2).replace(".", ",") + " %"}</div><div class="d">con menos de un año no es comparable</div></div>
      </div>
      <ul class="movs">${pos.map(x => `<li class="mov ${x.plusvalia_latente_eur < 0 ? "gas" : "ing"}"><span class="mi" aria-hidden="true">${icono("inversiones")}</span><span class="mc"><span class="mn">${esc(x.nombre)}</span><span class="ms">${esc(x.bloque || "")} · ${String(x.participaciones).replace(".", ",")} part. · invertido ${eur(x.coste_eur)}${x.fecha_precio ? " · precio del " + corta(leer(x.fecha_precio)) : ""}</span></span>
        <span class="mv"><b class="num">${x.valor_eur == null ? "¿?" : eur(x.valor_eur)}</b><span class="num ${x.plusvalia_latente_eur < 0 ? "mal" : ""}">${x.plusvalia_latente_pct == null ? "" : (x.plusvalia_latente_pct * 100).toFixed(2).replace(".", ",") + " %"}</span></span></li>`).join("")}</ul>
      ${barraObj}
      ${(K.alertas || []).length ? listaAlertas(K.alertas.map(a => ({nivel: "aviso", texto: a}))) : ""}`;
  }
  // v9: expectativas de mercado del agente de inversiones (inversiones/cartera/expectativas.json). Hipótesis: nunca entran en ningún total
  const X = D.expectativas, items = X && X.items ? X.items : [];
  const pc = v => v == null ? "—" : (v > 0 ? "+" : "") + String(v).replace(".", ",") + " %";
  h += `<details class="metodo expect"><summary>Expectativas de mercado ${etq("Hipótesis", "hip")}</summary>${items.length ? `<ul class="bc-filas">${items.map(x => { const cad = x.caduca && leer(x.caduca) < HOY;
      return `<li class="${cad ? "caducada" : ""}"><span class="bf-n">${esc(x.nombre)}<small>${esc(x.ambito || "")} · plazo ${esc(x.plazo_anos ?? "—")} años · ${esc(x.fuente || "sin fuente")}${x.fecha_dato ? " · " + corta(leer(x.fecha_dato)) : ""}${cad ? " · CADUCADA" : x.caduca ? " · caduca " + corta(leer(x.caduca)) : ""}</small></span><span class="bf-v num">${pc(x.adverso)} / ${pc(x.central)} / ${pc(x.favorable)}</span></li>`; }).join("")}</ul>
      <p class="nota">Adverso / central / favorable, ${esc((items[0] && items[0].unidad) || "% anual")}. Las prepara PATRIMONIO con fuentes oficiales o de gestoras (nunca foros). Son Hipótesis: no entran en ningún cálculo ni son una recomendación de compra o venta.</p>`
    : `<p class="sub">Aún no hay expectativas. Pídeselas a PATRIMONIO.</p>`}</details>`;
  return h + `<p class="nota">Datos reales de tu cartera.</p></section>`;
}

// METAS (v14, 08/12/2026): las calcula generar_datos.py (calcular_metas) con datos reales; la app solo las enseña.
// Se ve el siguiente nivel de cada tipo; los tipos bloqueados aparecen al cumplir el que los abre. Las decide el congreso.
function bloqueMetas(){
  const M = D.metas; if (!M || !M.tipos) return "";
  const vis = M.tipos.filter(t => t.visible && t.valor != null), bloq = M.tipos.length - vis.length;   // v15: sin dato = aún bloqueada
  const fmt = (t, v) => v == null ? "sin dato" : t.unidad === "pct" ? String(Math.round(v * 10) / 10).replace(".", ",") + " %" : eur(v);
  const linea = t => {
    const sig = t.niveles.find(n => !n.cumplido), v = t.valor; let fr = 1, falta = "¡Hecha!";
    if (sig && sig.objetivo != null){
      if (t.menor_es_mejor){ fr = v > 0 ? Math.min(1, sig.objetivo / v) : 1; falta = `sobran ${String(Math.round((v - sig.objetivo) * 10) / 10).replace(".", ",")} puntos`; }
      else { fr = sig.objetivo > 0 ? Math.max(0, Math.min(1, v / sig.objetivo)) : v >= sig.objetivo ? 1 : 0; falta = `faltan ${fmt(t, r2(sig.objetivo - v))}`; }
    }
    return `<li><span aria-hidden="true">${t.icono || "🎯"}</span><b>${esc(sig ? sig.texto : t.nombre)}</b><small class="num">${falta}</small><div class="medidor ${fr >= 1 ? "ok" : "medio"}"><i style="width:${(fr * 100).toFixed(1)}%"></i></div></li>`;
  };
  return `<section class="bloque"><h3>Tus metas <span class="chip ${M.logros ? "verde" : ""}">🏆 ${M.logros} de ${M.total}</span></h3>
    ${M.toca_congreso ? `<p class="sub"><b>Has cumplido metas: es momento de un congreso para poner las siguientes.</b></p>` : ""}
    <ul class="mt-c">${vis.map(linea).join("")}</ul>${bloq ? `<p class="nota">🔒 ${bloq} más se abren al avanzar</p>` : ""}</section>`;
}

// DEUDAS CON LA FAMILIA (v14): calendario de devoluciones. «Pagado» lo pone el agente al verlo en el extracto;
// «Ya lo he pagado» solo lo recuerda este dispositivo hasta que el agente lo confirma. Lo propuesto no entra en la previsión.
const FAM_K = "familia-marcados";
let FAM = (() => { try { return JSON.parse(localStorage.getItem(FAM_K) || "{}"); } catch(e) { return {}; } })();
function bloqueFamilia(){
  const prox = d => { const x = (d.plan || []).find(y => !y.pagado) || ((d.plan_propuesto || {}).plazos || [])[0]; return x ? x.fecha : "9999"; };
  const fam = C.deudas.filter(d => d.familia).sort((a, b) => prox(a) < prox(b) ? -1 : 1);   // la que toca antes, arriba
  if (!fam.length) return "";
  const ini = r2(fam.reduce((a, d) => a + (d.inicial || 0), 0)), viva = r2(fam.reduce((a, d) => a + pendienteDe(d), 0)), dev = r2(ini - viva), fr = ini ? dev / ini : 0;
  const filas = [];
  fam.forEach(d => {
    (d.plan || []).forEach((x, i) => filas.push({d, x, i, prop: false}));
    ((d.plan_propuesto || {}).plazos || []).forEach((x, i) => filas.push({d, x, i, prop: true}));
  });
  filas.sort((a, b) => a.x.fecha < b.x.fecha ? -1 : 1);
  const corto = n => { const t = n.replace(/^Devolución a mi /, "").replace(/ \(.*\)$/, ""); return t.charAt(0).toUpperCase() + t.slice(1); };
  const fila = f => {
    const k = f.d.id + "|" + f.i, marcado = !f.prop && FAM[k], vencido = !f.prop && !f.x.pagado && leer(f.x.fecha) <= BASE;
    const estado = f.x.pagado ? etq("Pagado", "real-o") : f.prop ? etq("Propuesta", "hip") : marcado ? etq("Marcado por ti", "prev") : vencido ? `<span class="chip rojo">Vencido</span>` : "";
    const boton = f.prop || f.x.pagado ? "" : `<button class="fam-b ${marcado ? "on" : ""}" type="button" data-famark="${esc(k)}">${marcado ? "✓ Pagado" : "Ya lo he pagado"}</button>`;
    return `<li class="${f.prop ? "prop" : ""}"><span class="bf-n">${esc(corto(f.d.nombre))}<small>${corta(leer(f.x.fecha))}/${f.x.fecha.slice(2, 4)}${f.x.cuenta ? " · desde " + esc(cuentaDe(f.x.cuenta).nombre) : ""} ${estado}</small></span><span class="bf-v num">${eur(f.x.importe)}</span>${boton}</li>`;
  };
  const resumen = fam.map(d => { const v = pendienteDe(d), p = d.inicial ? r2(d.inicial - v) : 0;
    const sig = (d.plan || []).find(x => !x.pagado);
    return `<li><span class="bf-n">${esc(corto(d.nombre))}<small>${v <= 0 ? "Saldada 🎉 · el agente la quitará" : sig ? `siguiente: ${eur(sig.importe)} el ${corta(leer(sig.fecha))}` : d.plan_propuesto ? "calendario propuesto, sin confirmar" : "sin calendario"}</small></span><span class="bf-v num">${eur(v)}</span></li>`; }).join("");
  const pr = fam.find(d => d.plan_propuesto);
  const conf = filas.filter(f => !f.prop), prop = filas.filter(f => f.prop);
  return `<section class="bloque"><h3>Deudas con la familia <span class="chip">${Math.round(fr * 100)} % devuelto</span></h3>
    <div class="colchon-b"><div class="obj-t"><span>Devuelto ${eur(dev)}</span><b>Quedan ${eur(viva)}</b></div><div class="medidor ok"><i style="width:${(fr * 100).toFixed(1)}%"></i></div></div>
    <ul class="bc-filas">${resumen}</ul>
    <details class="metodo"><summary>Calendario: ${conf.length} plazos${prop.length ? " + " + prop.length + " propuestos" : ""}</summary>
      <ul class="bc-filas fam-plazos">${conf.map(fila).join("")}</ul>
      ${prop.length ? `<p class="nota"><b>Propuesto, sin confirmar:</b> ${esc(pr.plan_propuesto.criterio)}; lo decides ${esc(pr.plan_propuesto.decide.replace(/^Alberto, /, ""))}.</p><ul class="bc-filas fam-plazos">${prop.map(fila).join("")}</ul>` : ""}
    </details>
    <p class="nota">«Ya lo he pagado» se guarda solo en este dispositivo hasta que el agente lo vea en el extracto.</p></section>`;
}
function vistaPatrimonio(el){
  const P = patrimonio(), L = P.liq, colchon = COLCHON_BASE(), libre = r2(L.enCuentas - L.comprometido), fr = colchon ? Math.max(0, Math.min(1, libre / colchon)) : 0;
  const deudaDeBanco = id => P.deudas.filter(d => (d.cuenta || "_sin") === id && !d.familia);   // v14: la familia va en su propio bloque
  const comprometidos = id => C.pendientes.filter(x => x.importe != null && x.clase !== "cobro" && idCuenta(x) === id);
  const fila2 = (n, v, d, e, cls) => `<li class="${cls || ""}"><span class="bf-n">${n}${d || e ? `<small>${d || ""}${e || ""}</small>` : ""}</span><span class="bf-v num">${v}</span></li>`;
  let h = `<div class="heroe b-neutro panel">
      <div class="n">Patrimonio neto</div>
      <div class="grande num">${eur(P.neto)}</div>
      <div class="h-libre"><span>Tienes<b class="num">${eur(P.activos)}</b></span><span>Debes<b class="num">${eur(P.pasivos)}</b></span></div>
    </div>`;
  // Lo que tienes
  const inv = L.partes.filter(x => !x.c);
  h += `<section class="bloque"><h3>Lo que tienes</h3><ul class="bc-filas">
      ${fila2("Dinero en tus cuentas", eur(L.enCuentas), CUENTAS.map(c => c.nombre).join(" + "))}
      ${inv.filter(x => x.v).map(x => fila2(esc(x.n), eur(x.v), esc(breve(x.d)))).join("")}
      ${P.inm.map(b => fila2(esc(b.nombre), eur(b.valor), esc(breve(b.nota)))).join("")}
      ${C.bienes.filter(b => !b.liquido && b.valor == null).map(b => fila2(esc(b.nombre), "¿?", esc(b.nota || ""), ETQ_SIN)).join("")}
    </ul></section>`;
  // Lo que debes, banco a banco
  const grupos = [...CUENTAS, GRUPO_SIN];
  h += `<section class="bloque"><h3>Lo que debes</h3>`;
  for (const g of grupos){
    const ds = deudaDeBanco(g.id), cs = g.id === "_sin" ? [] : comprometidos(g.id);
    const tj = g.id !== "_sin" && cuentaDe(g.id).saldo != null ? prevision(Math.max(HZ(), 60), null, g.id).ev.filter(e => e.tarjeta || e.liquidada).slice(0, 1) : [];
    if (!ds.length && !cs.length && !tj.length) continue;
    const tot = r2(ds.reduce((a, d) => a + d.viva, 0) + cs.reduce((a, x) => a + x.importe, 0));
    h += `<div class="grupo ${g.cls}"><div class="grupo-cab"><span><span class="pb"></span>${esc(g.nombre)}</span>${tot ? `<b class="num">${eur(tot)}</b>` : ""}</div><ul class="bc-filas">
      ${ds.map(d => { const pl = d.plan || [], sig = pl.find(x => !x.pagado), pag = d.inicial ? r2(d.inicial - d.viva) : null;
        const sub = d.inicial ? `pagado ${eur(pag)} de ${eur(d.inicial)}${sig ? ` · próximo plazo ${eur(sig.importe)} el ${corta(leer(sig.fecha))}` : pl.length || d.cuadro ? "" : " · sin plan todavía"}` : (d.a_fecha ? "a " + corta(leer(d.a_fecha)) : esc(breve(d.nota)));
        return fila2(esc(d.nombre), eur(d.viva), sub) + (d.inicial ? `<li class="prog"><div class="medidor ok"><i style="width:${(Math.max(0, pag) / d.inicial * 100).toFixed(1)}%"></i></div></li>` : ""); }).join("")}
      ${cs.map(x => { const e = {fecha: x.fecha ? leer(x.fecha) : null}; return fila2(esc(x.nombre), eur(x.importe), x.fecha ? (leer(x.fecha) <= (cuentaDe(idCuenta(x)).base || BASE) ? "vencido, aún sin cargar · reservado" : "el " + corta(e.fecha) + " · reservado") : "sin fecha · reservado", etq(ETQ[x.certeza] || "Exacto", "prev")); }).join("")}
      ${tj.map(e => fila2("Tarjetas: cargo del " + corta(e.fecha), e.importe == null ? "¿?" : eur(-e.importe), e.importe == null ? "sin compras todavía" : e.certeza === "por_confirmar" ? "lo ya gastado" : "liquidación emitida", e.certeza === "por_confirmar" ? etq("Por confirmar", "prev") : "", "tj")).join("")}
    </ul></div>`;
  }
  h += `<p class="nota">El próximo cargo de cada tarjeta no se suma a la deuda: ya está en Futuro.</p></section>`;
  h += bloqueFamilia();
  // Colchón
  h += `<section class="bloque"><h3>Colchón base</h3><div class="colchon-b"><div class="obj-t"><span>${eur(Math.max(0, libre))} libres de ${eur(colchon)}</span><b>${Math.round(fr * 100)} %</b></div><div class="medidor ${fr >= 1 ? "ok" : fr >= .5 ? "medio" : ""}"><i style="width:${(fr * 100).toFixed(1)}%"></i></div>
    <p class="nota">${C.reglas.colchon_meses_estable || 3} meses de gastos fijos (${eur(C.reglas.gastos_fijos_mensuales_colchon)} al mes). Libre = lo que hay en tus cuentas menos lo reservado para pagos comprometidos.</p></div></section>`;
  h += bloqueCartera();
  // v15 (congreso 09/12): «Qué hacer con lo que sobra» fuera; repetía y contradecía colchón, familia y metas
  el.innerHTML = h;
}

// PASADO: lo que ya pasó. Resultado del mes, por banco, saldo real, en qué se gasta y todos los movimientos.
function vistaPasado(el){
  const sel = SEL(), todas = varias(sel), c = todas ? null : cuentaDe(sel), meses = resumenMeses(sel), movs = movsDe(sel), conBanco = todas;
  if (!meses.length){ el.innerHTML = vacio(`Sin movimientos de ${esc(c ? c.nombre : "tus cuentas")} todavía`, "Cuando le pases el extracto al agente, aquí verás el saldo día a día, en qué se va el dinero y cada movimiento."); return; }
  if (!ESTADO.mesPasado || (ESTADO.mesPasado !== "todo" && !meses.some(x => x.k === ESTADO.mesPasado))) ESTADO.mesPasado = meses[meses.length - 1].k;
  const todo = ESTADO.mesPasado === "todo", m = todo ? null : meses.find(x => x.k === ESTADO.mesPasado), periodo = todo ? meses : [m];
  const ing = r2(periodo.reduce((a, x) => a + x.ingresos, 0)), gas = r2(periodo.reduce((a, x) => a + x.gastos, 0)), res = r2(ing - gas);
  const porCat = {}; for (const x of periodo) for (const [k, v] of Object.entries(x.porCat)) porCat[k] = r2((porCat[k] || 0) + v);
  const cats = Object.entries(porCat).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  // Lo mismo, separado por banco
  const deBanco = q => { const r = {ingresos: 0, gastos: 0, n: 0, porCat: {}}; for (const x of periodo){ const b = x.porCta[q.id]; if (!b) continue; r.ingresos += b.ingresos; r.gastos += b.gastos; r.n += b.n; for (const [k, v] of Object.entries(b.porCat)) r.porCat[k] = (r.porCat[k] || 0) + v; } r.ingresos = r2(r.ingresos); r.gastos = r2(r.gastos); return r; };
  const bancos = selCuentas(sel).map(q => ({q, ...deBanco(q)}));
  const diaAdia = new Set((C.variables.find(v => v.id === "dia-a-dia") || {}).categorias || []);
  const totalDia = r2(cats.filter(([k]) => diaAdia.has(k)).reduce((a, [, v]) => a + v, 0));
  const primera = movs.reduce((a, x) => x.f < a ? x.f : a, movs[0].f), ultima = baseMovs(sel);
  const nDias = todo ? entre(primera, ultima) + 1 : (m.completo ? m.finMes.getDate() : m.hasta.getDate());
  const delPeriodo = movs.filter(x => todo || x.fecha.startsWith(m.k));
  const comercios = {};
  for (const x of delPeriodo.filter(x => x.tipo === "gasto" && x.importe < 0))comercios[x.claro] = r2((comercios[x.claro] || 0) - x.importe);
  const top = Object.entries(comercios).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const F = ESTADO.filtro;
  const lista = delPeriodo.filter(x => (!F.cat || x.cat === F.cat) && (!F.tipo || x.tipo === F.tipo) && (!F.q || (x.concepto + " " + x.claro).toLowerCase().includes(F.q.toLowerCase()))).slice().reverse();
  let filas = "", diaAnt = "";
  const filtrando = F.cat || F.tipo || F.q, corte = ESTADO.verTodos || filtrando ? lista.length : 15;
  for (const x of lista.slice(0, corte)){
    if (x.fecha !== diaAnt){ filas += `<li class="dia-sep"><span>${esc(larga(x.f))}</span>${conBanco ? "" : `<span class="num">Saldo ${eur(x.saldo)}</span>`}</li>`; diaAnt = x.fecha; }
    const t = x.tipo === "ingreso" ? "ing" : x.tipo === "gasto" ? "gas" : "ven", q = cuentaDe(x.cuenta);
    filas += `<li class="mov tap ${t === "ven" ? "tra" : t}" data-mov="${MOVS.indexOf(x)}" tabindex="0" role="button"><span class="mi" aria-hidden="true">${t === "ing" ? "↑" : t === "gas" ? "↓" : "↔"}</span><span class="mc"><span class="mn">${esc(x.claro)}</span><span class="ms">${conBanco ? punto(q) + esc(q.nombre) + " · " : ""}${esc(CAT[x.cat].nombre)}</span></span><span class="mv"><b class="num ${x.importe > 0 ? "positivo" : ""}">${eur(x.importe, true)}</b></span></li>`;
  }
  const hist = historia(sel), conGastos = bancos.filter(b => b.gastos > 0), maxCat = cats.length ? cats[0][1] : 1;
  const barra = ([k, v]) => { const segs = bancos.map(b => ({q: b.q, v: r2(b.porCat[k] || 0)})).filter(s => s.v > 0);
    return `<div><div class="bt"><span>${esc(CAT[k].nombre)}</span><b class="num">${eur0(v)}</b></div><div class="hb" style="width:${Math.max(2, v / maxCat * 100).toFixed(1)}%">${segs.map(s => `<i class="${s.q.cls}" style="flex:${s.v}" title="${esc(s.q.nombre)}: ${eur(s.v)}"></i>`).join("")}</div></div>`; };
  const A_LA_VISTA = 6, resto = cats.length > A_LA_VISTA + 1 ? cats.slice(A_LA_VISTA) : [];
  const barras = cats.slice(0, resto.length ? A_LA_VISTA : cats.length).map(barra).join("")
    + (resto.length ? `<details class="mas"><summary>${resto.length} categorías más · ${eur0(resto.reduce((a, [, v]) => a + v, 0))}</summary><div class="barras">${resto.map(barra).join("")}</div></details>` : "");
  const nombrePeriodo = todo ? "todo el periodo" : mesCorto(m.k).toLowerCase();
  el.innerHTML = `
    <div class="controles">${seg("mespas", Object.fromEntries([...meses.map(x => [x.k, mesCorto(x.k).slice(0, 3) + (x.completo ? "" : "*")]), ["todo", "Todo"]]), ESTADO.mesPasado)}
      <span class="tenue" style="font-size:13px">${todo ? "Del " + corta(primera) + " al " + corta(ultima) : m.completo ? "Mes completo" : "* Hasta el " + corta(m.hasta)}</span></div>
    <div class="tile solo ${res < 0 ? "alerta" : ""}"><div class="n">${todo ? "Todo el periodo" : mesCorto(m.k)}</div><div class="v num ${res < 0 ? "mal" : "bien"}">${eur(res, true)}</div><div class="d">Entró ${eur0(ing)} · salió ${eur0(gas)}</div></div>
    ${conBanco ? `<div class="bloque"><h3>Por cuenta <span class="chip">Gastos de ${nombrePeriodo}</span></h3>
      ${conGastos.length ? `<div class="reparto" role="img" aria-label="Reparto de los gastos: ${esc(conGastos.map(b => b.q.nombre + " " + pct(b.gastos / gas * 100)).join(", "))}">${conGastos.map(b => `<i class="${b.q.cls}" style="flex:${b.gastos}"></i>`).join("")}</div>` : ""}
      <ul class="bancos">${bancos.map(b => `<li><button type="button" data-cuenta="${esc(b.q.id)}" aria-label="Ver solo ${esc(b.q.nombre)}"><span class="bn ${b.q.cls}"><span class="pb"></span>${esc(b.q.nombre)}</span>${b.n
        ? `<span class="bk"><small>Ingresos</small><b class="num">${eur(b.ingresos, true)}</b></span><span class="bk"><small>Gastos${gas ? " · " + pct(b.gastos / gas * 100) : ""}</small><b class="num">${eur(-b.gastos)}</b></span><span class="bk"><small>Resultado</small><b class="num ${b.ingresos - b.gastos < 0 ? "mal" : "bien"}">${eur(r2(b.ingresos - b.gastos), true)}</b></span>`
        : `<span class="bvacio">${b.q.movs.length ? "Sin movimientos en este periodo" : "Sin extracto todavía"}</span>`}</button></li>`).join("")}</ul>
      <p class="nota">Lo que pasa de una cuenta tuya a otra no cuenta como ingreso ni como gasto.</p></div>` : ""}
    <figure class="grafico"><div class="tit">Saldo real en ${esc(nomSel(sel))}</div>${leyendaHistoria(hist)}<div class="hueco"></div>${hist && hist.total && hist.distintas ? `<p class="nota" style="padding:0 8px">El total cuenta cada cuenta desde su saldo de apertura y llega hasta el ${corta(hist.comun)}, último día con datos de todas.</p>` : ""}</figure>
    <div class="mitades">
      <div class="bloque"><h3>En qué se va${conBanco ? ` <span class="leyenda" style="padding:0;font-weight:600">${bancos.filter(b => b.gastos > 0).map(b => `<span><i class="${b.q.cls}" style="background:var(--b)"></i>${esc(b.q.nombre)}</span>`).join("")}</span>` : ""}</h3>${cats.length ? `<div class="barras">${barras}</div>` : `<p class="sub">Sin gastos.</p>`}<p class="nota">Las tarjetas de crédito salen como un solo cargo.</p></div>
      <div class="bloque"><h3>Dónde más</h3><ul class="lista">${top.map(([k, v]) => `<li><span class="nom" style="font-weight:600">${esc(k)}</span><span class="val num">${eur(-v)}</span></li>`).join("") || `<li><span class="det">Nada.</span></li>`}</ul></div>
    </div>
    <div class="bloque"><h3>Movimientos <span class="chip">${lista.length}</span></h3>
      <div class="filtros">
        <select id="f-cat" aria-label="Categoría"><option value="">Categoría</option>${Object.values(CAT).filter(k => delPeriodo.some(x => x.cat === k.id)).map(k => `<option value="${k.id}" ${F.cat === k.id ? "selected" : ""}>${esc(k.nombre)}</option>`).join("")}</select>
        <select id="f-tipo" aria-label="Tipo"><option value="">Tipo</option>${[["ingreso","Ingresos"],["gasto","Gastos"],["interno","Entre cuentas"],["compra_piso","Compra del piso"]].map(([k, n]) => `<option value="${k}" ${F.tipo === k ? "selected" : ""}>${n}</option>`).join("")}</select>
        <input type="search" id="f-q" value="${esc(F.q)}" placeholder="Buscar" aria-label="Buscar un movimiento">
      </div>
      <ul class="movs">${filas || `<li class="sub">Ningún movimiento con ese filtro.</li>`}</ul>${lista.length > corte ? `<button class="enlace" type="button" data-vertodos style="margin-top:10px">Ver los ${lista.length} movimientos</button>` : ""}</div>
    <details class="metodo"><summary>Mes a mes por categoría</summary><div class="envuelve" style="margin-top:10px"><table><thead><tr><th>Categoría</th>${meses.map(x => `<th class="der">${mesCorto(x.k)}${x.completo ? "" : "*"}</th>`).join("")}</tr></thead><tbody>
      ${[...new Set(meses.flatMap(x => Object.keys(x.porCat)))].map(k => `<tr><td>${esc(CAT[k].nombre)}</td>${meses.map(x => `<td class="der num">${x.porCat[k] ? eur(-x.porCat[k]) : "—"}</td>`).join("")}</tr>`).join("")}
      <tr class="total"><td>Gastos</td>${meses.map(x => `<td class="der num">${eur(-x.gastos)}</td>`).join("")}</tr>
      <tr><td>Ingresos</td>${meses.map(x => `<td class="der num positivo">${eur(x.ingresos, true)}</td>`).join("")}</tr>
      <tr><td><b>Resultado</b></td>${meses.map(x => `<td class="der num ${x.ahorro < 0 ? "mal" : "bien"}"><b>${eur(x.ahorro, true)}</b></td>`).join("")}</tr>
      <tr><td class="tenue">Entre cuentas tuyas</td>${meses.map(x => `<td class="der num tenue">${x.interno ? eur(x.interno, true) : "—"}</td>`).join("")}</tr>
      <tr><td class="tenue">Compra del piso</td>${meses.map(x => `<td class="der num tenue">${x.compra ? eur(x.compra, true) : "—"}</td>`).join("")}</tr>
    </tbody></table></div></details>`;
  graficoHistoria(el.querySelector(".hueco"), hist, todo ? null : m.k);
  const set = (k, v) => { ESTADO.filtro[k] = v; pintar(); };
  $("f-cat").onchange = e => set("cat", e.target.value); $("f-tipo").onchange = e => set("tipo", e.target.value);
  let t; $("f-q").oninput = e => { clearTimeout(t); t = setTimeout(() => { set("q", e.target.value); const i = $("f-q"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
}

// Calendario del mes (Futuro): días pasados con lo real, futuros con lo previsto y el saldo al cerrar el día
function htmlCalendario(sel){
  const [yy, mm] = ESTADO.mesCal.split("-").map(Number), primero = new Date(yy, mm - 1, 1), ultimo = new Date(yy, mm, 0);
  const todas = varias(sel), conBanco = todas, desde = todas ? new Date(Math.min(...selCuentas(sel).filter(c => c.base).map(c => +c.base))) : (cuentaDe(sel).base || BASE);
  const p = prevision(Math.max(30, entre(BASE, ultimo) + 1), null, sel), limite = 0, porDia = {};
  for (const m of movsDe(sel)) (porDia[m.fecha] ||= {real: [], prev: []}).real.push(m);
  for (const e of p.ev) (porDia[iso(e.fecha)] ||= {real: [], prev: []}).prev.push(e);
  let h = `<div class="cal-cab"><button type="button" data-cal="-1" aria-label="Mes anterior">‹</button><h3>${nombreMes(ESTADO.mesCal)}</h3><button type="button" data-cal="1" aria-label="Mes siguiente">›</button><button type="button" data-cal="hoy">Hoy</button></div>`;
  h += `<div class="cal">` + ["lun","mar","mié","jue","vie","sáb","dom"].map(d => `<div class="dsem">${d}</div>`).join("");
  const desfase = (primero.getDay() + 6) % 7;
  for (let i = 0; i < desfase; i++) h += `<div class="dia fuera" aria-hidden="true"></div>`;
  for (let d = 1; d <= ultimo.getDate(); d++){
    const f = new Date(yy, mm - 1, d), k = iso(f), x = porDia[k] || {real: [], prev: []};
    const pasado = f <= desde, cls = ["dia"]; if (pasado) cls.push("pasado"); if (k === iso(HOY)) cls.push("hoy"); if (ESTADO.diaSel === k) cls.push("sel");
    const conImp = x.prev.filter(e => e.importe != null && e.saldo != null), saldoDia = conImp.length ? conImp[conImp.length - 1].saldo : null;
    if (!pasado && saldoDia != null && saldoDia < limite && conImp.some(e => e.importe < 0)) cls.push("critico");
    let items = "";
    if (pasado){
      const corr = x.real.filter(m => m.tipo === "ingreso" || m.tipo === "gasto");
      const ent = r2(corr.filter(m => m.importe > 0).reduce((a, m) => a + m.importe, 0)), sal = r2(-corr.filter(m => m.importe < 0).reduce((a, m) => a + m.importe, 0));
      if (ent) items += `<span class="it ing num">+${eur0(ent)}</span>`;
      if (sal) items += `<span class="it real num">−${eur0(sal)}</span>`;
    } else {
      for (const e of x.prev.slice(0, 3)) items += `<span class="it ${e.certeza === "sin_importe" ? "sin" : e.certeza === "aviso" ? "ven" : e.importe > 0 ? "ing" : ""}" title="${esc(e.concepto)}">${e.neutro ? "↔ " : e.importe == null ? (e.certeza === "aviso" ? "◇ " : "? ") : (e.importe > 0 ? "+" : "−") + eur0(Math.abs(e.importe)) + " "}${esc(e.concepto)}</span>`;
      if (x.prev.length > 3) items += `<span class="it mas">+${x.prev.length - 3} más</span>`;
    }
    const pt = col => `<span class="punto" style="background:var(--${col})"></span>`;
    const puntos = pasado ? (x.real.some(m => m.tipo === "ingreso") ? pt("bien") : "") + (x.real.some(m => m.tipo === "gasto") ? pt("tinta-3") : "")
      : x.prev.map(e => pt(e.certeza === "sin_importe" ? (e.clase === "ingreso" ? "bien" : "critico") : e.certeza === "aviso" ? "aviso" : e.neutro ? "oro" : e.importe > 0 ? "bien" : "tinta-3")).join("");
    h += `<button type="button" class="${cls.join(" ")}" data-dia="${k}" aria-label="${esc(larga(f))}"><span class="nd num">${d}</span>${items}<span>${puntos}</span>${!pasado && saldoDia != null ? `<span class="neto num ${saldoDia < 0 ? "mal" : ""}">${eur0(saldoDia)}</span>` : ""}</button>`;
  }
  for (let i = (desfase + ultimo.getDate()) % 7; i && i < 7; i++) h += `<div class="dia fuera" aria-hidden="true"></div>`;
  h += `</div><div class="leyenda-cal"><span><i class="punto" style="background:var(--bien)"></i>entra</span><span><i class="punto" style="background:var(--tinta-3)"></i>sale</span><span><i class="punto" style="background:var(--critico)"></i>sin importe</span><span><i class="punto" style="background:var(--aviso)"></i>aviso</span><span><span class="muestra"></span>${limite ? "bajo el colchón" : "en negativo"}</span><span>Cifra de abajo: saldo al cerrar el día</span></div>`;
  let det = `<p class="sub">Toca un día para ver el detalle.</p>`;
  if (ESTADO.diaSel){
    const f = leer(ESTADO.diaSel), x = porDia[ESTADO.diaSel] || {real: [], prev: []}, de = q => conBanco && q ? punto(cuentaDe(q)) + esc(cuentaDe(q).nombre) + " · " : "";
    const filas = x.real.map(m => `<li><span class="nom">${esc(m.claro)}</span><span class="val num ${m.importe > 0 ? "positivo" : ""}">${eur(m.importe, true)}</span><span class="det">${de(m.cuenta)}Real · ${esc(CAT[m.cat].nombre)}</span></li>`).join("")
      + x.prev.map(e => `<li><span class="nom">${esc(e.concepto.replace(/ \([^()]*\)/g, ""))}</span><span class="val num ${e.certeza === "sin_importe" && e.clase !== "ingreso" ? "mal" : ""}">${e.neutro ? eur(e.mueve) : e.importe == null ? (e.certeza === "aviso" ? "—" : "¿?") : eur(e.importe, true)}</span><span class="det">${de(e.cuenta)}${e.clase === "traspaso" ? "Entre tus cuentas" : cert(e.certeza)}</span></li>`).join("");
    det = `<p class="sub"><b>${cap(larga(f))}</b></p><ul class="lista">${filas || `<li><span class="det">Sin movimientos.</span></li>`}</ul>`;
  }
  return `<div class="dos"><div class="bloque">${h}</div><div class="bloque"><h3>Detalle del día</h3>${det}</div></div>`;
}

// FUTURO: ¿llego?, la previsión, el calendario y todo lo que se repite o vence.
function vistaFuturo(el){
  const sel = SEL(), todas = varias(sel), c = todas ? null : cuentaDe(sel), H = ESTADO.horizonte, conBanco = todas;
  const p = prevision(H, null, sel), P = planTraspasos(H), largo = prevision(400, null, sel);
  // En el conjunto, debajo del total va la línea de cada cuenta con saldo
  const otras = todas ? selCuentas(sel).filter(q => q.saldo != null).map(q => ({c: q, p: prevision(H, null, q.id)})) : null;
  const colchon = sel === "todas" || !MULTI, opc = {color: c ? c.col : null, relleno: c ? c.suave : null, otras, colchon};
  let lista = "", mesAnt = "";
  // v16: Futuro más corto. A la vista, el próximo mes y siempre hasta el primer día en que una cuenta se queda corta; el resto, con un botón
  const mios = P ? P.traspasos.map((t, i) => ({t, i})).filter(({t}) => selCuentas(sel).some(q => q.id === t.de || q.id === t.a)) : [];
  const hastaF = mios.slice(0, 1).reduce((d, {t}) => t.hueco_fecha > d ? t.hueco_fecha : d, sumar(HOY > BASE ? HOY : BASE, 31));
  const todos = p.ev.filter(e => e.certeza !== "aviso" || e.fecha >= HOY), evs = ESTADO.verFuturo ? todos : todos.filter(e => e.fecha <= hastaF);   // un recordatorio pasado ya está en «No olvides» de Inicio
  // Los traspasos propuestos, en su día, marcados como propuesta: no cambian ningún saldo de la lista
  const prop = juntarTarde(mios).map(({t, i}) => ({t, i, fecha: fechaHacer(t)})).sort((a, b) => a.fecha - b.fecha), propuestos = d => { let x = ""; while (prop.length && prop[0].fecha <= d){ const q = prop.shift(), k = ym(q.fecha); if (k !== mesAnt){ x += `<li class="mes-sep">${nombreMes(k)}</li>`; mesAnt = k; }
    const sale = !todas && c.id === q.t.de; x += `<li class="mov prop tap" data-traspaso="${H}|${q.i}" tabindex="0" role="button"><span class="fd"><b>${q.fecha.getDate()}</b>${MESES[q.fecha.getMonth()]}</span><span class="mi" aria-hidden="true">↔</span><span class="mc"><span class="mn">${todas ? `De ${esc(cuentaDe(q.t.de).nombre)} a ${esc(cuentaDe(q.t.a).nombre)}` : sale ? "Pasa a " + esc(cuentaDe(q.t.a).nombre) : "Recibe de " + esc(cuentaDe(q.t.de).nombre)}</span><span class="ms">Propuesta · no está en los saldos</span></span><span class="mv"><b class="num">${eur(q.t.importe)}</b></span></li>`; } return x; };
  for (const e of evs){ lista += propuestos(e.fecha); const k = ym(e.fecha); if (k !== mesAnt){ lista += `<li class="mes-sep">${nombreMes(k)}</li>`; mesAnt = k; } lista += tocable(filaMov(e, true, conBanco), e); }
  lista += propuestos(ESTADO.verFuturo ? p.fin : hastaF);
  const masF = todos.length > evs.length ? `<button class="enlace" type="button" data-verfuturo style="margin-top:10px">Ver los ${todos.length} movimientos previstos</button>` : "";
  const pend = C.pendientes.filter(x => enSel(x, sel)), venc = C.vencimientos.filter(x => enSel(x, sel)), fijos = listaFijos(sel, largo);
  const bancoDe = x => conBanco ? punto(cuentaDe(idCuenta(x))) + esc(cuentaDe(idCuenta(x)).nombre) + " · " : "";
  el.innerHTML = `
    <div class="controles">${selectorHorizonte()}</div>
    ${queHacer(sel, H, 6)}
    ${p.min ? `<figure class="grafico"><div class="tit">Saldo previsto en ${esc(nomSel(sel))}</div>${leyendaSaldo(opc)}<div class="hueco"></div></figure>` : vacio(`Falta el saldo de ${esc(c ? c.nombre : "la cuenta")}`, "Dile al agente cuánto hay y a qué fecha, o pásale el extracto, y aquí saldrá la previsión.")}
    ${todas ? `<details class="metodo"><summary>Cuenta a cuenta · ${H} días</summary><div class="envuelve" style="margin-top:6px">${tablaSuma(sel, H)}</div></details>` : ""}
    <div class="fila-tit"><span style="font-weight:800;font-size:18px">Lo que viene</span>${seg("modo", {lista: "Lista", calendario: "Calendario"}, ESTADO.futuro)}</div>
    ${ESTADO.futuro === "calendario" ? htmlCalendario(sel) : `<div class="bloque"><ul class="movs">${lista || `<li class="sub">Nada previsto en ${H} días.</li>`}</ul>${masF}
      <p class="nota">La cifra pequeña es el saldo ${conBanco ? "de todas ellas juntas" : ""} después de cada movimiento. Lo que lleva «¿?» no cuenta.</p></div>`}
    <details class="metodo"><summary>Lo fijo de cada mes, pendientes y vencimientos</summary><div class="dos" style="margin-top:10px">
      <div class="bloque"><h3>Cada mes</h3>${fijos ? `<ul class="movs">${fijos}</ul>` : `<p class="sub">Nada fijo todavía.</p>`}</div>
      <div class="pila">
        <div class="bloque"><h3>Pagos y cobros pendientes</h3>${pend.length ? `<ul class="movs">
          ${pend.map(x => { const cobro = x.clase === "cobro", base = cuentaDe(idCuenta(x)).base || BASE;
            return `<li class="mov ${x.importe == null ? "sin" : cobro ? "ing" : "ven"}"><span class="mi" aria-hidden="true">${x.importe == null ? "?" : cobro ? "↑" : "!"}</span><span class="mc"><span class="mn">${esc(x.nombre)}</span><span class="ms">${bancoDe(x)}${x.fecha ? (leer(x.fecha) <= base ? "Venció el " + corta(leer(x.fecha)) + (cobro ? "" : " · reservado ya") : (cobro ? "Se espera el " : "Vence el ") + corta(leer(x.fecha))) : "Sin fecha"}${x.importe == null ? (cobro ? " · no se suma" : " · no se resta") : ""}</span></span><span class="mv"><b class="num ${x.importe == null ? "mal" : cobro ? "positivo" : ""}">${x.importe == null ? "¿?" : eur(cobro ? x.importe : -x.importe, cobro)}</b></span></li>`; }).join("")}
        </ul>` : `<p class="sub">Nada pendiente${c ? " en " + esc(c.nombre) : ""}.</p>`}</div>
        <div class="bloque"><h3>Vencimientos y renovaciones</h3>${venc.length ? `<ul class="movs">
          ${venc.slice().sort((a, b) => (a.fecha || "9") < (b.fecha || "9") ? -1 : 1).map(x => { const d = x.fecha ? leer(x.fecha) : null, rev = d && x.aviso_dias ? sumar(d, -x.aviso_dias) : null;
            return `<li class="mov ${x.es_cargo ? "gas" : "ven"}"><span class="fd">${d ? `<b>${d.getDate()}</b>${MESES[d.getMonth()]} ${String(d.getFullYear()).slice(2)}` : "—"}</span><span class="mi" aria-hidden="true">${x.es_cargo ? "↓" : "◇"}</span><span class="mc"><span class="mn">${esc(x.nombre.replace(/^Renovación del /, "Renovación "))}</span><span class="ms">${rev ? "Revisar desde el " + corta(rev) + "/" + String(rev.getFullYear()).slice(2) : ""}${x.entidad ? (rev ? " · " : "") + esc(x.entidad) : ""}${x.es_cargo && x.certeza ? ETQ[x.certeza] : ""}</span></span><span class="mv"><b class="num">${x.importe != null ? eur(-x.importe) : x.es_cargo ? "¿?" : ""}</b></span></li>`; }).join("")}
        </ul>` : `<p class="sub">Ninguno${c ? " en " + esc(c.nombre) : ""}.</p>`}</div>
      </div>
    </div></details>`;
  if (p.min) graficoSaldo(el.querySelector(".hueco"), p, opc);
}

/* =========================================================
   HERRAMIENTAS
   ========================================================= */
const enDesarrollo = (t, x) => `<div class="desarrollo"><span class="ic">${icono("herramientas")}</span><div><b>${t}</b><p>${x}</p></div></div>`;
const proximo = (t, x) => `<div class="proximo"><span class="chip oro">En desarrollo</span><b>${t}</b><p>${x}</p></div>`;

/* ---------- Ventajas de Ibercaja (v12, congreso del 04/12/2026) ----------
   Lee config.sugerencias. Son recomendaciones: no se suman ni se restan en ningún cálculo. Decide Alberto. */
const GRUPOS_SUG = [["decide", "Decide pronto", "rojo"], ["ahora", "Haz ya", "verde"], ["despues", "Más adelante", "oro"], ["info", "Para saber", ""], ["no", "Descartado", ""]];
function bloqueVentajas(){
  const S = C.sugerencias; if (!S || !(S.items || []).length) return "";
  const fila = x => { const d = x.fecha ? leer(x.fecha) : null, pasada = d && d < HOY;
    return `<details class="sug-d ${x.grupo === "no" ? "no" : ""}"><summary><b>${esc(x.titulo)}</b><span class="c num">${esc(x.cifra || "")}</span><span class="chev" aria-hidden="true">›</span>${x.accion ? `<small class="${pasada ? "ojo" : ""}">${pasada ? `Plazo pasado (${corta(d)})` : esc(x.accion)}</small>` : ""}</summary>
      <p>${x.etiqueta ? `<b>${esc(x.etiqueta)}.</b> ` : ""}${esc(x.texto)}${x.detalle_cifra ? ` <span class="tenue">(${esc(x.detalle_cifra)})</span>` : ""}</p></details>`; };
  const grupos = GRUPOS_SUG.map(([g, n, col]) => { const l = S.items.filter(x => x.grupo === g); return l.length ? `<div class="sug-g"><h4>${n} <span class="chip ${col}">${l.length}</span></h4>${l.map(fila).join("")}</div>` : ""; }).join("");
  const rrhh = (S.preguntar_rrhh || []).length ? `<details class="mas"><summary>Qué preguntar a RRHH (${S.preguntar_rrhh.length})</summary><ul class="sug-rrhh">${S.preguntar_rrhh.map(q => `<li>${esc(q)}</li>`).join("")}</ul></details>` : "";
  return `<div class="bloque"><h3>${esc(S.titulo || "Sugerencias")} <span class="chip oro">Recomendación</span></h3>${grupos}${rrhh}<p class="nota">${esc(sinRutas(S.origen))}</p></div>`;
}

function vistaFinanciacion(el){
  const fm = fijosMensuales(), lim = C.reglas.tasa_esfuerzo_max_pct, hip = deudaDe("hipoteca"), piso = C.bienes.find(b => b.id === "piso");
  const nom = hayNomina(), end = fm.ing && nom ? fm.deuda / fm.ing * 100 : null, libre = nom ? r2(fm.ing * lim / 100 - fm.deuda) : null;
  const bh = hip ? baseDeuda(hip) : BASE, f = hip && hip.cuadro ? filaCuadro(hip, bh) : null, viva = hip ? pendienteDe(hip) : 0;
  const sig = hip && hip.cuadro ? hip.cuadro.filter(x => leer(x.fecha) > bh).slice(0, 12) : [];
  const intAnio = r2(sig.reduce((a, x) => a + x.intereses, 0)), capAnio = r2(sig.reduce((a, x) => a + x.amortizacion, 0));
  const viv = C.fijos.filter(x => ["hipoteca", "comunidad"].includes(x.id) && x.importe != null).reduce((a, x) => a + x.importe, 0);
  const ratios = [
    {n: "Tasa de esfuerzo", v: end, lim, f: "Cuotas de deuda ÷ ingresos fijos"},
    {n: "Vivienda sobre ingresos", v: fm.ing && nom ? viv / fm.ing * 100 : null, lim, f: "Hipoteca + comunidad ÷ ingresos fijos"},
    {n: "LTV del piso", v: hip && piso ? viva / piso.valor * 100 : null, lim: 80, f: "Hipoteca pendiente ÷ precio de compra"},
  ];
  if (!hip){ el.innerHTML = bloqueVentajas() + enDesarrollo("Financiación · en desarrollo", "Aquí irán tus ratios y la hipoteca.") + vacio("Sin hipoteca en los datos", "Cuando haya una deuda con cuadro de amortización, aquí verás las cuotas."); return; }
  el.innerHTML = `
    ${bloqueVentajas()}
    <div class="cifras">
      <div class="tile ${end > lim ? "alerta" : ""}"><div class="n">Tasa de esfuerzo</div><div class="v num ${end > lim ? "mal" : ""}">${pct(end)}</div><div class="d">${nom ? `Límite ${lim} %` : SIN_NOMINA}</div></div>
      <div class="tile"><div class="n">Cuota libre hasta el ${lim} %</div><div class="v num ${libre < 0 ? "mal" : ""}">${libre == null ? "—" : eur0(libre) + `<span class="tenue" style="font-size:14px">/mes</span>`}</div><div class="d">${nom ? "Con tus ingresos fijos de hoy" : SIN_NOMINA}</div></div>
      <div class="tile"><div class="n">Hipoteca pendiente</div><div class="v num">${eur0(viva)}</div><div class="d">${f ? "Tras la cuota del " + corta(leer(f.fecha)) : ""}</div></div>
      <div class="tile"><div class="n">Próximos 12 meses</div><div class="v num">${eur0(intAnio)}</div><div class="d">de intereses · ${eur0(capAnio)} de capital</div></div>
    </div>
    <div class="dos">
      <div class="bloque"><h3>Hipoteca: próximas cuotas <span class="chip">Tipo ${String(hip.tipo_pct).replace(".", ",")} %${C.fijos.some(f => f.cuadro === hip.id && f.certeza === "por_confirmar") ? " · por confirmar" : ""}</span></h3>
        <div class="envuelve"><table><thead><tr><th>Fecha</th><th class="der">Cuota</th><th class="der">Capital</th><th class="der">Intereses</th><th class="der">Pendiente</th></tr></thead><tbody>
        ${sig.map(x => `<tr><td class="num">${corta(leer(x.fecha))}/${x.fecha.slice(2, 4)}</td><td class="der num"><b>${eur(x.cuota)}</b></td><td class="der num">${eur0(x.amortizacion)}</td><td class="der num tenue">${eur0(x.intereses)}</td><td class="der num">${eur0(x.pendiente)}</td></tr>`).join("")}
        </tbody></table></div><p class="nota">${esc(breve(hip.fuente))}${C.fijos.some(f => f.cuadro === hip.id && f.cuadro_vigente === false) ? ". Ojo: es el cuadro de empleado; desde el 15/12 la cuota cambia y aún no está comunicada. La previsión usa la última cuota real" : ""}</p></div>
      <div class="pila">
        <div class="bloque"><h3>Tus ratios</h3>${ratios.map(medidorRatio).join("")}</div>
      </div>
    </div>`;
}

/* ---------- ¿Puedo comprarlo? (validador de compras) ----------
   Tres respuestas con las reglas de contexto/05: ¿puedo pagarlo?, ¿es buena decisión? y ¿qué pasa con mi patrimonio?
   La compra es siempre una Hipótesis: solo existe en esta pestaña y nunca entra en datos/. */
const REGLAS_COMPRA = {margen_min_tras_cuota: 300, dias_compromisos: 90, dias_horizonte: 90}; // provisionales [DECIDIR] (contexto/05: F4 y F6)
const aNum = s => { s = String(s ?? "").trim().replace(/\s|€/g, ""); if (!s) return null; if (s.includes(",")) s = s.replace(/\./g, "").replace(",", "."); const v = parseFloat(s); return isFinite(v) ? v : null; };
const FORMAS = {cuenta: "Cuenta", tarjeta: "Tarjeta", financiado: "Financiado"};
const TIPOS = {consumo: ["Consumo", "ropa, viaje, móvil"], valor: ["Conserva valor", "oro, reloj, arte"], renta: ["Da ingresos", "alquiler, negocio"]};
// Compras miradas: en Claude se guardan en tu cuenta (window.claude); en el iPhone, en el propio teléfono
let COMPRAS = (() => { try { return JSON.parse(localStorage.getItem("compras-evaluadas") || "[]"); } catch(e) { return []; } })(), NUBE = null;
const leerCompras = () => COMPRAS;
function anadirCompra(x){
  x = {...x, ts: Date.now()};
  if (NUBE){ NUBE.doc(String(x.ts)).set(x).catch(() => {}); return; }
  COMPRAS = [x, ...COMPRAS].slice(0, 30); try { localStorage.setItem("compras-evaluadas", JSON.stringify(COMPRAS)); } catch(e) {}
}
function quitarCompra(i){
  const x = COMPRAS[i]; if (!x) return;
  if (NUBE && x._id){ NUBE.doc(x._id).delete().catch(() => {}); return; }
  COMPRAS = COMPRAS.filter((_, k) => k !== i); try { localStorage.setItem("compras-evaluadas", JSON.stringify(COMPRAS)); } catch(e) {}
}
(async () => {
  if (!window.claude || !window.claude.use) return;
  try {
    const db = await window.claude.use("db"), user = await window.claude.use("user");
    const uid = user ? await user.id() : null; if (!db || !uid) return;
    NUBE = db.collection("data/users/" + uid + "/compras");
    NUBE.orderBy("ts", "desc").limit(50).onSnapshot(s => {
      COMPRAS = s.docs.map(d => ({...d.data(), _id: d.id}));
      if (ACTUAL === "comprar" && !(document.activeElement && document.activeElement.matches("input"))) pintar();
    }, () => { NUBE = null; });
  } catch(e) { NUBE = null; }
})();

function eventosCompra(c, d){
  const nombre = c.que || "Compra", imp = aNum(c.importe) || 0, ev = [];
  if (c.forma === "tarjeta"){
    const cargo = new Date(d.getFullYear(), d.getMonth() + 1, C.tarjetas.dia_cargo);
    ev.push({fecha: cargo, concepto: nombre + " (tarjeta)", importe: -imp, clase: "gasto"});
  } else if (c.forma === "financiado"){
    const ent = aNum(c.entrada) || 0, cuota = aNum(c.cuota) || 0, n = Math.max(0, Math.round(aNum(c.plazo) || 0));
    if (ent) ev.push({fecha: d, concepto: nombre + " (entrada)", importe: -ent, clase: "gasto"});
    for (let k = 1; k <= n; k++) ev.push({fecha: new Date(d.getFullYear(), d.getMonth() + k, Math.min(d.getDate(), 28)), concepto: nombre + ` (cuota ${k}/${n})`, importe: -cuota, clase: "gasto"});
  } else ev.push({fecha: d, concepto: nombre, importe: -imp, clase: "gasto"});
  // Si da ingresos: entran cada mes desde el mes siguiente (Hipótesis del usuario)
  const ing = c.tipo === "renta" ? aNum(c.ingreso) : null;
  if (ing) for (let k = 1; k <= 24; k++) ev.push({fecha: laborable(new Date(d.getFullYear(), d.getMonth() + k, Math.min(d.getDate(), 28))), concepto: nombre + " (ingreso)", importe: ing, clase: "ingreso"});
  return ev;
}

function evaluarCompra(c, fechaForzada){
  let d = fechaForzada || (c.fecha ? leer(c.fecha) : sumar(BASE, 1));
  if (d <= BASE) d = sumar(BASE, 1);
  const ev = eventosCompra(c, d), fm = fijosMensuales(), colchon = COLCHON_BASE();
  const gastos = ev.filter(e => e.importe < 0), finEv = gastos.reduce((a, e) => e.fecha > a ? e.fecha : a, d);
  const dias = Math.min(400, Math.max(entre(BASE, sumar(d, REGLAS_COMPRA.dias_horizonte)), entre(BASE, finEv) + 1, ESTADO.horizonte));
  const sin = prevision(dias), con = prevision(dias, ev);
  const imp = aNum(c.importe) || 0, fin = c.forma === "financiado";
  const cuota = fin ? (aNum(c.cuota) || 0) : 0, plazo = Math.round(aNum(c.plazo) || 0), entrada = aNum(c.entrada) || 0;
  const ingreso = c.tipo === "renta" ? (aNum(c.ingreso) || 0) : 0, inversion = c.tipo !== "consumo";
  const reventa = inversion ? aNum(c.reventa) : 0;
  // 1 · ¿Puedo pagarlo?
  const tj = con.sin.find(e => e.origen === "tarjeta" && e.fecha >= d) || con.sin[0];
  const r1 = {ok: con.min.saldo >= 0, cifra: con.min.saldo, fecha: con.min.fecha, antes: sin.min.saldo, tope: tj ? tj.tope : null, tjFecha: tj ? tj.fecha : null};
  // 2 · ¿Es buena decisión?
  const r2_ = [];
  r2_.push({n: "Colchón intacto", ok: con.min.saldo >= colchon, c: eur0(con.min.saldo) + " / " + eur0(colchon), yaFallaba: sin.min.saldo < colchon});
  const limC = sumar(d, REGLAS_COMPRA.dias_compromisos);
  const comp = C.pendientes.filter(x => x.clase !== "cobro" && x.importe != null && x.fecha && leer(x.fecha) <= limC);
  r2_.push({n: "Sin pagos grandes en 3 meses", ok: !comp.length, c: comp.length ? eur0(comp.reduce((a, x) => a + x.importe, 0)) + " pendientes" : "Ninguno", yaFallaba: !!comp.length});
  const cerr = resumenMeses().filter(m => m.completo).pop();
  if (cerr) r2_.push({n: "Último mes en positivo", ok: cerr.ahorro > 0, c: cap(MESES[+cerr.k.slice(5) - 1]) + " " + eur0(cerr.ahorro), yaFallaba: cerr.ahorro <= 0});
  if (fin){
    const end = fm.ing ? (fm.deuda + cuota) / fm.ing * 100 : null, lim = C.reglas.tasa_esfuerzo_max_pct;
    r2_.push({n: "Endeudamiento ≤ " + lim + " %", ok: end != null && end <= lim, c: pct(end)});
    const mg = r2(fm.ing + ingreso - fm.gas - cuota);
    r2_.push({n: "Margen tras la cuota ≥ " + eur0(REGLAS_COMPRA.margen_min_tras_cuota), ok: mg >= REGLAS_COMPRA.margen_min_tras_cuota, c: eur0(mg) + "/mes"});
  }
  if (inversion){
    const pasoActual = escaleraExcedente(sin).actual; // índice del primer paso sin completar (contexto/05)
    r2_.push({n: "Invertir con los pasos 1–4 hechos", ok: pasoActual >= 4, c: pasoActual >= 4 ? "Sí" : "Toca el paso " + (pasoActual + 1), yaFallaba: pasoActual < 4});
  }
  const fallan = r2_.filter(x => !x.ok);
  const v2 = !r1.ok ? {cls: "no", t: "No", sub: "Te deja en negativo"}
    : !fallan.length ? {cls: "si", t: "Sí", sub: "Encaja en tus reglas"}
    : fallan.every(x => x.yaFallaba) ? {cls: "medio", t: "Ahora no", sub: "Ya ibas justo sin la compra: es cuestión de momento"}
    : {cls: "no", t: "No", sub: "Rompe tus reglas"};
  // 3 · Patrimonio
  const coste = fin ? r2(entrada + cuota * plazo) : imp;
  const conservas = c.tipo === "consumo" ? 0 : reventa;
  const efecto = conservas == null ? null : r2(conservas - coste);
  const p3 = {coste, conservas, efecto, extraFin: fin && imp ? r2(coste - imp) : null, ingreso, recuperas: ingreso > 0 ? Math.ceil((coste - (conservas || 0)) / ingreso) : null, perdidaVenta: inversion && reventa != null ? r2(imp - reventa) : null, resultadoMes: r2(ingreso - cuota)};
  return {d, ev, sin, con, r1, r2: r2_, v2, p3, dias};
}

// Primer día (hasta 180) en que la compra deja el colchón entero; si no, el primero en que no quedas en negativo
function mejorFecha(c){
  let sinNeg = null;
  for (let k = Math.max(1, entre(BASE, HOY)); k <= 180; k++){   // v19: de hoy en adelante
    const d = sumar(BASE, k), r = evaluarCompra(c, d);
    if (r.con.min.saldo >= COLCHON_BASE()) return {d, sinNeg};
    if (!sinNeg && r.con.min.saldo >= 0) sinNeg = d;
  }
  return {d: null, sinNeg};
}

function vistaComprar(el){
  const c = ESTADO.compra, lista = leerCompras();
  const valido = aNum(c.importe) > 0 && (c.forma !== "financiado" || (aNum(c.cuota) > 0 && aNum(c.plazo) > 0));
  const r = ESTADO.evaluada && valido ? evaluarCompra(c) : null;
  const mf = r ? mejorFecha(c) : null;
  const segC = (k, obj, sel) => `<span class="segmentos" role="group">${Object.entries(obj).map(([v, n]) => `<button type="button" data-${k}="${v}" aria-pressed="${sel === v}">${Array.isArray(n) ? n[0] : n}</button>`).join("")}</span>`;
  const p3 = r && r.p3;
  el.innerHTML = `<p class="sub" style="margin:0">Tus datos reales y tus reglas. La compra es una ${cert("hipotesis")}: no cambia tus datos.${MULTI ? " Se mira con el dinero de todas tus cuentas juntas." : ""}</p>
    <div class="bloque">
      <div class="form-compra">
        <label class="ancho">Qué<input type="text" id="c-que" value="${esc(c.que)}" placeholder="Ruedas, reloj, viaje…"></label>
        <label>Precio (€)<input type="text" inputmode="decimal" id="c-importe" value="${esc(c.importe)}" placeholder="0,00"></label>
        <label>Cuándo<input type="date" id="c-fecha" value="${esc(c.fecha)}" min="${iso(HOY > BASE ? HOY : sumar(BASE, 1))}"></label>
        <div class="campo ancho"><span>Qué tipo de compra es <span class="tenue" style="font-weight:500">· ${TIPOS[c.tipo][1]}</span></span>${segC("tipo", TIPOS, c.tipo)}</div>
        <div class="campo ancho"><span>Cómo la pagas</span>${segC("forma", FORMAS, c.forma)}</div>
        ${c.tipo !== "consumo" ? `<label>Valor si lo vendieras (€)<input type="text" inputmode="decimal" id="c-reventa" value="${esc(c.reventa)}" placeholder="Lo que te darían"></label>` : ""}
        ${c.tipo === "renta" ? `<label>Ingreso al mes (€)<input type="text" inputmode="decimal" id="c-ingreso" value="${esc(c.ingreso)}" placeholder="0,00"></label>` : ""}
        ${c.forma === "financiado" ? `<label>Cuota / mes (€)<input type="text" inputmode="decimal" id="c-cuota" value="${esc(c.cuota)}" placeholder="0,00"></label>
          <label>Nº cuotas<input type="number" min="1" id="c-plazo" value="${esc(c.plazo)}" placeholder="12"></label>
          <label>Entrada (€)<input type="text" inputmode="decimal" id="c-entrada" value="${esc(c.entrada)}" placeholder="0"></label>` : ""}
        <div class="botones"><button class="boton" type="button" data-evaluar>Evaluar</button>${r ? `<button class="boton sec" type="button" data-guardar>Guardar</button>` : ""}</div>
      </div>
      ${ESTADO.evaluada && !valido ? `<p class="sub mal" style="margin-top:12px">Falta el precio${c.forma === "financiado" ? ", la cuota o el nº de cuotas" : ""}.</p>` : ""}
    </div>
    ${r ? `
    <div class="tres">
      <div class="resp ${r.r1.ok ? "si" : "no"}"><div class="preg">¿Puedo pagarlo?</div><div class="ans">${r.r1.ok ? "Sí" : "No"}</div>
        <div class="kv"><span>Día más justo</span><b class="num ${r.r1.cifra < 0 ? "mal" : ""}">${eur0(r.r1.cifra)}</b></div>
        <div class="kv"><span>Sin la compra</span><b class="num tenue">${eur0(r.r1.antes)}</b></div>
        ${r.r1.tjFecha ? `<div class="kv"><span>Tope tarjetas ${corta(r.r1.tjFecha)}</span><b class="num ${r.r1.tope < 0 ? "mal" : "ojo"}">${r.r1.tope < 0 ? "Sin margen" : eur0(r.r1.tope)}</b></div>` : ""}</div>
      <div class="resp ${r.v2.cls}"><div class="preg">¿Es buena decisión?</div><div class="ans">${r.v2.t}</div><p class="sub" style="margin:0 0 4px">${r.v2.sub}</p>
        <ul class="checks">${r.r2.map(x => `<li class="${x.ok ? "" : "f"}"><span class="m" aria-hidden="true">${x.ok ? "✓" : "✕"}</span><span>${esc(x.n)}</span><span class="c num ${x.ok ? "bien" : "mal"}">${esc(x.c)}</span></li>`).join("")}</ul></div>
      <div class="resp ${p3.efecto == null ? "" : p3.efecto >= 0 ? "si" : c.tipo === "consumo" ? "" : "no"}"><div class="preg">¿Y tu patrimonio?</div>
        <div class="ans num ${p3.efecto == null ? "tenue" : p3.efecto >= 0 ? "bien" : "mal"}">${p3.efecto == null ? "¿?" : eur0(p3.efecto)}</div>
        <p class="sub" style="margin:0 0 4px">${c.tipo === "consumo" ? "Es gasto: el dinero no vuelve" : p3.conservas == null ? "Pon el valor de reventa" : p3.efecto >= 0 ? "Conservas el valor" : "Pierdes valor al comprar"}</p>
        <div class="kv"><span>Te cuesta</span><b class="num">${eur0(p3.coste)}</b></div>
        ${c.tipo !== "consumo" ? `<div class="kv"><span>Valor que conservas</span><b class="num">${p3.conservas == null ? "—" : eur0(p3.conservas)}</b></div>` : ""}
        ${p3.extraFin ? `<div class="kv"><span>Intereses / extra</span><b class="num mal">${eur0(p3.extraFin)}</b></div>` : ""}
        ${p3.ingreso ? `<div class="kv"><span>Ingreso al mes</span><b class="num bien">${eur(p3.ingreso, true)}</b></div><div class="kv"><span>Lo recuperas en</span><b class="num">${p3.recuperas > 0 ? plural(p3.recuperas, "mes", "meses") : "—"}</b></div>` : ""}
        ${c.tipo !== "consumo" ? `<p class="nota">Aunque sea inversión, el dinero sale de la cuenta: cuenta igual para el colchón.</p>` : ""}</div>
    </div>
    <div class="dos">
      <figure class="grafico"><div class="tit">Tu saldo con y sin la compra</div>${leyendaSaldo({comparar: true, colchon: true})}<div class="hueco"></div></figure>
      <div class="bloque"><h3>Mejor momento</h3>
        ${mf.d ? `<p class="gran bien">${corta(mf.d)}</p><p class="sub">Primer día con el colchón intacto.</p>`
        : mf.sinNeg ? `<p class="gran ojo">${corta(mf.sinNeg)}</p><p class="sub">Primer día sin quedar en negativo. Con colchón intacto: ninguno en 180 días.</p>`
        : `<p class="gran mal">Ninguno</p><p class="sub">En 180 días te deja en negativo siempre.</p>`}
        <p class="nota">Sin tarjetas ni día a día.</p></div>
    </div>` : ""}
    <div class="bloque"><h3>Compras miradas <span class="tenue" style="font-size:13px;font-weight:600">${NUBE ? "guardadas en tu cuenta" : "en este navegador"}</span></h3>${lista.length ? `<ul class="movs">
      ${lista.map((x, i) => `<li class="mov ${x.r1 ? "ing" : "sin"}"><span class="mi" aria-hidden="true">${x.r1 ? "✓" : "✕"}</span><span class="mc"><span class="mn">${esc(x.que || "Compra")}</span><span class="ms">${TIPOS[x.tipo || "consumo"][0]} · ${FORMAS[x.forma] || ""} · ${esc(x.r2)}</span></span><span class="mv"><b class="num">${eur(aNum(x.importe))}</b><span><button class="enlace" type="button" data-cargar="${i}">Ver</button> · <button class="enlace" type="button" data-quitar="${i}" style="color:var(--critico)">Quitar</button></span></span></li>`).join("")}
      </ul>` : `<p class="sub">Ninguna todavía.</p>`}</div>
    <details class="metodo"><summary>Cómo decide</summary><ul>
      <li><b>¿Puedo pagarlo?</b> El saldo previsto no baja de 0 (hasta ${REGLAS_COMPRA.dias_horizonte} días después o la última cuota).</li>
      <li><b>¿Es buena decisión?</b> Tus reglas: colchón base (${eur(COLCHON_BASE())}) intacto, sin pagos comprometidos en ${REGLAS_COMPRA.dias_compromisos} días y último mes en positivo. Financiado: endeudamiento ≤ ${C.reglas.tasa_esfuerzo_max_pct} % y margen ≥ ${eur(REGLAS_COMPRA.margen_min_tras_cuota)} (provisional). Inversión: solo con los pasos 1–4 del excedente hechos.</li>
      <li><b>Patrimonio:</b> valor que conservas − lo que te cuesta. El valor de reventa y el ingreso los pones tú (Hipótesis). Si da ingresos, se suman en la previsión desde el mes siguiente.</li>
      <li>«Ahora no»: lo que falla ya fallaba sin la compra. Tarjeta: se carga entera el día ${C.tarjetas.dia_cargo} del mes siguiente.</li></ul></details>`;
  if (r) graficoSaldo(el.querySelector(".hueco"), r.con, {comparar: r.sin, colchon: true});
  const campo = (id, k) => { const i = $(id); if (i) i.oninput = e => { ESTADO.compra[k] = e.target.value; }; };
  [["c-que", "que"], ["c-importe", "importe"], ["c-fecha", "fecha"], ["c-cuota", "cuota"], ["c-plazo", "plazo"], ["c-entrada", "entrada"], ["c-reventa", "reventa"], ["c-ingreso", "ingreso"]].forEach(([i, k]) => campo(i, k));
  el.onclick = e => {
    const f = e.target.closest("[data-forma]"); if (f){ ESTADO.compra.forma = f.dataset.forma; pintar(); return; }
    const ti = e.target.closest("[data-tipo]"); if (ti){ ESTADO.compra.tipo = ti.dataset.tipo; pintar(); return; }
    if (e.target.closest("[data-evaluar]")){ ESTADO.evaluada = true; pintar(); return; }
    if (e.target.closest("[data-guardar]") && r){
      anadirCompra({...c, cuando: corta(HOY), r1: r.r1.ok, r2: r.v2.t}); pintar(); return; }
    const q = e.target.closest("[data-quitar]"); if (q){ quitarCompra(+q.dataset.quitar); pintar(); return; }
    const g = e.target.closest("[data-cargar]"); if (g){ const x = leerCompras()[+g.dataset.cargar]; if (x){ const {cuando, r1, r2, ts, _id, ...resto} = x; ESTADO.compra = {...ESTADO.compra, tipo: "consumo", ...resto}; if (!ESTADO.compra.fecha || leer(ESTADO.compra.fecha) <= BASE) ESTADO.compra.fecha = iso(sumar(BASE, 1)); ESTADO.evaluada = true; pintar(); window.scrollTo(0, 0); } }
  };
  el.onkeydown = e => { if (e.key === "Enter" && e.target.matches("input")){ ESTADO.evaluada = true; pintar(); } };
}

// Escalera del excedente (contexto/05, «Orden de uso del excedente mensual»). Solo usa datos reales o de config.
function escaleraExcedente(p){
  const colchon = COLCHON_BASE(), fam = C.deudas.filter(d => ["madre", "abuela"].includes(d.id));
  const famTotal = r2(fam.reduce((a, d) => a + d.pendiente, 0));
  const compromisos = C.pendientes.filter(x => x.importe != null && x.clase !== "cobro");
  const sinImp = C.pendientes.filter(x => x.importe == null);
  const paso1 = p.min.saldo >= 0;
  const paso2 = p.min.saldo >= colchon;
  const pasos = [
    {t: "Pagos comprometidos", e: paso1 ? "Cubierto" : "No cubierto", c: paso1 ? "hecho" : "curso",
     x: `${eur(r2(compromisos.reduce((a, x) => a + x.importe, 0)))} en honorarios`},
    {t: "Colchón base", e: paso2 ? "Completo" : eur(Math.max(0, p.min.saldo)) + " de " + eur(colchon), c: paso2 ? "hecho" : paso1 ? "curso" : "bloq", prog: Math.max(0, Math.min(1, p.min.saldo / colchon)),
     x: `${C.reglas.colchon_meses_estable || 3} meses de gastos fijos`},
    {t: "Devolución a la familia", e: eur(famTotal) + " pendientes", c: paso2 ? "curso" : "bloq",
     x: `${fam.map(d => cap(d.nombre.replace("Devolución a mi ", "")) + " " + eur0(d.pendiente)).join(" · ")} · cuota sin decidir`},
    {t: "Colchón específico del piso", e: "Sin decidir", c: "bloq", x: "Vacíos y reparaciones"},
    {t: "Ahorro para la siguiente operación", e: "—", c: "bloq", x: "Por ejemplo, la casa propia"},
    {t: "Inversión financiera", e: "Bloqueada", c: "bloq", x: "Solo con 1–4 completos"},
  ];
  const actual = pasos.findIndex(s => s.c !== "hecho");
  return {actual, html: `<ol class="escalera">${pasos.map((s, i) => `<li class="${s.c}"><span class="t">${esc(s.t)}${i === actual ? ` <span class="chip" style="background:var(--aviso-suave);color:var(--aviso)">Ahora toca</span>` : ""}</span><span class="e ${s.c === "hecho" ? "bien" : s.c === "curso" ? "ojo" : "tenue"}">${esc(s.e)}</span><span class="x">${esc(s.x)}</span>${s.prog != null && s.c !== "hecho" ? `<div class="medidor ${s.prog > .5 ? "medio" : ""}" style="height:8px"><i style="width:${s.prog * 100}%"></i></div>` : ""}</li>`).join("")}</ol>`};
}

function medidorRatio(r){
  if (r.v == null) return `<div class="ratio"><div class="cab"><span>${esc(r.n)}</span><span class="v">—</span></div><div class="f">${esc(r.f)}</div></div>`;
  const tope = Math.max(100, r.v * 1.1), malo = r.lim != null && r.v > r.lim, cerca = r.lim != null && !malo && r.v > r.lim * .85;
  return `<div class="ratio"><div class="cab"><span>${esc(r.n)}</span><span class="v num ${malo ? "mal" : cerca ? "ojo" : ""}">${pct(r.v)}</span></div>
    <div class="medidor ${malo ? "" : cerca ? "medio" : "ok"}" role="img" aria-label="${esc(r.n)} ${pct(r.v)}${r.lim != null ? ", límite " + r.lim + " %" : ""}"><i style="width:${r.v / tope * 100}%;${r.lim == null ? "background:var(--tinta-2)" : ""}"></i>${r.lim != null ? `<b style="left:${r.lim / tope * 100}%" title="Límite ${r.lim} %"></b>` : ""}</div>
    <div class="f">${esc(r.f)}${r.lim != null ? ` · Límite ${r.lim} %${malo ? " · <b class='mal'>por encima</b>" : cerca ? " · cerca del límite" : ""}` : " · Informativo"}</div></div>`;
}

/* =========================================================
   MARCO Y ARRANQUE
   ========================================================= */
const PRINCIPALES = [["inicio", "Inicio"], ["futuro", "Futuro"], ["pasado", "Pasado"], ["patrimonio", "Patrimonio"]];
const CON_BANCO = ["inicio", "futuro", "pasado"];   // pestañas donde se elige banco; Patrimonio y Herramientas miran todo el dinero
/* ---------- Aportación del mes (v13, congreso del 06/12/2026) ----------
   Solo enseña D.aportacion, que calcula aportaciones/modelo_aportacion.py dentro de generar_datos.py con los mismos
   movimientos y la misma previsión. La app no la recalcula: una regla nueva se cambia en aportaciones/reglas.json. */
function vistaAportacion(el){
  const A = D.aportacion;
  if (!A || A.estado === "sin_datos"){ el.innerHTML = vacio("Aportación del mes", "Aún no hay cálculo. " + esc(((A && A.avisos) || []).join(" "))); return; }
  const fe = t => t ? corta(leer(t)) + "/" + t.slice(2, 4) : "—";
  const ens = A.estado === "ensayo", ap = A.aporte || {}, cj = A.caja || {}, pu = A.puntos || {}, ah = A.ahorro || {}, en = A.ensayo || {};
  const fondos = ens ? en.fondos || 0 : ap.fondos || 0;
  const fr = cj.colchon_pct != null ? Math.max(0, Math.min(1, cj.colchon_pct)) : 0;
  const chips = [!A.reglas_confirmadas ? `<span class="chip oro">Propuesta · falta tu CONFIRMO</span>` : "", A.provisional ? `<span class="chip rojo">Provisional</span>` : "", ens ? `<span class="chip">Ensayo</span>` : "", A.freno ? `<span class="chip rojo">Freno</span>` : ""].filter(Boolean).join(" ");
  const lista = (A.ordenes && A.ordenes.length ? A.ordenes : A.ordenes_ensayo) || [];
  const fila = (n, v, d) => `<li><span class="bf-n">${n}${d ? `<small>${d}</small>` : ""}</span><span class="bf-v num">${v}</span></li>`;
  const texto = t => `<li><span class="bf-n">${esc(t)}</span></li>`;
  const queda = A.fase === 2 ? ap.libre : ens ? en.colchon : ap.colchon;
  let h = `<div class="heroe panel">
    <div class="h-top"><div><div class="n">${esc(A.fase_texto)}</div><div class="grande num">${eur(fondos)}</div>
      <div class="h-sub">${ens ? "a fondos si ya estuvieras en la fase 1 · hoy no se invierte" : "a fondos este mes"} · periodo ${fe(A.periodo.desde)} – ${fe(A.periodo.hasta)}</div></div><div>${chips}</div></div>
    <div class="h-libre"><span>Ahorro real del periodo<b class="num">${eur(ah.real)}</b></span><span>${A.fase === 2 ? "Libre para vivir" : "Se queda para el colchón"}<b class="num">${eur(queda || 0)}</b></span></div>
    <div class="h-colchon"><span>Colchón de inversión: ${eur(cj.colchon || 0)} de ${eur(cj.colchon_objetivo)}</span><b>${Math.round(fr * 100)} %</b><i style="--f:${(fr * 100).toFixed(1)}%"></i></div>
  </div>`;
  h += `<section class="bloque"><h3>Qué hacer${ens ? " (ensayo)" : ""} <span class="chip">Cálculo ${fe(A.periodo.dia_calculo)} · próximo ${fe(A.periodo.proximo_calculo)}</span></h3>
    ${lista.length ? `<ul class="bc-filas">${lista.map(o => fila(esc(o.fondo), eur(o.importe), `${esc(o.cubo)} · ${esc(o.como)}${o.nota ? " · " + esc(o.nota) : ""}`)).join("")}</ul>`
      : `<p class="sub">${A.freno ? "Este mes no se aporta: no hay dinero sin bajar del margen para el día a día (freno)." : ens ? "En la fase 0 no se invierte." : "Nada que invertir este mes."}</p>`}
    <p class="nota">La app propone; las órdenes las das tú en Ibercaja. Después, pasa el justificante a PATRIMONIO para que lo apunte en la cartera.</p></section>`;
  h += `<details class="metodo"><summary>Por qué</summary><ul class="bc-filas">${(A.explicacion || []).map(texto).join("")}</ul></details>`;
  h += `<details class="metodo"><summary>Puntuación <span class="chip ${pu.manda ? "verde" : ""}">${pu.manda ? "Manda este mes" : "Informativa: solo manda en la fase 2"}</span></summary>
    <div class="cifras"><div class="tile"><div class="n">Total</div><div class="v num">${pu.total} / 100</div><div class="d">Nivel ${esc(pu.nivel)} (${pu.nivel_pct} %)</div></div>
      <div class="tile"><div class="n">Tabla</div><div class="d">90 o más → 75 % · 80 a 89 → 50 % · 50 a 79 → 35 % · menos de 50 → solo el suelo. Bajar es inmediato; subir, tras 2 cálculos seguidos.</div></div></div>
    <ul class="bc-filas">${fila("Colchón", pu.colchon + " / 40", "40 con el colchón lleno")}${fila("Nómina cobrada", pu.nomina + " / 20", "al menos el 90 % de las anteriores")}${fila("Familia al día", pu.familia_al_dia + " / 10", (pu.deudas_vencidas || []).length ? "hay plazos vencidos sin marcar como pagados" : "sin plazos vencidos")}${fila("Constancia", pu.constancia + " / 30", "ahorro de los 3 últimos periodos")}</ul></details>`;
  const ex = ah.extras || {}, nEx = (ex.paga || 0) + (ex.plus || 0) + (ex.variable || 0);
  h += `<details class="metodo"><summary>Cómo sale el ahorro real</summary><ul class="bc-filas">
    ${(ah.por_cuenta || []).map(c => fila(esc(c.nombre), eur(c.saldo_fin - c.saldo_inicio), `de ${eur(c.saldo_inicio)} a ${eur(c.saldo_fin)}`)).join("")}
    ${(ah.ajustes || []).map(x => fila(esc(enClaro(x.concepto, {importe: -x.importe})), eur(x.importe), `${fe(x.fecha)} · ${esc(x.motivo)}`)).join("")}
    ${fila("Ahorro real", eur(ah.real), nEx ? `de ello, pagas extra, plus o variable: ${eur(nEx)}` : "de un cargo de tarjetas al siguiente")}
    </ul><p class="nota">Periodos anteriores: ${(ah.periodos || []).map(q => `${fe(q.desde)} a ${fe(q.hasta)}: ${eur(q.ordinario)}`).join(" · ")}</p></details>`;
  const V = A.vivienda || {};
  h += `<details class="metodo"><summary>Cubo vivienda</summary><ul class="bc-filas">${fila("Estado", V.abierta ? "Abierto" : "Cerrado", V.abierta ? "" : "se abre con la paga extra de julio de 2027")}${fila("Bolsa según la senda", V.bolsa_pct + " %", `a ${String(V.anos_a_compra).replace(".", ",")} años de la compra (06/2034)`)}${fila("Cuota para llegar a 25.000 €", eur(V.cuota_necesaria) + "/mes", "al 2 % anual; se recalcula cada mes")}</ul></details>`;
  h += `<details class="metodo"><summary>Suelo, tope y caja</summary><ul class="bc-filas">${fila("Suelo", eur(A.suelo.importe), esc(A.suelo.texto))}${fila("Tope", "75 %", "del ahorro del mes; solo el suelo puede pasarlo")}${fila("Día más justo (60 días)", eur(cj.dia_mas_justo), cj.dia_mas_justo_fecha ? "el " + fe(cj.dia_mas_justo_fecha) : "")}${fila("Margen para el día a día", eur(cj.margen_operativo), esc(cj.margen_texto))}</ul><p class="nota">Objetivo del colchón: ${esc(cj.colchon_fuente)}</p></details>`;
  if ((A.avisos || []).length) h += `<section class="bloque"><h3>Avisos</h3><ul class="bc-filas">${A.avisos.map(texto).join("")}</ul></section>`;
  el.innerHTML = h;
}

/* ---------- Ingresos netos anuales (v17, pedido de Alberto el 19/12/2026) ----------
   Solo enseña D.ingresos_anuales, que calcula generar_datos.py desde config.ingresos_anuales (oferta firmada,
   nómina real y algoritmo de retenciones de la AEAT 2026). Solo ingresos: no resta ningún gasto. El sueldo neto es
   Estimado; los alquileres, Exacto × 12. No entra en la previsión ni en ningún otro cálculo de la app. */
function vistaIngresos(el){
  const I = D.ingresos_anuales;
  if (!I){ el.innerHTML = vacio("Ingresos netos anuales", "Aún no hay cálculo: pídeselo al agente."); return; }
  const S = I.sueldo, est = `<span class="chip oro">Estimado</span>`, exa = `<span class="chip verde">Exacto</span>`, pen = `<span class="chip rojo">Pendiente</span>`;
  const pc = x => String(Number(x).toFixed(2)).replace(".", ",") + " %";
  const fila = (n, v, d, c) => `<li><span class="bf-n">${n}${d ? `<small>${d}</small>` : ""}</span><span class="bf-v num">${v}${c ? " " + c : ""}</span></li>`;
  let h = `<div class="heroe panel">
    <div class="h-top"><div><div class="n">Ingresos netos al año</div><div class="grande num">${eur(I.total_anual)}</div>
      <div class="h-sub">con el variable máximo · sin él, ${eur(I.total_sin_variable)} · solo lo que entra, sin restar gastos</div></div><div>${S ? est : pen}</div></div>
    <div class="h-libre"><span>Media al mes<b class="num">${eur(I.media_mensual)}</b></span><span>Alquileres al año<b class="num">${eur(I.total_alquileres)}</b></span></div>
  </div>`;
  if (S){
    h += `<section class="bloque"><h3>Sueldo ${est}</h3><ul class="bc-filas">
      ${fila("Sueldo fijo neto", eur(S.fijo.neto), `${eur(S.fijo.bruto)} brutos − Seguridad Social ${eur(S.fijo.ss)} − IRPF ${eur(S.fijo.irpf)} (${pc(S.fijo.irpf_tipo)})`)}
      ${fila("Variable máximo neto", eur(S.variable_neto), `${eur(S.variable_bruto || 0)} brutos, si se cobra entero (depende de los objetivos)`)}
      ${fila("<b>Total sueldo neto</b>", `<b>${eur(S.total.neto)}</b>`, `fijo + variable máximo · ${eur(S.total.bruto)} brutos · IRPF ${pc(S.total.irpf_tipo)}`)}
    </ul>
    <p class="nota">Bruto: ${esc(S.fuente_corta || S.fuente || "")}. Seguridad Social ${pc(S.ss_tipo)}: ${esc(S.ss_fuente_corta || S.ss_fuente || "")}. IRPF: ${esc(S.irpf_fuente_corta || S.irpf_fuente || "")}. El plan de pensiones que pone la empresa no cuenta como ingreso.</p></section>`;
  } else {
    h += `<section class="bloque"><h3>Sueldo ${pen}</h3><p class="sub">Falta el sueldo bruto o el tipo de Seguridad Social.</p></section>`;
  }
  const todoExacto = I.alquileres.every(a => a.mensual != null && a.certeza === "exacto");
  const etq = a => a.mensual == null ? pen : a.certeza === "exacto" ? "" : `<span class="chip">Último real</span>`;
  h += `<section class="bloque"><h3>Alquileres ${todoExacto ? exa : ""}</h3><ul class="bc-filas">
    ${I.alquileres.map(a => fila(esc(a.nombre), a.anual == null ? "¿?" : eur(a.anual) + "/año", a.mensual == null ? "sin importe" : eur(a.mensual) + " al mes × 12", etq(a))).join("")}
    ${fila("<b>Total alquileres</b>", `<b>${eur(I.total_alquileres)}/año</b>`, "")}
  </ul><p class="nota">Lo que cobras al mes × 12 meses. El IRPF de los alquileres no se resta: se paga en la declaración de la renta.</p></section>`;
  h += `<section class="bloque"><h3>Resumen</h3><ul class="bc-filas">
    ${fila("Sueldo neto (fijo + variable máximo)", eur(S ? S.total.neto : 0), "", S ? est : pen)}
    ${fila("Alquileres", eur(I.total_alquileres), "", todoExacto ? exa : "")}
    ${fila("<b>Total neto anual</b>", `<b>${eur(I.total_anual)}</b>`, `sin el variable: ${eur(I.total_sin_variable)}`)}
    ${fila("Media mensual", eur(I.media_mensual), "total / 12")}
  </ul>${(I.pendientes || []).length ? `<ul class="alertas">${I.pendientes.map(p => `<li class="aviso"><span class="ico" aria-hidden="true">!</span><span>${esc(p)}</span></li>`).join("")}</ul>` : ""}
  <p class="nota">Con una oferta nueva (por ejemplo, la de subdirector), el agente cambia el sueldo y el variable y esta pantalla se recalcula.</p></section>`;
  el.innerHTML = h;
}

const HERRAMIENTAS = [["aportacion", "Aportación del mes", "Cuánto va a fondos y al colchón", false], ["comprar", "¿Puedo comprarlo?", "Evalúa una compra", false], ["ingresos", "Ingresos netos anuales", "Sueldo y alquileres, sin gastos", false], ["financiacion", "Financiación", "Hipoteca, ratios y ventajas de Ibercaja", false]];
const TITULOS = Object.fromEntries([...PRINCIPALES, ...HERRAMIENTAS].map(([k, n]) => [k, n]));
const VISTAS = {inicio: vistaInicio, pasado: vistaPasado, futuro: vistaFuturo, patrimonio: vistaPatrimonio, comprar: vistaComprar, financiacion: vistaFinanciacion, aportacion: vistaAportacion, ingresos: vistaIngresos};
// Direcciones de versiones anteriores, por si hay enlaces guardados
const ANTIGUAS = {calendario: "futuro", prevision: "futuro", recurrentes: "futuro", movimientos: "pasado", gastos: "pasado", global: "inicio", faltan: "inicio", inversiones: "patrimonio"};
let ACTUAL = "inicio";
// La cuenta elegida arriba solo cuenta en Inicio, Pasado y Futuro; las herramientas miran todo el dinero junto
const SEL = () => MULTI && CON_BANCO.includes(ACTUAL) ? ESTADO.cuenta : "todas";

function abrirHoja(titulo, html){
  $("hoja-cont").innerHTML = `<div class="hoja-cab"><h2>${titulo}</h2><button type="button" data-cerrar aria-label="Cerrar">${icono("cerrar")}</button></div>${html}`;
  $("hoja").hidden = false; $("hoja-cont").querySelector("[data-cerrar]").focus();
}
const cerrarHoja = () => { $("hoja").hidden = true; };
function hojaLiquidez(){
  const L = posicionLiquida();
  abrirHoja("Posición líquida", `<p class="gran num">${eur(L.total)}</p><p class="sub">Todo lo que puedes usar sin vender el piso${MULTI ? ": tus cuentas y lo demás que es líquido" : ""}.</p>
    <ul class="movs">${L.partes.map(x => `<li class="mov ${x.c ? "cta-f " + x.c.cls : "ing"}"><span class="mi">${icono(x.ic)}</span><span class="mc"><span class="mn">${esc(x.n)}</span><span class="ms">${esc(x.d)}</span></span><span class="mv"><b class="num">${eurS(x.v)}</b></span></li>`).join("")}
    ${L.comprometido ? `<li class="mov ven"><span class="mi" aria-hidden="true">!</span><span class="mc"><span class="mn">Comprometido</span><span class="ms">Pagos pendientes de cargo</span></span><span class="mv"><b class="num">${eur(-L.comprometido)}</b></span></li>` : ""}</ul>
    ${L.comprometido ? `<ul class="lista" style="margin-top:6px;border-top:2px solid var(--tinta)"><li><span class="nom">Libre de compromisos</span><span class="val num ${L.libre < 0 ? "mal" : ""}">${eur(L.libre)}</span></li></ul>` : ""}
    ${CUENTAS.some(c => c.saldo == null) ? `<p class="nota">${esc(CUENTAS.filter(c => c.saldo == null).map(c => c.nombre).join(" y "))}: falta el saldo, no se suma.</p>` : ""}`);
}
// Contraste de datos: lo que generar_datos.py comprueba al generar datos.js (cuadre, fijos frente al extracto, categorías…)
// y, además, lo que la app recalcula por su cuenta (previsión y meses) frente a lo que calculó el generador.
function htmlContraste(){
  const k = D.comprobaciones; if (!k) return "";
  const m = contrasteModelo(), av = avisosDatos();
  return `<h3 class="contraste-t">Contraste de datos <span class="chip ${av.length ? "oro" : ""}">${av.length ? plural(av.length, "aviso", "avisos") : "Todo cuadra"}</span></h3>
    <p class="sub">${plural(k.hechas || 0, "comprobación", "comprobaciones")} al generar los datos (${esc((D.generado || "").slice(0, 10).split("-").reverse().join("/"))}): el saldo de cada cuenta encadena apunte a apunte, cada fijo se compara con el extracto y nada lleva importe sin fuente.${m.hechas ? ` La app vuelve a calcular por su cuenta la previsión y los meses (${plural(m.hechas, "comprobación más", "comprobaciones más")}) y ${m.av.length ? "<b>no coinciden</b> con el generador: mira los avisos." : "coinciden con el generador."}` : ""}</p>
    ${av.length ? `<ul class="alertas">${av.map(a => `<li class="aviso"><span class="ico" aria-hidden="true">!</span><span>${esc(a)}</span></li>`).join("")}</ul>` : ""}`;
}
function hojaPendientes(){
  const items = datosQueFaltan();
  abrirHoja("Datos pendientes", (items.length ? `<p class="sub">Cuando lo sepas, díselo al agente y desaparece de aquí.</p><ul class="lista">${items.map(i => `<li><span class="nom">${i.c ? punto(i.c) + " " : ""}${esc(i.t)}</span><span></span>${i.q ? `<span class="det">${esc(i.q)}</span>` : ""}${i.i ? `<span class="det tenue">${esc(breve(i.i))}</span>` : ""}</li>`).join("")}</ul>`
    : `<p class="sub">No falta nada. Las tarjetas y las ruedas se esperan al extracto.</p>`) + htmlContraste());
}
function hojaHerramientas(){
  abrirHoja("Herramientas", `<div class="herr">${HERRAMIENTAS.map(([k, n, d, dev]) => `<button type="button" data-tab="${k}" aria-current="${k === ACTUAL ? "page" : "false"}"><span class="ic">${icono(k)}</span><span>${n}<small>${d}</small></span>${dev ? `<span class="chip oro dev">En desarrollo</span>` : ""}</button>`).join("")}</div>`);
}

function pintar(){
  const dias = entre(DATO_VIEJO, HOY), fr = $("frescura");
  fr.textContent = "Datos " + corta(DATO_VIEJO); fr.title = "Dato más antiguo de tus cuentas" + (dias > 0 ? ": hace " + plural(dias, "día", "días") : "");
  document.body.classList.toggle("en-herr", HERRAMIENTAS.some(([k]) => k === ACTUAL));
  fr.classList.toggle("vieja", dias > 7);
  const nP = datosQueFaltan().length + avisosDatos().length;
  $("pend").innerHTML = `<span class="ic">${icono("info")}</span>${nP ? `<i>${nP}</i>` : ""}`;
  $("pend").setAttribute("aria-label", nP ? `${nP} datos pendientes o avisos` : "Datos pendientes");
  $("titulo").textContent = TITULOS[ACTUAL];
  document.title = TITULOS[ACTUAL] + " · Finanzas de Alberto";
  // Selector de banco: «Todas» o una cuenta, cada una con su color
  const sel = SEL(), nav = $("cuentas-sel"), conSel = MULTI && CON_BANCO.includes(ACTUAL);
  nav.hidden = !conSel;
  // v18: Todas · un botón por banco; si el banco tiene varias cuentas, debajo se elige «Las dos» o una
  const gr = GRUPOS.find(g => g.id === sel || g.cs.some(c => c.id === sel)), vistos = new Set(), pul = (id, cls, dentro, on) => `<button type="button" class="${cls}" data-cuenta="${esc(id)}" aria-pressed="${on}">${dentro}</button>`;
  nav.innerHTML = !conSel ? "" : pul("todas", "b-neutro", "Todas", sel === "todas") + CUENTAS.map(c => {
      const g = GRUPOS.find(q => q.cs.includes(c)); if (!g) return pul(c.id, c.cls, `<span class="pb"></span>${esc(c.nombre)}`, sel === c.id);
      if (vistos.has(g.id)) return ""; vistos.add(g.id);
      return pul(g.id, g.cs[0].cls, `<span class="doble">${g.cs.map(punto).join("")}</span>${esc(g.nombre)}`, gr === g); }).join("")
    + (gr ? `<div class="sub-sel"><span class="segmentos" role="group" aria-label="Cuentas de ${esc(gr.nombre)}">${pul(gr.id, "", gr.cs.length === 2 ? "Las dos" : "Todas", sel === gr.id)}${gr.cs.map(c => pul(c.id, c.cls, punto(c) + esc(c.corto), sel === c.id)).join("")}</span></div>` : "");
  // Muelle: lo que hay en cada cuenta y el total líquido, siempre a la vista
  const L = posicionLiquida();
  $("liq").hidden = true;   // v8: los saldos están en las tarjetas de Inicio; no se repiten en un pie fijo
  $("liq").innerHTML = `<span class="cs">${CUENTAS.map(c => `<span class="banco ${c.cls}"><span class="pb"></span>${esc(c.nombre)} <b class="num">${c.saldo == null ? "¿?" : eur0(c.saldo)}</b></span>`).join("")}</span><span class="tot"><small>Líquido</small><b class="num">${eur(L.total)}</b></span>`;
  const enHerr = HERRAMIENTAS.some(([k]) => k === ACTUAL);
  $("barra").innerHTML = PRINCIPALES.map(([k, n]) => `<button type="button" data-tab="${k}" aria-current="${k === ACTUAL ? "page" : "false"}"><span class="ic">${icono(k)}</span><span>${n}</span></button>`).join("");
  $("herr-b").innerHTML = `<span class="ic">${icono("herramientas")}</span>`; $("herr-b").classList.toggle("activo", enHerr);
  $("app").innerHTML = `<section class="vista" id="v-${ACTUAL}"></section>`;
  EVS = [];
  VISTAS[ACTUAL]($("v-" + ACTUAL));
}

if (!D || !C || !PRI || !PRI.movs.length){
  $("app").innerHTML = `<p class="vacio">No encuentro los datos. Esta página necesita <b>datos.js</b> a su lado. Pídele al agente: «genera datos.js con generar_datos.py».</p>`;
} else {
  const deHash = () => { let h = location.hash.slice(1); h = ANTIGUAS[h] || h; if (VISTAS[h]) ACTUAL = h; return location.hash.slice(1) === "faltan"; };
  const pedirFaltan = deHash();
  window.addEventListener("hashchange", () => { deHash(); cerrarHoja(); pintar(); window.scrollTo(0, 0); });
  document.addEventListener("click", e => {
    if (e.target.closest("[data-cerrar]") || e.target.id === "hoja"){ cerrarHoja(); return; }
    if (e.target.closest("[data-liq]")){ hojaLiquidez(); return; }
    if (e.target.closest("[data-pend]")){ hojaPendientes(); return; }
    const tp = e.target.closest("[data-traspaso]"); if (tp){ hojaTraspaso(tp.dataset.traspaso); return; }
    const mv = e.target.closest("[data-mov]"); if (mv){ hojaMov(MOVS[+mv.dataset.mov]); return; }
    const ev = e.target.closest("[data-ev]"); if (ev && EVS[+ev.dataset.ev]){ hojaEvento(EVS[+ev.dataset.ev]); return; }
    const vb = e.target.closest("[data-verbanco]"); if (vb){ ESTADO.cuenta = vb.dataset.verbanco; ESTADO.diaSel = null; ESTADO.futuro = "lista"; guardar(); if (ACTUAL === "futuro") pintar(); else location.hash = "futuro"; window.scrollTo(0, 0); return; }
    const ird = e.target.closest("[data-irdia]"); if (ird){ const k = ird.dataset.irdia; cerrarHoja(); ESTADO.mesCal = k.slice(0, 7); ESTADO.diaSel = k; ESTADO.futuro = "calendario"; guardar(); if (ACTUAL === "futuro") pintar(); else location.hash = "futuro"; window.scrollTo(0, 0); return; }
    if (e.target.closest("[data-herr]")){ hojaHerramientas(); return; }
    const fm = e.target.closest("[data-famark]"); if (fm){ const k = fm.dataset.famark; if (FAM[k]) delete FAM[k]; else FAM[k] = new Date().toISOString().slice(0, 10); try { localStorage.setItem(FAM_K, JSON.stringify(FAM)); } catch(err) {} pintar(); return; }
    const t = e.target.closest("[data-tab],[data-ir]"); if (t){ cerrarHoja(); const k = t.dataset.tab || t.dataset.ir; if (k === ACTUAL){ pintar(); window.scrollTo(0, 0); } else location.hash = k; return; }
    const cu = e.target.closest("[data-cuenta]"); if (cu){ ESTADO.cuenta = cu.dataset.cuenta; ESTADO.verTodos = false; ESTADO.diaSel = null; ESTADO.filtro = {cat: "", q: "", tipo: ""}; pintar(); window.scrollTo(0, 0); return; }
    const h = e.target.closest("[data-horizonte]"); if (h){ ESTADO.horizonte = +h.dataset.horizonte; guardar(); pintar(); return; }
    const mo = e.target.closest("[data-modo]"); if (mo){ ESTADO.futuro = mo.dataset.modo; guardar(); pintar(); return; }
    if (e.target.closest("[data-vertodos]")){ ESTADO.verTodos = true; pintar(); return; }
    if (e.target.closest("[data-verfuturo]")){ ESTADO.verFuturo = true; pintar(); return; }
    const mp = e.target.closest("[data-mespas]"); if (mp){ ESTADO.mesPasado = mp.dataset.mespas; ESTADO.filtro.cat = ""; ESTADO.verTodos = false; pintar(); return; }
    const c = e.target.closest("[data-cal]"); if (c){
      if (c.dataset.cal === "hoy") ESTADO.mesCal = ym(HOY);
      else { const [y, m] = ESTADO.mesCal.split("-").map(Number); ESTADO.mesCal = ym(new Date(y, m - 1 + Number(c.dataset.cal), 1)); }
      pintar(); return; }
    const d = e.target.closest("[data-dia]"); if (d){ ESTADO.diaSel = d.dataset.dia; pintar(); document.querySelector(`[data-dia="${d.dataset.dia}"]`)?.focus(); }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("hoja").hidden) cerrarHoja();
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("li[data-ev],li[data-mov],li[data-traspaso]")){ e.preventDefault(); e.target.click(); } });
  // Recuerda qué bancos tienes desplegados en Inicio
  document.addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.cb && varias(SEL())) ESTADO.abiertas[d.dataset.cb] = d.open; }, true);
  let t, ancho = window.innerWidth;
  window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if (window.innerWidth !== ancho){ ancho = window.innerWidth; pintar(); } }, 150); });
  pintar();
  if (pedirFaltan) hojaPendientes();
}
