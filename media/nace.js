// La frase que se vuelve vídeo al bajar (#nace) y el estudio de cerca (#como). Usa $, $$, quieto, ahorra y toca de media/web.js.
// Los cuadros son del ejemplo «De la cereza a tu taza» (ejemplos/cafe-editorial), sin fondo, en un solo archivo: media/nace/cafe.bin
(() => {
  const S = $("#nace"); if (!S) return;
  const PESOS = [3800,3879,3986,4006,4154,4054,4306,5822,6081,6143,6286,6553,5681,5689,5701,5716,5559,6066,5982,5083,4817,4877,4982,4924,5132,6038,6842,7563,7826,8647,8823,9199,9322,9218,8766,7497,6437,5130,3903,4255,4169,4300,4289,4248,4261,4275,4212,4246,6839,7164,7352,7097,7451,7625,7584,7696,7711,7565,7656,7739,7780,7689,7568,7278,7838,7477,8001,8052,8343,8020,8065,8200,8052,8310,8351,8468,12356,12513,12886,12904,12682,12513,12295,12262,12296,12287,12419,12449,12453,12703,12560,12345,12481,12382,12422,12482,12477,12215,12369,12144,10077,8828,7612,6100,3514,3471,3155,2721,2755,2693,3061,3497,3757,4083,4324,5101,5440,5578,6274,6551,6743,7062,7246,7501,7971,8339,8386,8686,8717,8764,8771,8772];
  const CORTES = [0, 14, 37, 63, 100, 131]; // primer cuadro de cada frase, y el último
  const VOZ = [0, 3.04, 6.79, 9.77, 12.45, 16.83]; // segundos reales en que empieza cada frase
  const ONDA = [74,71,61,84,65,86,46,33,81,55,83,70,60,33,91,57,36,4,50,38,81,56,57,85,46,13,0,22,59,85,78,73,80,83,50,84,69,60,75,49,37,81,83,79,83,55,9,78,71,66,53,68,60,41,9,8,53,19,71,20,1,0,79,64,81,58,71,57,78,49,15,4,60,80,42,81,45,85,68,35,44,72,54,48,67,28,17,12,0,69,99,70,73,93,30,88,87,52,86,71,71,60,83,21,43,46,56,64,37,69,42,28,4,8,61,65,88,86,88,23,51,55,50,50,88,76,75,21,4,29,90,90,92,74,45,29,36,54,41,71,19,1,1,1,1,1,1,1,1,0];
  $(".onda", S).innerHTML = `<path d="${ONDA.map((v, i) => `M${i * 4 + 2} ${32 - 2 - v * 0.29}V${32 + 2 + v * 0.29}`).join("")}" stroke="currentColor" stroke-width="2.4"/>`;
  const clips = $$(".clips li", S), DUR = VOZ[5];
  clips.forEach((c, i) => (c.style.flex = `${VOZ[i + 1] - VOZ[i]} 1 0`));
  if (quieto || ahorra) return;

  const pista = $(".pista", S), lienzo = $("#objeto"), ctx = lienzo.getContext("2d"), marco = $(".marco", S), video = $("video", marco), lineas = $$(".lineas>li", S), montaje = $(".montaje", S), aguja = $(".aguja", S), tiempo = $(".tiempo", S);
  const palabras = $$(".frase h2 span", S), hueco = $(".frase h2 i", S), con = $(".con", S);
  lineas.forEach((l) => { const q = $("q", l); q.innerHTML = q.textContent.split(" ").map((w) => `<span>${w}</span>`).join(" "); });
  const trozo = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a))), suave = (x) => x * x * (3 - 2 * x), entre = (a, b, t) => a + (b - a) * t;

  // cuadros: se bajan juntos y solo se guardan abiertos los que rodean al actual (todos abiertos serían 270 MB de memoria)
  let trozos = null, puesto = -1; const abiertos = new Map();
  const carga = async () => {
    const r = await fetch("media/nace/cafe.bin"); if (!r.ok) throw new Error("cuadros " + r.status);
    const b = await r.arrayBuffer(); let o = 0; const T = PESOS.map((n) => new Blob([b.slice(o, (o += n))], { type: "image/avif" }));
    (await createImageBitmap(T[0])).close(); trozos = T; pide(0);
  };
  const pide = (i) => {
    if (!trozos) return;
    for (let d = 0; d <= 16; d++) for (const k of [i + d, i - d]) if (k >= 0 && k < trozos.length && !abiertos.has(k)) { abiertos.set(k, null); createImageBitmap(trozos[k]).then((m) => { if (!abiertos.has(k)) return m.close(); abiertos.set(k, m); if (k === cuadro) pinta(k); }, () => abiertos.delete(k)); }
    for (const [k, m] of abiertos) if (Math.abs(k - i) > 26) { m?.close(); abiertos.delete(k); }
  };
  let cuadro = 0;
  const pinta = (i) => { const m = abiertos.get(i); if (!m || puesto === i) return; ctx.clearRect(0, 0, 680, 705); ctx.drawImage(m, 0, 0, 680, 705); puesto = i; };

  // medidas: dónde vive el objeto en cada momento
  let M; const mide = () => {
    const W = innerWidth, H = S.querySelector(".escena").clientHeight, movil = W <= 820, eje = W / 2 + Math.min(W, 1500) * 0.235, e = S.querySelector(".escena").getBoundingClientRect();
    palabras.forEach((p) => (p.style.transform = "")); const h = hueco.getBoundingClientRect();
    const donde = palabras.map((s) => { const r = s.getBoundingClientRect(); return [r.left + r.width / 2, r.top - e.top + r.height / 2]; }), lejos = donde.map(([x, y]) => Math.hypot(x - h.left, y - h.top + e.top)), tope = Math.max(...lejos);
    const w0 = (h.width * 0.8) / 0.3; // la cereza ocupa 0.30 del ancho del cuadro y su centro está en (0.5, 0.518)
    const nace = { x: h.left + h.width / 2 - w0 * 0.5, y: h.top - e.top + h.height * 0.5 - w0 * 1.037 * 0.518, w: w0 };
    const cab = 104, w1 = movil ? Math.min(W * 0.92, H * 0.45) : Math.min(W * 0.47, (H - cab) * 0.9);
    const vive = movil ? { x: (W - w1) / 2, y: cab + 8, w: w1 } : { x: eje - w1 / 2, y: cab + (H - cab - w1 * 1.037) / 2, w: w1 };
    const alto = movil ? H * 0.43 : Math.min(H - cab - 56, 780), ancho = (alto * 9) / 16;
    const f = movil ? { x: (W - ancho) / 2, y: cab + 10, w: ancho, h: alto } : { x: eje - ancho / 2, y: cab + (H - cab - alto) / 2, w: ancho, h: alto };
    M = { palabras: donde.map((d, i) => [...d, lejos[i] / tope]), nace, vive, f, fin: { x: f.x, y: f.y + alto * (260 / 1920), w: ancho }, W, H, recorre: pista.offsetHeight - H, ancho: tiempo.clientWidth };
    marco.style.width = f.w + "px"; marco.style.height = f.h + "px";
  };

  const coloca = (el, a) => (el.style.transform = `translate3d(${a.x}px,${a.y}px,0) scale(${a.w / 680})`);
  let p = -1, viendo = false;
  const dibuja = (x) => {
    // 0–.13 la frase suelta su cereza · .13–.73 cinco frases · .73–.84 se cierra el marco · .84–1 es un vídeo
    const sale = trozo(x, 0.025, 0.12), entra = suave(trozo(x, 0.035, 0.135)), cierra = suave(trozo(x, 0.735, 0.83));
    const mez = (a, b, t) => ({ x: entre(a.x, b.x, t), y: entre(a.y, b.y, t), w: entre(a.w, b.w, t) }), obj = cierra > 0 ? mez(M.vive, M.fin, cierra) : mez(M.nace, M.vive, entra), cx = obj.x + obj.w / 2, cy = obj.y + obj.w * 0.537;
    // las palabras se meten en la cereza, primero las más cercanas
    palabras.forEach((s, i) => { const [px, py, r] = M.palabras[i], t = suave(trozo(sale, r * 0.4, r * 0.4 + 0.6)), v = t * t; s.style.opacity = 1 - trozo(t, 0.3, 0.85); s.style.transform = `translate3d(${(cx - px) * v}px,${(cy - py) * v}px,0) scale(${1 - 0.86 * v})`; });
    con.style.opacity = 1 - trozo(sale, 0, 0.4);
    coloca(lienzo, obj);

    const t5 = trozo(x, 0.12, 0.725) * 5, k = Math.min(4, Math.floor(t5)), dentro = t5 - k;
    cuadro = Math.round(entre(CORTES[k], CORTES[k + 1], trozo(dentro, k ? 0.02 : 0.16, 0.8)));
    pide(cuadro); pinta(cuadro);
    lineas.forEach((l, i) => {
      const a = i === k && x > 0.1 && x < 0.76 ? Math.min(i ? trozo(dentro, 0, 0.1) : trozo(x, 0.105, 0.14), i < 4 ? 1 - trozo(dentro, 0.93, 1) : 1 - trozo(x, 0.725, 0.75)) : 0;
      l.style.opacity = a; l.style.visibility = a ? "visible" : "hidden"; l.style.transform = `translateY(${(1 - a) * (dentro > 0.5 ? -22 : 22)}px)`;
      if (a) { const P = $$("q span", l), n = Math.round(trozo(dentro, 0.04, 0.6) * P.length); P.forEach((s, j) => s.classList.toggle("ya", j < n)); }
    });

    const ya = trozo(x, 0.825, 0.85);
    marco.style.opacity = trozo(x, 0.745, 0.79); marco.style.transform = `translate3d(${M.f.x - M.f.w * 0.3 * (1 - cierra)}px,${M.f.y - M.f.h * 0.3 * (1 - cierra)}px,0) scale(${1 + 0.6 * (1 - cierra)})`;
    video.style.opacity = ya; lienzo.style.opacity = 1 - ya;
    const m = trozo(x, 0.765, 0.81); montaje.style.opacity = m; montaje.style.visibility = m ? "visible" : "hidden";
    clips.forEach((c, i) => (c.style.transform = `scaleX(${suave(trozo(x, 0.765 + i * 0.01, 0.8 + i * 0.01))})`));
    if (ya > 0 !== viendo) { viendo = ya > 0; if (viendo) { if (video.readyState) video.currentTime = 15.4; toca(video); } else video.pause(); }
    const s = viendo ? video.currentTime : 15.4 * trozo(x, 0.77, 0.825); aguja.style.transform = `translateX(${(s / DUR) * M.ancho}px)`;
    clips.forEach((c, i) => c.classList.toggle("viva", s >= VOZ[i] && s < VOZ[i + 1]));
  };

  // si los cuadros no llegan, la sección queda como una página normal: se quita solo lo que puso la animación
  let roto = false; const normal = () => {
    roto = true; cerca = false; S.classList.remove("viva");
    [lienzo, marco, montaje, con, video, ...lineas, ...palabras, ...clips].forEach((x) => Object.assign(x.style, { opacity: "", visibility: "", transform: "", width: "", height: "" })); toca(video);
  };
  let cerca = false, reloj = 0;
  const paso = () => {
    reloj = 0; if (!cerca) return;
    const meta = Math.min(1, Math.max(0, -pista.getBoundingClientRect().top / M.recorre));
    p = p < 0 || Math.abs(meta - p) > 0.25 ? meta : p + (meta - p) * 0.2; if (Math.abs(meta - p) < 0.0002) p = meta;
    dibuja(p); if (p !== meta || viendo) reloj = requestAnimationFrame(paso);
  };
  const anda = () => { if (cerca && !reloj) reloj = requestAnimationFrame(paso); };
  S.classList.add("viva"); mide(); dibuja(0);
  document.fonts?.ready.then(() => { if (!roto) { mide(); anda(); } });
  addEventListener("scroll", anda, { passive: true });
  // en el celular la barra del navegador cambia el alto al bajar: solo se vuelve a medir si cambia el ancho o cambia mucho
  let an = innerWidth, al = innerHeight; addEventListener("resize", () => { if (roto || (an === innerWidth && Math.abs(al - innerHeight) < 130 && an <= 820)) return; an = innerWidth; al = innerHeight; mide(); dibuja(Math.max(0, p)); anda(); });
  new IntersectionObserver(([e]) => {
    if (roto) return;
    cerca = e.isIntersecting; if (!cerca) { video.pause(); viendo = false; return; }
    if (!video.src) { video.src = "v/cafe-editorial.mp4"; video.preload = "auto"; carga().catch(normal); }
    anda();
  }, { rootMargin: "120% 0px" }).observe(pista);
})();

// El estudio: capturas reales que una cámara recorre sola (y a mano con sus botones)
$$(".estudio[data-pasos]").forEach((E) => {
  const TODOS = JSON.parse(E.dataset.pasos), lente = $(".lente", E), camara = $(".camara", E), fotos = $$("img", camara), botones = $$(".mandos button", E), puntero = $(".puntero", E), chico = matchMedia("(max-width:820px)"), DUR = 3600;
  // cada paso: f foto, b botón, d y m el trozo que se mira en computadora y en celular [x, y, ancho] en fracciones (sin «d», solo sale en el celular), c dónde va el puntero
  let P, s = null, reloj = 0, manual = quieto, vista = false;
  const prepara = () => { P = TODOS.filter((x) => chico.matches || x.d); botones.forEach((b, k) => b.style.setProperty("--pausa", P.filter((x) => x.b === k).length * DUR + "ms")); };
  const encuadra = () => {
    const [x, y, w] = chico.matches ? s.m : s.d, L = lente.clientWidth, z = 1 / w, base = (L * lente.dataset.h) / lente.dataset.w;
    camara.style.height = base + "px"; camara.style.setProperty("--z", 1 / Math.sqrt(z));
    camara.style.transform = `translate(${-x * L * z}px,${-Math.min(y * base * z, Math.max(0, base * z - lente.clientHeight))}px) scale(${z})`;
  };
  const ve = (n) => {
    s = P[n]; const este = s; encuadra(); botones.forEach((b, k) => b.setAttribute("aria-pressed", k === s.b));
    const muestra = () => fotos.forEach((f, k) => f.classList.toggle("ve", k === este.f));
    if (!s.c || !puntero || quieto || !$("img.ve", camara)) muestra(); // la primera foto sale enseguida
    if (!s.c || !puntero || quieto) return;
    puntero.style.left = s.c[0] * 100 + "%"; puntero.style.top = s.c[1] * 100 + "%"; lente.classList.remove("clic");
    setTimeout(() => { if (s !== este) return; lente.classList.add("clic"); setTimeout(muestra, 140); }, 1000);
  };
  const sigue = () => { clearTimeout(reloj); E.classList.toggle("anda", vista && !manual); if (vista && !manual) reloj = setTimeout(() => { ve((P.indexOf(s) + 1) % P.length); sigue(); }, DUR); };
  botones.forEach((b, k) => (b.onclick = () => { manual = true; ve(P.map((x) => x.b).lastIndexOf(k)); sigue(); }));
  prepara(); s = P[0]; camara.style.transition = "none"; encuadra(); camara.offsetWidth; camara.style.transition = ""; s = null; fotos[0].classList.add("ve"); // el primer encuadre, sin viaje
  prepara(); chico.addEventListener("change", () => { prepara(); s && ve(0); });
  new IntersectionObserver(([e]) => { vista = e.isIntersecting; if (vista && !s) ve(0); sigue(); }, { threshold: 0.35 }).observe(lente);
  addEventListener("resize", () => s && encuadra());
});
