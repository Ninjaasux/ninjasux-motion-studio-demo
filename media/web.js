// Portada de ninjasuxstudio.com. Los ejemplos y los estilos salen de crear/ejemplos.json y crear/estilos.json (los mismos de «Crear vídeo»).
// Enlaces de pago de los planes: media/planes.js. Píxel: media/pixel.js.
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches, ahorra = !!navigator.connection?.saveData;
const toca = (v) => v.play().catch(() => {});
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// la luz de cada mundo
$$("[data-luz]").forEach((s) => s.style.setProperty("--c", s.dataset.luz));
const luz = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && document.documentElement.style.setProperty("--luz", e.target.dataset.luz)), { rootMargin: "-45% 0px -45%" });
$$("[data-luz]").forEach((s) => luz.observe(s));
const cab = $("#cabecera"), mide = () => cab.classList.toggle("baja", scrollY > innerHeight * 0.6);
addEventListener("scroll", mide, { passive: true }); mide();

// portada: vertical en el celular, horizontal en lo demás; quieta si la persona pide menos movimiento o ahorra datos
const fondo = $(".fondo"), pausa = $(".pausa"), alto = matchMedia("(max-aspect-ratio:4/5)");
let corre = !quieto && !ahorra, visible = false;
const viste = () => { const n = alto.matches ? "v/linea-v" : "v/linea-h"; fondo.poster = n + ".jpg?v=2"; if (corre && !fondo.src.includes(n)) fondo.src = n + ".mp4?v=2"; };
const pon = (si) => { corre = si; viste(); si && visible ? toca(fondo) : fondo.pause(); pausa.textContent = si ? "Pausar" : "Reproducir"; pausa.setAttribute("aria-label", si ? "Pausar el vídeo de fondo" : "Reproducir el vídeo de fondo"); };
pausa.onclick = () => pon(!corre); alto.onchange = () => pon(corre); pon(corre);
// el mundo de la portada sigue detrás de la página: se ve por las secciones .ventana, se acerca al bajar y descansa cuando nada lo deja ver
const cielo = $(".cielo"), ventanas = $$(".ventana"), sombra = $(".sombra"), velo = $(".velo"), titular = $(".portada h1"), pieza = $(".portada .pie"), muro = $("#muro");
const mundo = () => {
  const H = innerHeight, v = ventanas.map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.bottom > 0 && r.top < H).sort((a, b) => Math.min(b[1].bottom, H) - Math.max(b[1].top, 0) - Math.min(a[1].bottom, H) + Math.max(a[1].top, 0))[0];
  if (!!v !== visible) { visible = !!v; cielo.style.visibility = v ? "" : "hidden"; corre && visible && !cine.open ? toca(fondo) : fondo.pause(); }
  if (!v) return;
  const [e, r] = v, inicio = e === ventanas[0], p = inicio ? Math.min(1, Math.max(0, -r.top / H)) : Math.min(1, Math.max(0, (H - r.top) / (H + r.height)));
  velo.style.opacity = inicio ? 1 : 0; sombra.style.opacity = inicio ? p * 0.5 : e.id ? 0.56 : 0.42;
  if (quieto) return;
  fondo.style.transform = inicio ? `scale(${1 + p * 0.28})` : `translateY(${(0.5 - p) * 7}%) scale(${1.34 - p * 0.18})`;
  if (inicio) { titular.style.transform = `translateY(${-p * H * 0.16}px) scale(${1 + p * 0.16})`; pieza.style.transform = `translateY(${p * H * 0.2}px)`; }
  if (e.id === "ejemplos") $$(".hilera", muro).forEach((f, i) => { const m = muro.getBoundingClientRect(), t = Math.min(1, Math.max(0, (H - m.top) / (H + m.height))), sobra = Math.max(0, f.scrollWidth - innerWidth); f.style.transform = `translate3d(${-sobra * (i ? 1 - t : t)}px,0,0)`; });
};
let turno = 0; const pideMundo = () => (turno ||= requestAnimationFrame(() => { turno = 0; mundo(); }));

// la caja de la idea: propone temas mientras está vacía
const IDEAS = ["Por qué el café de especialidad cuesta más", "Qué es un cuásar, en 15 segundos", "La ruta del aguacate, de Michoacán a tu mesa", "Por qué Bolivia perdió el mar", "Mi app, explicada en 20 segundos"], idea = $("#idea");
if (!quieto) {
  let i = 0, j = IDEAS[0].length, borra = true;
  const teclea = () => {
    if (idea.value || document.activeElement === idea) { idea.placeholder = IDEAS[i]; j = IDEAS[i].length; borra = true; return setTimeout(teclea, 1500); }
    if (borra && j <= 0) { borra = false; i = (i + 1) % IDEAS.length; }
    j += borra ? -1 : 1; idea.placeholder = IDEAS[i].slice(0, j) || " ";
    if (!borra && j >= IDEAS[i].length) { borra = true; return setTimeout(teclea, 2400); }
    setTimeout(teclea, borra ? 18 : 46);
  };
  setTimeout(teclea, 3200);
}
// la idea viaja en el #, que se queda en el navegador (en ?idea= la vería el servidor de la página)
idea.form.addEventListener("submit", (e) => { e.preventDefault(); location.href = "crear/" + (idea.value.trim() ? "#idea=" + encodeURIComponent(idea.value.trim()) : ""); });
idea.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); idea.form.requestSubmit(); } });

// cine: cualquier vídeo, grande y con sonido
const cine = $("#cine"), grande = $("video", cine);
document.addEventListener("click", (e) => { const b = e.target.closest("[data-ver]"); if (!b) return; grande.src = b.dataset.ver; $("b", cine).textContent = b.dataset.titulo || ""; cine.showModal(); fondo.pause(); toca(grande); });
$(".cerrar").onclick = () => cine.close(); cine.addEventListener("click", (e) => e.target === cine && cine.close());
cine.addEventListener("close", () => { if (cine.open) return; grande.pause(); grande.removeAttribute("src"); grande.load(); corre && visible && toca(fondo); });

// muro: dos filas que corren en sentido contrario al bajar; se mueven los que están a la vista
const MURO = [["gta", "maradona", "cuasar", "crece", "jornada", "santa", "torre", "aceite"], ["cafe", "viaje", "megaobra", "qubits", "mansamusa", "banqueta", "ruta", "palomitas"]];
const MAS = { jornada: "Por qué trabajas 8 horas", qubits: "Qué es un cúbit" }; // están en v/, no en la lista de «Crear vídeo»
const vivos = new IntersectionObserver((es) => es.forEach((e) => (e.intersectionRatio > 0.45 && !quieto && !ahorra ? toca(e.target) : e.target.pause())), { threshold: [0, 0.46] });
const ejemplos = fetch("crear/ejemplos.json").then((r) => r.json()).then((L) => Object.fromEntries(L.map((x) => [x.id, { ...x, poster: "crear/" + x.poster, clip: "crear/" + x.clip, video: "crear/" + x.video }])));
ejemplos.then((de) => {
  for (const k in MAS) de[k] = { titulo: MAS[k], forma: "v", poster: `media/pasarela/${k}.webp`, clip: `media/pasarela/${k}-c.mp4`, video: `v/${k}.mp4` };
  muro.innerHTML = MURO.map((f) => `<div class="hilera">${f.map((id) => de[id]).filter(Boolean).map((x) => `<button type="button"${x.forma === "h" ? ' class="ancha"' : ""} data-ver="${esc(x.video)}" data-titulo="${esc(x.titulo)}" aria-label="Ver «${esc(x.titulo)}» con sonido"><video muted loop playsinline preload="none" poster="${esc(x.poster)}" src="${esc(x.clip)}"></video><span>${esc(x.titulo)}</span></button>`).join("")}</div>`).join("");
  $$("video", muro).forEach((v) => vivos.observe(v)); if (quieto) muro.style.overflowX = "auto"; mundo();
}).catch(() => (muro.hidden = true));
muro.addEventListener("focusin", (e) => { const f = e.target.closest(".hilera"), r = e.target.getBoundingClientRect(); if (e.target.matches(":focus-visible") && (r.left < 0 || r.right > innerWidth)) f.style.transform = `translate3d(${Math.min(0, innerWidth / 2 - e.target.offsetLeft - r.width / 2)}px,0,0)`; });

// estilos: la pasarela. Cada estilo enseña su mejor ejemplo; si no tiene, su muestra
const ORDEN = ["imprenta", "producto", "apppromo", "estadio", "satelite", "luz", "documental", "acuarela", "mac", "cine", "rutahistorica", "lente", "persona", "viaje", "personaje", "explicadorui", "realista", "archivo", "bitono", "mapas", "rapido", "espacio", "cleanui", "entrevista", "editorial"];
const EJEMPLO = { editorial: "corte", espacio: "gesto", cleanui: "interfaz", producto: "producto", explicadorui: "explicador", mac: "mac", documental: "mansamusa", archivo: "santa", mapas: "aguacate", rutahistorica: "ruta", viaje: "viaje", satelite: "satelite", persona: "cebolla", luz: "luz", imprenta: "olla", acuarela: "corcholata", lente: "nubes", cine: "cine", realista: "palomitas", rapido: "diorama", estadio: "maradona" };
const AURA = { editorial: "#6f2a2c", espacio: "#613850", cleanui: "#755024", apppromo: "#1f7a4a", producto: "#395d60", explicadorui: "#687920", mac: "#406e2b", documental: "#6d492c", archivo: "#6d3c2c", bitono: "#3b3762", mapas: "#4d5643", rutahistorica: "#515c3d", viaje: "#683731", satelite: "#655134", persona: "#5a473f", luz: "#3d495c", imprenta: "#267367", acuarela: "#6c4c2d", lente: "#4e4356", cine: "#284971", realista: "#7a4b1f", personaje: "#784321", rapido: "#5b6336", entrevista: "#2f476a", estadio: "#363d63" };
Promise.all([ejemplos, fetch("crear/estilos.json").then((r) => r.json())]).then(([de, { estilos }]) => {
  const S = $("#estilos"), riel = $(".riel", S), fila = $("#fila"), rayas = $("#rayas"), puesto = (x) => (ORDEN.indexOf(x.id) + 1 || 99);
  const E = [...estilos].sort((a, b) => puesto(a) - puesto(b)).map((x) => {
    const j = x.id === "apppromo" ? { titulo: "Anuncio de app", forma: "v", poster: "crear/" + x.img, video: "media/pasarela/apppromo.mp4" } : de[EJEMPLO[x.id]];
    return { ...x, forma: j?.forma ?? (x.forma === "h" ? "h" : "v"), poster: j?.poster ?? "crear/" + x.img, corre: j?.video ?? (x.muestra ? "crear/" + x.muestra : ""), ver: j?.video, titulo: j?.titulo ?? x.nombre };
  }), n = E.length;
  $$("[data-estilos]").forEach((e) => (e.textContent = n));
  fila.innerHTML = E.map((x) => `<button type="button"${x.forma === "h" ? ' class="ancha"' : ""}${x.ver ? ` data-ver="${esc(x.ver)}" data-titulo="${esc(x.titulo)}"` : ""} aria-label="${esc(x.nombre)}${x.ver ? ": ver con sonido" : ""}"><img src="${esc(x.poster)}" alt="" loading="lazy"><span>${esc(x.nombre)}</span></button>`).join("");
  if (quieto) return;
  S.classList.add("viva"); rayas.innerHTML = E.map((x) => `<i title="${esc(x.nombre)}"></i>`).join("");
  const T = $$("button", fila), R = $$("i", rayas), nombre = $("#es-nombre"), para = $("#es-para"), ver = $("#es-ver"), pide = $("#es-crear");
  T.forEach((b) => { b.tabIndex = -1; b.removeAttribute("data-ver"); });
  let X = [], W, H, va = -1, pos = -1, cerca = false, cuadro = 0, espera = 0;
  const mide = () => {
    W = innerWidth; H = fila.clientHeight; let x = 0, antes = 0;
    X = T.map((b, i) => { const h = E[i].forma === "h", w = h ? Math.min(H * 1.55, W * 0.86) : Math.min((H * 9) / 16, W * 0.72), alto = h ? (w * 9) / 16 : (w * 16) / 9; b.style.width = w + "px"; b.style.height = alto + "px"; b.style.margin = `${-alto / 2}px 0 0 ${-w / 2}px`; x += i ? antes / 2 + w / 2 + Math.max(16, W * 0.022) : 0; antes = w; return x; });
  };
  const elige = (i) => {
    va = i; const x = E[i]; nombre.textContent = x.nombre; para.textContent = x.para; $("#van").textContent = String(i + 1).padStart(2, "0"); S.style.setProperty("--a", AURA[x.id] ?? "#3a3f4a");
    pide.href = "crear/#idea=" + encodeURIComponent((x.pedidos || [])[0] || x.frase || "") + (EJEMPLO[x.id] ? "&ej=" + EJEMPLO[x.id] : "&est=" + x.id); ver.style.visibility = x.ver ? "" : "hidden"; ver.dataset.ver = x.ver || ""; ver.dataset.titulo = x.titulo;
    R.forEach((r, k) => r.classList.toggle("va", k === i)); T.forEach((b, k) => { if (k !== i) { b.classList.remove("toca"); $("video", b)?.pause(); if (Math.abs(k - i) > 2) $("video", b)?.remove(); } });
    clearTimeout(espera); if (!ahorra) espera = setTimeout(anima, 160);
  };
  // solo se mueve el del centro, y en su calidad completa
  const anima = () => {
    const b = T[va], x = E[va]; if (!b || !x.corre || !cerca) return;
    let v = $("video", b); if (!v) { v = document.createElement("video"); Object.assign(v, { muted: true, loop: true, playsInline: true, src: x.corre }); v.addEventListener("playing", () => b.classList.toggle("toca", T[va] === b)); b.append(v); } toca(v);
  };
  const dibuja = () => {
    const k = Math.min(n - 2, Math.floor(pos)), f = Math.min(1, Math.max(0, (pos - k - 0.18) / 0.64)), t = f * f * (3 - 2 * f), cx = X[k] + (X[k + 1] - X[k]) * t;
    T.forEach((b, i) => { const dx = X[i] - cx, d = dx / (W * 0.5), a = Math.min(1.6, Math.abs(d)), fuera = a >= 1.6; b.style.visibility = fuera ? "hidden" : "visible"; if (fuera) return; b.style.transform = `translate3d(${dx * (1 - a * 0.08)}px,0,${-a * 340}px) rotateY(${-Math.max(-1, Math.min(1, d)) * 34}deg)`; b.style.setProperty("--o", Math.min(0.72, a * 0.62)); b.style.zIndex = 50 - Math.round(a * 20); });
    const c = Math.round(k + t); if (c !== va) elige(c);
  };
  const recorre = () => riel.offsetHeight - innerHeight, meta = () => Math.min(1, Math.max(0, -riel.getBoundingClientRect().top / recorre())) * (n - 1);
  const paso = () => { cuadro = 0; if (!cerca) return; const m = meta(); pos = pos < 0 || Math.abs(m - pos) > 6 ? m : pos + (m - pos) * 0.16; if (Math.abs(m - pos) < 0.002) pos = m; dibuja(); if (pos !== m) cuadro = requestAnimationFrame(paso); };
  const anda = () => { if (cerca && !cuadro) cuadro = requestAnimationFrame(paso); };
  const ve = (i) => scrollTo({ top: scrollY + riel.getBoundingClientRect().top + (Math.min(n - 1, Math.max(0, i)) / (n - 1)) * recorre(), behavior: "smooth" });
  $$("[data-mueve]", S).forEach((b) => (b.onclick = () => ve(Math.round(meta()) + +b.dataset.mueve))); R.forEach((r, i) => (r.onclick = () => ve(i))); T.forEach((b, i) => (b.onclick = () => (i === va ? E[i].ver && ver.click() : ve(i))));
  mide(); pos = 0; dibuja(); addEventListener("scroll", anda, { passive: true });
  let an = innerWidth, al = innerHeight; addEventListener("resize", () => { if (an === innerWidth && an <= 820 && Math.abs(al - innerHeight) < 130) return; an = innerWidth; al = innerHeight; mide(); dibuja(); anda(); });
  new IntersectionObserver(([e]) => { cerca = e.isIntersecting; cerca ? (anda(), anima()) : T.forEach((b) => $("video", b)?.pause()); }, { rootMargin: "20% 0px" }).observe(riel);
}).catch(() => { $("#estilos").hidden = true; });

// el regalo de CapCut: las piezas caen en la copia al llegar
const mesa = $(".mesa"); if (!quieto) { mesa.classList.add("espera"); new IntersectionObserver(([e], o) => { if (e.isIntersecting) { mesa.classList.remove("espera"); o.disconnect(); } }, { threshold: 0.6 }).observe(mesa); }

addEventListener("scroll", pideMundo, { passive: true }); addEventListener("resize", pideMundo); mundo();

// cuentas
const n = $("#n"), c = $("#c"), saca = () => { $("#o-n").textContent = n.value; $("#o-c").textContent = "US$" + c.value; $("#t-otro").textContent = "US$" + (n.value * c.value * 12).toLocaleString("en-US"); };
n.oninput = c.oninput = saca; $("#calc").onsubmit = (e) => e.preventDefault(); saca();

// oferta de fundador: número real (api) y cuenta atrás; al terminar se cambia sola por los planes de pago único
(() => {
  const fin = Date.parse("2027-01-01T06:00:00Z"); // 31 de diciembre, medianoche de Ciudad de México
  const cambia = () => { $$("[data-fundador]").forEach((e) => (e.hidden = true)); $$("[data-despues]").forEach((e) => (e.hidden = false)); };
  if (Date.now() >= fin) return cambia();
  fetch("https://api.ninjasuxstudio.com/v1/fundadores").then((r) => r.json()).then((j) => { if (j?.fundadores) $$("[data-fundadores]").forEach((e) => (e.textContent = j.fundadores)); }).catch(() => {});
  const dos = (x) => String(x).padStart(2, "0"), pon = (k, v) => $$(`[data-r="${k}"]`).forEach((e) => (e.textContent = v));
  let reloj;
  const pinta = () => {
    const s = (fin - Date.now()) / 1000; if (s <= 0) { clearInterval(reloj); return cambia(); }
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600);
    $$("[data-cuenta]").forEach((e) => (e.textContent = d > 1 ? `Quedan ${d} días` : d === 1 ? "Queda 1 día" : h > 0 ? `Quedan ${h} h` : "Última hora"));
    pon("d", d); pon("h", dos(h)); pon("m", dos(Math.floor((s % 3600) / 60)));
  };
  pinta(); reloj = setInterval(pinta, 15000);
})();

// un enlace a una pregunta (#reembolsos, #tiempos) la abre
const abre = () => { const d = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (d?.tagName === "DETAILS") d.open = true; };
addEventListener("hashchange", abre); abre();
