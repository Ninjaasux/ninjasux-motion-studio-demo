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
let corre = !quieto && !ahorra, visible = true;
const viste = () => { const n = alto.matches ? "v/linea-v" : "v/linea-h"; fondo.poster = n + ".jpg?v=2"; if (corre && !fondo.src.includes(n)) fondo.src = n + ".mp4?v=2"; };
const pon = (si) => { corre = si; viste(); si && visible ? toca(fondo) : fondo.pause(); pausa.textContent = si ? "Pausar" : "Reproducir"; pausa.setAttribute("aria-label", si ? "Pausar el vídeo de fondo" : "Reproducir el vídeo de fondo"); };
pausa.onclick = () => pon(!corre); alto.onchange = () => pon(corre); pon(corre);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; corre && visible ? toca(fondo) : fondo.pause(); }).observe(fondo);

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
idea.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); idea.form.requestSubmit(); } });

// cine: cualquier vídeo, grande y con sonido
const cine = $("#cine"), grande = $("video", cine);
document.addEventListener("click", (e) => { const b = e.target.closest("[data-ver]"); if (!b) return; grande.src = b.dataset.ver; $("b", cine).textContent = b.dataset.titulo || ""; cine.showModal(); fondo.pause(); toca(grande); });
$(".cerrar").onclick = () => cine.close(); cine.addEventListener("click", (e) => e.target === cine && cine.close());
cine.addEventListener("close", () => { if (cine.open) return; grande.pause(); grande.removeAttribute("src"); grande.load(); corre && visible && toca(fondo); });

// ejemplos: el que está a la vista se mueve
const TIRA = ["maradona", "olla", "editorial", "mansamusa", "cuasar", "aguacate", "palomitas", "producto", "cebolla", "torre", "gesto", "satelite"];
const vivos = new IntersectionObserver((es) => es.forEach((e) => { const si = e.intersectionRatio > 0.7 && !quieto && !ahorra; e.target.closest(".pelicula").classList.toggle("viva", si); si ? toca(e.target) : e.target.pause(); }), { threshold: [0, 0.71] });
fetch("crear/ejemplos.json").then((r) => r.json()).then((L) => {
  const de = Object.fromEntries(L.map((x) => [x.id, x]));
  $("#tira").innerHTML = TIRA.map((id) => de[id]).filter(Boolean).map((x) => `<button type="button" class="pelicula${x.forma === "h" ? " ancha" : ""}" data-ver="crear/${esc(x.video)}" data-titulo="${esc(x.titulo)}" aria-label="Ver «${esc(x.titulo)}» con sonido"><video muted loop playsinline preload="none" poster="crear/${esc(x.poster)}" src="crear/${esc(x.clip)}"></video><span>${esc(x.titulo)}</span></button>`).join("");
  $$(".pelicula video").forEach((v) => vivos.observe(v));
}).catch(() => { $("#tira").hidden = $(".flechas").hidden = true; });
$$("[data-mueve]").forEach((b) => (b.onclick = () => $("#tira").scrollBy({ left: b.dataset.mueve * innerWidth * 0.7, behavior: quieto ? "auto" : "smooth" })));

// pedidos para copiar
$$("#pedidos li").forEach((li) => {
  const b = document.createElement("button"), t = $("p", li).textContent; b.type = "button"; b.textContent = "Copiar"; b.setAttribute("aria-label", "Copiar: " + t); li.append(b);
  b.onclick = async () => { try { await navigator.clipboard.writeText(t); b.textContent = "Copiado"; b.classList.add("ya"); } catch { getSelection().selectAllChildren($("p", li)); b.textContent = "Usa Ctrl+C"; } setTimeout(() => { b.textContent = "Copiar"; b.classList.remove("ya"); }, 1800); };
});

// estilos
const lista = $("#lista"), visor = $("#visor");
fetch("crear/estilos.json").then((r) => r.json()).then(({ estilos: E }) => {
  $$("[data-estilos]").forEach((e) => (e.textContent = E.length));
  lista.innerHTML = E.map((x, i) => `<li><button type="button" data-i="${i}" aria-pressed="false">${esc(x.nombre)}</button></li>`).join("");
  let hay = -1;
  const elige = (i) => { if (i === hay) return; hay = i; const x = E[i]; $$("button", lista).forEach((b) => b.setAttribute("aria-pressed", +b.dataset.i === i)); visor.poster = "crear/" + x.img; if (x.muestra) { visor.src = "crear/" + x.muestra; if (!quieto) toca(visor); } else { visor.removeAttribute("src"); visor.load(); } visor.setAttribute("aria-label", "Muestra del estilo " + x.nombre); $("#visor-para").textContent = x.para; $("#visor-crear").href = "crear/?de=inicio&idea=" + encodeURIComponent((x.pedidos || [])[0] || x.frase || ""); };
  const deBoton = (e) => { const b = e.target.closest("[data-i]"); if (b) elige(+b.dataset.i); };
  lista.addEventListener("pointerover", (e) => e.pointerType === "mouse" && deBoton(e)); lista.addEventListener("focusin", deBoton); lista.addEventListener("click", deBoton);
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { hay < 0 ? elige(0) : !quieto && visor.src && toca(visor); } else visor.pause(); }).observe($("#estilos"));
}).catch(() => { $("#estilos").hidden = true; });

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
