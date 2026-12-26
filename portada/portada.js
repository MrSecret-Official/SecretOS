// © 2026 Secret Studios
// Portada de SecretOS. Todo ocurre en la página: no pide nada a ningún servidor ni guarda nada.
"use strict";
const $ = id => document.getElementById(id);
const $$ = (s, d = document) => [...d.querySelectorAll(s)];
const raiz = document.documentElement;
const EN = raiz.lang === "en";
const IDIOMA = EN ? "en" : "es-ES";
const FOTOS = new URL("fotos/", document.currentScript.src);
const T = EN ? {
  saludo: ["Good night", "Good morning", "Good afternoon", "Good evening"],
  notas: ["Bread\nTomatoes\nCoffee\nLight bulb for the hallway", "Leave on Saturday, before eight.\nStop by the coast if it doesn’t rain.\nAsk Marta for the good map."],
  recuento: (p, c) => `${p} ${p === 1 ? "word" : "words"}, ${c} ${c === 1 ? "character" : "characters"}`,
  cuantas: n => `${n} of 8 turned on`,
  copiado: "Copied", copiar: "Copy", noCopiado: "Select it to copy",
  puntos: [
    "The system goes back to Monday. Apps installed since then are gone. The photo and the letter are still there.",
    "The system goes back to Wednesday. What was installed on Friday is gone. The photo and the letter are still there.",
    "The system goes back to Friday, just before the last update. The photo and the letter are still there.",
    "The system is up to date. You have three points to go back to.",
  ],
  error: "Can’t be done",
  sinColor: "Monochrome", dePaleta: "From the palette",
  bien: ["Everything works", "Devices checked: 7. There is nothing you need to do."],
  prueba: ["Restart to use the new driver", "If the computer doesn’t reach the desktop, the next startup goes back to the current one on its own."],
  oficial: "Full performance, with DLSS and CUDA. It has to be prepared for each new kernel, and SecretOS does that on its own.",
  libre: "Comes with Linux and needs no preparation. It is slower in games, uses more battery and has no DLSS or CUDA.",
  buscando: "Asking the manufacturers…", nadaNuevo: "There is nothing new for this computer.",
} : {
  saludo: ["Buenas noches", "Buenos días", "Buenas tardes", "Buenas noches"],
  notas: ["Pan\nTomates\nCafé\nBombilla para el pasillo", "Salir el sábado, antes de las ocho.\nParar en la costa si no llueve.\nPedirle a Marta el mapa bueno."],
  recuento: (p, c) => `${p} ${p === 1 ? "palabra" : "palabras"}, ${c} ${c === 1 ? "carácter" : "caracteres"}`,
  cuantas: n => `${n} de 8 ${n === 1 ? "activada" : "activadas"}`,
  copiado: "Copiado", copiar: "Copiar", noCopiado: "Selecciónalo para copiarlo",
  puntos: [
    "El sistema vuelve al lunes. Desaparece lo que instalaste después. La foto y la carta siguen ahí.",
    "El sistema vuelve al miércoles. Desaparece lo que instalaste el viernes. La foto y la carta siguen ahí.",
    "El sistema vuelve al viernes, justo antes de la última actualización. La foto y la carta siguen ahí.",
    "El sistema está al día. Tienes tres puntos a los que volver.",
  ],
  error: "No se puede",
  sinColor: "Monocromo", dePaleta: "El de la paleta",
  bien: ["Todo funciona", "Aparatos revisados: 7. No tienes que hacer nada."],
  prueba: ["Reinicia para usar el controlador nuevo", "Si el equipo no llega al escritorio, el siguiente arranque vuelve solo al de ahora."],
  oficial: "Da todo el rendimiento, con DLSS y CUDA. Hay que prepararlo para cada núcleo nuevo, y SecretOS lo hace solo.",
  libre: "Viene con Linux y no hay que prepararlo. Rinde menos en juegos, gasta más batería y no tiene DLSS ni CUDA.",
  buscando: "Preguntando a los fabricantes…", nadaNuevo: "No hay nada nuevo para este equipo.",
};
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const estrecho = matchMedia("(max-width: 760px)");
const pantalla = $("pantalla");

/* Aspecto: lo que se elige en el Centro vale para toda la página. */
let enfasis = "";
const canales = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const luz = rgb => rgb.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const contraste = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
function pintarEnfasis() {
  if (!enfasis) return ["--accent", "--on-accent"].forEach(p => raiz.style.removeProperty(p));
  // Sobre los fondos del modo y de la paleta, un control necesita 3:1: el color se acerca al negro o al blanco hasta llegar.
  const claro = raiz.dataset.modo === "claro";
  const fondos = [document.body, document.querySelector(".descargar")].map(e => luz(getComputedStyle(e).backgroundColor.match(/\d+/g).slice(0, 3).map(Number)));
  const fondo = claro ? Math.min(...fondos) : Math.max(...fondos);
  let c = canales(enfasis);
  while (contraste(luz(c), fondo) < 3.05) c = c.map(v => claro ? v * .96 : v + (255 - v) * .04);
  raiz.style.setProperty("--accent", `rgb(${c.map(Math.round).join(" ")})`);
  raiz.style.setProperty("--on-accent", contraste(luz(c), 1) >= 4.5 ? "#fff" : "#0a0a0b");
}
$$("[name=modo]").forEach(e => { e.checked = e.value === raiz.dataset.modo; e.addEventListener("change", () => { raiz.dataset.modo = e.value; pintarEnfasis(); }); });
// Sin énfasis propio manda el de la paleta, y así se llama.
const muestras = $$("[name=enfasis]");
function nombrarEnfasis() {
  const suyo = raiz.dataset.paleta ? T.dePaleta : T.sinColor;
  muestras[0].setAttribute("aria-label", suyo);
  muestras[0].parentElement.title = suyo;
  $("n-enfasis").textContent = muestras.find(e => e.checked).getAttribute("aria-label");
}
muestras.forEach(e => {
  if (e.value) e.nextElementSibling.style.background = e.value;
  e.checked = !e.value;
  e.addEventListener("change", () => { enfasis = e.value; nombrarEnfasis(); pintarEnfasis(); });
});
$$("[name=paleta]").forEach(e => {
  e.checked = !e.value;
  e.addEventListener("change", () => { if (e.value) raiz.dataset.paleta = e.value; else delete raiz.dataset.paleta; nombrarEnfasis(); pintarEnfasis(); });
});
$$("[name=fondo]").forEach(e => {
  e.checked = !e.value;
  e.addEventListener("change", () => { pantalla.style.backgroundImage = e.value ? `url("${new URL(e.value + ".webp", FOTOS)}")` : ""; tomarMica(e.nextElementSibling); });
});
// Mica es opaca y toma el color medio del fondo de pantalla.
function tomarMica(img) {
  if (!(img instanceof HTMLImageElement)) return pantalla.style.removeProperty("--medio");
  const c = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d");
  c.drawImage(img, 0, 0, 1, 1);
  pantalla.style.setProperty("--medio", `rgb(${[...c.getImageData(0, 0, 1, 1).data].slice(0, 3).join(" ")})`);
}
for (const n of ["barra", "botones", "cristal"]) $$(`[name=${n}]`).forEach((e, i) => {
  e.checked = !i;
  e.addEventListener("change", () => { raiz.dataset[n] = e.value; $$(".v").forEach(encajar); });
});
raiz.dataset.barra = "alargada";
raiz.dataset.botones = "windows";

/* Arranque: el gesto de SecretOS y, detrás, el escritorio. */
const arranque = $("arranque");
let espera;
function arrancar() {
  clearTimeout(espera);
  const logo = arranque.firstElementChild;
  raiz.classList.add("apagada");
  logo.classList.remove("anda");
  void logo.getBoundingClientRect();
  logo.classList.add("anda");
  espera = setTimeout(() => {
    arranque.classList.add("fuera");
    raiz.classList.remove("apagada");
    espera = setTimeout(() => arranque.classList.remove("fuera"), 500);
  }, 1750);
}
if (raiz.classList.contains("apagada")) {
  new IntersectionObserver((v, o) => { if (v.some(x => x.isIntersecting)) { o.disconnect(); arrancar(); } }, { threshold: .15 }).observe(pantalla);
}

/* Ventanas */
const NOMBRES = $$("[data-dock]").map(b => b.dataset.dock);
const ventana = n => $("v-" + n);
const boton = n => pantalla.querySelector(`[data-dock=${n}]`);
let capa = 10;
function repasar() {
  const vivas = NOMBRES.map(ventana).filter(v => !v.hidden).sort((a, b) => b.style.zIndex - a.style.zIndex);
  for (const n of NOMBRES) {
    const v = ventana(n), primera = v === vivas[0];
    v.classList.toggle("primera", primera);
    boton(n).classList.toggle("activa", primera);
    boton(n).classList.toggle("abierta", !v.hidden || v.dataset.guardada === "si");
  }
  $("activa").textContent = vivas[0] ? vivas[0].getAttribute("aria-label") : (EN ? "Desktop" : "Escritorio");
}
function enfocar(v) { if (!v.classList.contains("primera") || v.hidden) { v.style.zIndex = ++capa; repasar(); } }
function abrir(n, foco = true) {
  const v = ventana(n);
  v.hidden = false;
  v.dataset.guardada = "";
  v.style.zIndex = ++capa;
  repasar();
  encajar(v);
  if (foco) v.focus({ preventScroll: true });
}
function quitar(v, guardada) {
  const n = v.id.slice(2), dentro = v.contains(document.activeElement);
  v.hidden = true;
  v.dataset.guardada = guardada ? "si" : "";
  if (!guardada) v.classList.remove("grande");
  repasar();
  if (dentro) boton(n).focus({ preventScroll: true });
}
// Dentro de los bordes: entre la barra y el dock, y siempre con la cabecera a mano.
function encajar(v) {
  if (v.hidden) return;
  if (estrecho.matches || v.classList.contains("grande")) return;
  if (!v.style.left) return;
  mover(v, parseFloat(v.style.left), parseFloat(v.style.top));
}
function mover(v, x, y) {
  const arriba = raiz.dataset.barra === "unificada" ? 8 : 54;
  v.style.left = Math.min(Math.max(x, 120 - v.offsetWidth), pantalla.clientWidth - 120) + "px";
  v.style.top = Math.min(Math.max(y, arriba), pantalla.clientHeight - 130) + "px";
}
for (const n of NOMBRES) {
  const v = ventana(n), cab = v.querySelector(".cab");
  v.addEventListener("pointerdown", () => enfocar(v));
  v.addEventListener("focusin", () => enfocar(v));
  v.querySelector(".cerrar").addEventListener("click", () => quitar(v, false));
  v.querySelector(".minimizar").addEventListener("click", () => quitar(v, true));
  const agrandar = () => { if (!estrecho.matches) v.classList.toggle("grande"); };
  v.querySelector(".agrandar").addEventListener("click", agrandar);
  cab.addEventListener("dblclick", e => { if (!e.target.closest("button")) agrandar(); });
  cab.addEventListener("pointerdown", e => {
    if (e.button || e.target.closest("button") || estrecho.matches || v.classList.contains("grande")) return;
    const x = e.clientX - v.offsetLeft, y = e.clientY - v.offsetTop;
    cab.setPointerCapture(e.pointerId);
    const sigue = m => mover(v, m.clientX - x, m.clientY - y);
    cab.addEventListener("pointermove", sigue);
    cab.addEventListener("lostpointercapture", () => cab.removeEventListener("pointermove", sigue), { once: true });
  });
  boton(n).addEventListener("click", () => v.classList.contains("primera") && !v.hidden ? quitar(v, true) : abrir(n));
}
estrecho.addEventListener("change", () => $$(".v").forEach(v => { v.style.left = v.style.top = ""; v.classList.remove("grande"); }));
addEventListener("resize", () => $$(".v").forEach(encajar));
repasar();

/* Menú */
const menu = $("menu-inicio"), abreMenu = $("abre-menu"), busca = $("busca");
const opciones = $$("#resultados li:not(.nada)");
const liso = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
function filtrar() {
  let hay = 0;
  for (const li of opciones) hay += !(li.hidden = !liso(li.textContent).includes(liso(busca.value)));
  $("nada").hidden = hay > 0;
}
function verMenu(si, foco) {
  menu.hidden = !si;
  abreMenu.setAttribute("aria-expanded", si);
  if (si) { busca.value = ""; filtrar(); busca.focus({ preventScroll: true }); } else if (foco) abreMenu.focus({ preventScroll: true });
}
abreMenu.addEventListener("click", () => verMenu(menu.hidden, true));
busca.addEventListener("input", filtrar);
busca.addEventListener("keydown", e => { if (e.key === "Enter") opciones.find(li => !li.hidden)?.firstElementChild.click(); });
$$("[data-abre]").forEach(b => b.addEventListener("click", () => { verMenu(false); abrir(b.dataset.abre); }));
document.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) verMenu(false, true); });
document.addEventListener("pointerdown", e => { if (!menu.hidden && !menu.contains(e.target) && !abreMenu.contains(e.target)) verMenu(false); });
function reiniciar() {
  aplicarControlador();
  $$(".v").forEach(v => { v.hidden = v.id !== "v-centro"; v.dataset.guardada = v.style.left = v.style.top = ""; v.classList.remove("grande"); });
  repasar();
  if (!quieto.matches) arrancar();
}
$("reiniciar").addEventListener("click", () => { verMenu(false, true); reiniciar(); });

/* Centro: dos páginas. En Controladores, el cambio se prueba al reiniciar, como en el sistema. */
$$("[data-pagina]").forEach(b => b.addEventListener("click", () => {
  for (const o of $$("[data-pagina]")) { o === b ? o.setAttribute("aria-current", "true") : o.removeAttribute("aria-current"); $("g-" + o.dataset.pagina).hidden = o !== b; }
}));
const controladores = $$("[name=controlador]");
let puesto = "oficial";
const elegido = () => controladores.find(e => e.checked).value;
function contarControlador() {
  const cambia = elegido() !== puesto;
  [$("d-estado").textContent, $("d-detalle").textContent] = cambia ? T.prueba : T.bien;
  $("d-nota").textContent = T[elegido()];
  $("d-acciones").hidden = !cambia;
}
function aplicarControlador() { puesto = elegido(); contarControlador(); }
controladores.forEach(e => { e.checked = e.value === puesto; e.addEventListener("change", contarControlador); });
$("d-deshacer").addEventListener("click", () => {
  const e = controladores.find(x => x.value === puesto);
  e.checked = true;
  contarControlador();
  e.focus({ preventScroll: true });
});
$("d-reiniciar").addEventListener("click", () => { reiniciar(); ventana("centro").focus({ preventScroll: true }); });
$("d-buscar").addEventListener("click", e => {
  const b = e.currentTarget;
  if (b.getAttribute("aria-disabled")) return;
  b.setAttribute("aria-disabled", "true");
  $("d-bios").textContent = T.buscando;
  setTimeout(() => { $("d-bios").textContent = T.nadaNuevo; b.removeAttribute("aria-disabled"); }, 1400);
});
contarControlador();

/* Archivos, Fotos y Notas */
$$("[data-carpeta]").forEach(b => b.addEventListener("click", () => {
  for (const o of $$("[data-carpeta]")) { o === b ? o.setAttribute("aria-current", "true") : o.removeAttribute("aria-current"); $("c-" + o.dataset.carpeta).hidden = o !== b; }
}));
const foto = $("foto");
const revelar = () => { foto.style.filter = `brightness(${$("luz").value}%) contrast(${$("contraste").value}%)`; };
const restablecer = () => { $("luz").value = $("contraste").value = 100; revelar(); };
["luz", "contraste"].forEach(i => $(i).addEventListener("input", revelar));
$("restablecer").addEventListener("click", restablecer);
$$("[data-foto]").forEach(b => b.addEventListener("click", () => { foto.src = new URL(b.dataset.foto + ".webp", FOTOS); foto.alt = b.textContent; restablecer(); abrir("fotos"); }));
const nota = $("nota"), textos = [...T.notas];
let cual = 0;
function contar() { const t = nota.value; $("recuento").textContent = T.recuento((t.match(/\S+/g) || []).length, [...t].length); }
nota.value = textos[0];
nota.addEventListener("input", () => { textos[cual] = nota.value; contar(); });
$$("[data-nota]").forEach(b => b.addEventListener("click", () => { cual = +b.dataset.nota; nota.value = textos[cual]; contar(); abrir("notas"); }));
contar();
restablecer();

/* Calculadora: primero × y ÷, después + y −. */
const COMA = EN ? "." : ",";
let cuenta = [], numero = "0", nuevo = true, falla = false;
const leer = s => +s.replace(",", ".").replace("−", "-");
function escribir(n) {
  if (!Number.isFinite(n)) { falla = true; return T.error; }
  let s = String(+n.toPrecision(10));
  if (s.replace(/\D/g, "").length > 11) s = n.toExponential(5);
  return s.replace(".", COMA).replace(/^-/, "−");
}
function resolver(lista) {
  const p = [lista[0]];
  for (let i = 1; i < lista.length; i += 2) {
    const [o, b] = [lista[i], lista[i + 1]];
    if (o === "×") p.push(p.pop() * b); else if (o === "÷") p.push(p.pop() / b); else p.push(o === "−" ? -b : b);
  }
  return p.reduce((a, b) => a + b, 0);
}
function pulsar(k) {
  if (falla) { cuenta = []; numero = "0"; nuevo = true; falla = false; }
  let arriba = null;
  if (/^\d$/.test(k)) { numero = nuevo || numero === "0" ? k : numero.replace(/\D/g, "").length < 10 ? numero + k : numero; nuevo = false; }
  else if (k === COMA) { if (nuevo) numero = "0"; if (!numero.includes(COMA)) numero += COMA; nuevo = false; }
  else if (k === "C") { cuenta = []; numero = "0"; nuevo = true; }
  else if (k === "⌫") { numero = nuevo || numero.replace("−", "").length < 2 ? "0" : numero.slice(0, -1); }
  else if (k === "±") { if (leer(numero)) numero = numero.startsWith("−") ? numero.slice(1) : "−" + numero; }
  else if (k === "%") { numero = escribir(leer(numero) / 100); nuevo = true; }
  else if (k === "=") { const l = [...cuenta, leer(numero)]; arriba = decir(l) + " ="; numero = escribir(resolver(l)); cuenta = []; nuevo = true; }
  else { if (nuevo && cuenta.length && !recien) cuenta[cuenta.length - 1] = k; else cuenta.push(leer(numero), k); nuevo = true; }
  recien = k === "%" || k === "±";
  $("c-cuenta").textContent = arriba ?? decir(cuenta);
  $("c-valor").textContent = numero;
}
let recien = false;
const decir = l => l.map(x => typeof x === "number" ? escribir(x) : x).join(" ");
$$("[data-tecla]").forEach(b => b.addEventListener("click", () => pulsar(b.dataset.tecla)));
const TECLAS = { "*": "×", x: "×", "/": "÷", "-": "−", ".": COMA, ",": COMA, Backspace: "⌫", Delete: "C", Enter: "=" };
ventana("calculadora").addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || (e.key === "Enter" && e.target.closest("button"))) return;
  const b = $$("[data-tecla]").find(x => x.dataset.tecla === (TECLAS[e.key] || e.key));
  if (b) { e.preventDefault(); pulsar(b.dataset.tecla); }
});

/* Hora, fecha y calendario del visitante */
const f = o => new Intl.DateTimeFormat(IDIOMA, o);
const fh = f({ hour: "numeric", minute: "2-digit" }), fd = f({ weekday: "short", day: "numeric", month: "short" }), fl = f({ weekday: "long", day: "numeric", month: "long" });
const zonas = $$("[data-zona]").map(e => [e, f({ hour: "numeric", minute: "2-digit", timeZone: e.dataset.zona })]);
const mayus = s => s[0].toUpperCase() + s.slice(1);
let dia = "";
function reloj() {
  const a = new Date(), h = a.getHours();
  $("s-hora").textContent = $("w-hora").textContent = fh.format(a);
  $("s-fecha").textContent = fd.format(a);
  $("w-dia").textContent = mayus(fl.format(a));
  $("w-saludo").textContent = T.saludo[h < 6 ? 0 : h < (EN ? 12 : 14) ? 1 : h < (EN ? 18 : 21) ? 2 : 3];
  zonas.forEach(([e, z]) => { e.textContent = z.format(a); });
  if (dia !== a.toDateString()) { dia = a.toDateString(); calendario(a); }
  setTimeout(reloj, 60050 - a % 60000);
}
function calendario(a) {
  const t = $("mes"), lunes = EN ? 0 : 1, m = a.getMonth(), y = a.getFullYear();
  t.replaceChildren();
  t.createCaption().textContent = mayus(f({ month: "long", year: "numeric" }).format(a));
  const c = t.createTHead().insertRow(), cuerpo = t.createTBody(), dd = f({ weekday: "narrow" });
  for (let i = 0; i < 7; i++) c.appendChild(document.createElement("th")).textContent = dd.format(new Date(2023, 0, 1 + lunes + i));
  let d = 1 - (new Date(y, m, 1).getDay() - lunes + 7) % 7;
  for (const fin = new Date(y, m + 1, 0).getDate(); d <= fin;) {
    const r = cuerpo.insertRow();
    for (let i = 0; i < 7; i++, d++) {
      const x = r.insertCell();
      if (d < 1 || d > fin) continue;
      if (d === a.getDate()) x.appendChild(Object.assign(document.createElement("span"), { className: "hoy", textContent: d })); else x.textContent = d;
    }
  }
}
reloj();

/* Aplicaciones */
const pestanas = $$("[role=tab]");
function verPestana(p, foco) {
  for (const o of pestanas) {
    o.setAttribute("aria-selected", o === p);
    o.tabIndex = o === p ? 0 : -1;
    $(o.getAttribute("aria-controls")).hidden = o !== p;
  }
  if (foco) p.focus();
}
pestanas.forEach((p, i) => {
  p.addEventListener("click", () => verPestana(p));
  p.addEventListener("keydown", e => {
    const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: pestanas.length - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    verPestana(pestanas[(n + pestanas.length) % pestanas.length], true);
  });
});
verPestana(pestanas[0]);

/* Elecciones que cambian un trozo de la página. Al recargar, el navegador puede recordar otra: se vuelve a la de serie. */
function elegir(nombre, hacer) {
  const botones = $$(`[name=${nombre}]`);
  botones.forEach(e => { e.checked = e.defaultChecked; e.addEventListener("change", () => hacer(e.value)); });
  hacer(botones.find(e => e.checked).value);
}
elegir("punto", v => { if ($("sistema").dataset.punto !== v) { $("sistema").dataset.punto = v; $("resultado").textContent = T.puntos[v]; } });
elegir("marca", v => $$("[data-marca]").forEach(e => { e.hidden = e.dataset.marca !== v; }));
elegir("uso", v => { $("relevo").dataset.uso = v; $$("#relevo [data-e]").forEach(e => { e.textContent = v === "juego" ? e.dataset.j : e.dataset.e; }); });
elegir("so", v => $$("[data-so]").forEach(e => { e.hidden = e.dataset.so !== v; }));

/* La cápsula de los segmentos se desliza hasta la opción elegida. */
$$(".segmentos").forEach(s => {
  let antes = s.querySelector("input:checked + span");
  ["pointerdown", "focusin"].forEach(n => s.addEventListener(n, () => { antes = s.querySelector("input:checked + span"); }));
  s.addEventListener("change", e => {
    const ahora = e.target.nextElementSibling, a = antes?.getBoundingClientRect(), b = ahora.getBoundingClientRect();
    antes = ahora;
    if (!a?.width || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ahora.animate([{ transform: `translateX(${a.left - b.left}px)`, width: `${a.width}px` }, { transform: "none", width: `${b.width}px` }],
      { duration: 200, easing: "cubic-bezier(.3, 1.15, .5, 1)", pseudoElement: "::before" });
  });
});

/* Protecciones */
const llaves = $$("#lista input"), perfiles = $$("[name=perfil]");
function contarLlaves() {
  const n = llaves.filter(e => e.checked).length;
  $$("#medidor i").forEach((e, i) => e.classList.toggle("llena", i < n));
  if ($("cuantas").textContent !== T.cuantas(n)) $("cuantas").textContent = T.cuantas(n);
  const p = n === 8 ? "si" : !n ? "no" : llaves.every(e => e.checked === (e.dataset.rec === "1")) ? "rec" : "";
  perfiles.forEach(e => { e.checked = e.value === p; });
}
llaves.forEach(e => { e.checked = e.dataset.rec === "1"; e.addEventListener("change", contarLlaves); });
perfiles.forEach(e => e.addEventListener("change", () => { llaves.forEach(l => { l.checked = e.value === "si" || (e.value === "rec" && l.dataset.rec === "1"); }); contarLlaves(); }));
contarLlaves();

/* Copiar una orden */
$$(".orden button").forEach(b => b.addEventListener("click", async () => {
  const code = b.parentElement.querySelector("code");
  let bien = true;
  try { await navigator.clipboard.writeText(code.textContent); } catch {
    bien = false;
    getSelection().selectAllChildren(code);
  }
  b.textContent = bien ? T.copiado : T.noCopiado;
  setTimeout(() => { b.textContent = T.copiar; }, 2500);
}));

/* Menú de la cabecera en pantallas estrechas: se cierra al elegir o con Escape. */
const plegable = document.querySelector(".menu");
plegable.addEventListener("click", e => { if (e.target.closest("a")) plegable.open = false; });
plegable.addEventListener("keydown", e => { if (e.key === "Escape") { plegable.open = false; plegable.firstElementChild.focus(); } });
