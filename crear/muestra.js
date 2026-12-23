// La muestra de «Crear vídeo» para quien aún no tiene el estudio: anima SU frase con objetos de SU tema, en su navegador.
// Cada estilo es una función del tiempo (t en segundos → un cuadro), como en la herramienta. Va después de objetos.js.
//   NMSMuestra.limpia(texto)                     → la frase sin «hazme un vídeo de…»
//   NMSMuestra.tema(texto)                       → { objetos: [protagonista, compañero, compañero], palabra } o null
//   NMSMuestra.empareja(texto, ejemplos, estilos) → { ej, otros }; ej solo si trata de algo parecido
//   NMSMuestra.monta(canvas, alCambiar)           → { pon(texto), estilo(i), pausa(si), quieto }
(() => {
  const W = 1080, H = 1920, DURA = 6.8, CRUCE = .35;
  const sinTilde = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const VACIAS = new Set("a al algo ante aqui asi aun cada como con contra cual cuales cuando cuanto cuanta cuantos cuantas de del desde donde dos el ella ellas ellos en entre era es esa ese eso esta estan estas este esto estos fue ha hace hacia han hasta hay la las le les lo los mas me mi mis mucho muy ni no nos nuestra nuestro o para pero por porque que quien se sea ser si sin sobre solo son soy su sus tambien tan te tiene tienen todo todos toda todas tu tus un una uno unos unas va y ya yo the of and to in for is how why what".split(" "));
  // palabras largas que no dicen de qué va: solo son protagonistas si no hay otra
  const FLOJAS = new Set("funciona funcionan funcionar historia historias final negocio empresa cuesta cuestan especialidad manera forma formas cosas cosa hacer empezar explica explicar explicado ejemplo ejemplos segundos minutos personas gente mundo famoso famosa mejor mejores peor nuevo nueva grande grandes primer primera tres cuatro cinco veces dentro cerca partes cuentan existe realmente verdad".split(" "));
  const pelada = (p) => p.replace(/^[^\p{L}\p{N}$]+|[^\p{L}\p{N}%]+$/gu, "");

  // ── la frase ──
  function limpia(texto) {
    let s = String(texto || "").replace(/https?:\/\/\S+/gi, "").replace(/\s+/g, " ").trim(); if (!/[\p{L}\p{N}]/u.test(s)) return "Tu idea, en movimiento"; const todo = s;
    const c = s.indexOf(":");
    if (c > 0 && c < 70 && s.length - c > 8 && !/^(pel[ií]cula|lanzamiento)/i.test(s) && /(estilo|reel|short|v[ií]deo|documental|anuncio|hazl[oa]|h[aá]zme|mapas?|expl[ií]cal|cu[eé]ntal|ens[eé]ñal|sepia|acuarela|\b[23]d\b|dibujo|sat[eé]lite|bitono|persona|personaje|mac\b|\d+ ?s\b|editorial|lente)/i.test(s.slice(0, c))) s = s.slice(c + 1).trim();
    s = s.replace(/^(hola[,!. ]+)?(por favor[, ]+)?((yo )?(quiero|quisiera|necesito|me gustar[ií]a|puedes|podr[ií]as)\s+)?((que )?(me )?(haz(me)?|hagas|haga|hacer(me)?|crea(me)?|cr[eé]ame|crear|dame|genera(me)?|gen[eé]rame|generar|arma(me)?)\s+)?((un|una|el|mi)\s+)?((v[ií]deo|video|reel|short|clip|tiktok|anuncio|documental|pel[ií]cula|animaci[oó]n|explicativo|corto|comercial|promo|lanzamiento)s?\b\s*)((corto|corta|animado|animada|explicativo|vertical|horizontal|premium)\s+)*((de|en)\s+\d+\s*(s|seg\w*|min\w*)\.?\s+)?((sobre|acerca de|de|del|para|donde|explicando|que explique|que cuente|contando)\s+)?/i, "");
    s = s.replace(/[,.;]?\s*(en|de|unos)?\s*\d+\s*(s|seg|segs|segundos?|min|minutos?)\.?$/i, "").replace(/[\s,.;:]+$/, "").trim();
    if (pelada(s).length < 3) s = todo;
    const corte = s.search(/[.;:!?](\s|$)/); if (corte > 14) s = s.slice(0, corte + (/[!?]/.test(s[corte]) ? 1 : 0));
    let P = s.split(" "), cortada = false;
    if (P.length > 11) { P = P.slice(0, 11); cortada = true; const coma = P.findLastIndex?.((x, i) => i >= 4 && /,$/.test(x)) ?? -1; if (coma > 0) P = P.slice(0, coma + 1); while (P.length > 3 && VACIAS.has(sinTilde(pelada(P.at(-1))))) P.pop(); }
    P = P.map((x) => (x.length > 22 ? x.slice(0, 21) + "…" : x));
    P[P.length - 1] = P.at(-1).replace(/[,;:]+$/, "");
    if (cortada) P[P.length - 1] += "…";
    s = P.join(" "); return s.charAt(0).toLocaleUpperCase("es") + s.slice(1);
  }
  // la palabra protagonista: la de contenido más larga (si empatan, la última); la que no cabe en grande pierde
  function clave(P) {
    let mejor = -1, nota = -1;
    P.forEach((p, i) => { const q = pelada(p); if (!q || VACIAS.has(sinTilde(q))) return; const n = (FLOJAS.has(sinTilde(q)) ? 1 : q.length > 13 ? 6 : q.length) + i * .01; if (n > nota) { nota = n; mejor = i; } });
    return mejor < 0 ? P.length - 1 : mejor;
  }

  // ── de qué trata: el diccionario de objetos.js ──
  const normal = (s) => sinTilde(String(s).toLowerCase().replace(/pap[áa]s?\b(?= )?/g, (x) => (/á/.test(x) ? "padre" : x)).replace(/mamás?/g, "madre").replace(/(^|\s)tés?(?=\s|$|[,.])/g, "$1infusion")).replace(/[^a-z0-9]+/g, " ").trim();
  function tema(texto) {
    const F = normal(texto).split(" "), H = [];
    (window.NMSObjetos || []).forEach(([claves, objetos, floja], orden) => {
      let mejor = null;
      for (const q of claves.split(" ")) {
        const partes = q.replace("*", "").replace(/-/g, "_").split("_"), pre = q.endsWith("*"), n = partes.length;
        for (let i = 0; i + n <= F.length; i++) if (partes.every((p, j) => F[i + j] === p || (j === n - 1 && (F[i + j] === p + "s" || (pre && F[i + j].startsWith(p)))))) { if (!mejor || n > mejor.n || (n === mejor.n && i < mejor.i)) mejor = { i, n }; break; }
      }
      if (mejor) H.push({ ...mejor, floja, orden, objetos: objetos.split(" ") });
    });
    // «mano de Dios» manda sobre «Dios»; las palabras generales van después
    const V = H.filter((h) => !H.some((o) => o !== h && o.n > h.n && h.i >= o.i && h.i < o.i + o.n)).sort((a, b) => a.floja - b.floja || a.i - b.i || a.orden - b.orden);
    if (!V.length) return null;
    const O = [...new Set([V[0].objetos[0], ...V.slice(1).map((h) => h.objetos[0]), ...V[0].objetos.slice(1)])].slice(0, 3);
    return { objetos: O, palabras: F.slice(V[0].i, V[0].i + V[0].n), palabra: F.slice(V[0].i, V[0].i + V[0].n).join(" ") };
  }

  // ── el vídeo real que más se le parece ──
  const PISTAS = {
    "Deportes": "futbol gol goles balon partido mundial jugada jugador maradona messi pele beisbol basquet nba boxeo tenis equipo liga penal estadio deport corred maraton olimp",
    "Comida": "cafe pan comida receta taco chile chocolate cocina restaurante pizza queso vino cerveza aguacate fruta palomita cebolla azucar leche carne sopa postre helado hamburguesa menu",
    "Finanzas": "dinero ahorr inver banco credito deuda interes bolsa salario sueldo impuesto bitcoin cripto finanz precio inflacion rico millon presupuesto",
    "Historia y cultura": "histori guerra imperio rey reina romano azteca maya egip piramide revolucion siglo antigu conquista napoleon vikingo samurai medieval independencia civilizacion invent torre",
    "Viajes y lugares": "viaj ruta pais ciudad mapa isla playa avion turis japon mexico espana madrid paris europa frontera montana volcan lugar",
    "Tecnología y apps": "app software ia inteligencia robot chatgpt claude internet web celular iphone android program codigo computadora saas bot plataforma algoritmo videojuego juego minecraft gta fortnite nintendo",
    "Producto": "producto audifono zapat tenis reloj perfume botella ropa crema marca lanzamiento coleccion mochila lampara silla joya",
    "Negocio y marca": "negocio empresa marca cliente venta vend tienda agencia servicio emprend marketing consultor inmobiliaria clinica despacho abogad dentista gimnasio salon",
    "Salud y hábitos": "salud cuerpo dormir despiert sueno dieta ejercicio corazon cerebro estres ansiedad habito enferm vitamina agua piel dolor sangre musculo lloras",
    "Personal y mentalidad": "mente mentalidad motiva miedo exito disciplina procrastin amor pareja relacion felicidad autoestima confianza tiempo vida",
    "Educación y ciencia": "ciencia planeta agujero espacio luna sol estrella atomo quimica fisica celula adn energia nube lluvia rayo tierra oceano universo gravedad electric gato perro animal abeja dinosaurio ballena aprender",
  };
  const RUBROS_SUELTOS = { gta: ["Tecnología y apps", "Viajes y lugares"], megaobra: ["Historia y cultura"] };
  const SUYAS = { luz: "ahorr procrastin disciplina", cebolla: "llor cebolla", corte: "piel herida sangre cicatriz", gesto: "pareja relacion psicolog divorcio", interfaz: "panader pan pastel reposter cafeter", explicador: "tutorial editar", mac: "app software saas asistente", cuasar: "agujero universo galaxia cuasar", nubes: "nube lluvia", cafe: "cafe cafeina", aguacate: "aguacate", maradona: "futbol gol messi mundial maradona", torre: "eiffel paris", megaobra: "fabrica megaobra musk tesla", gta: "videojuego gta", producto: "audifono auricular", satelite: "bolivia", ruta: "conquista azteca tenochtitlan", mansamusa: "mansa oro", palomitas: "palomita", viaje: "viaj vuelo avion", corcholata: "corcholata refresco botella tapa cerveza" };
  const NO = new Set(["crece"]);   // enseña un estilo de la próxima versión
  function empareja(texto, ejemplos, estilos) {
    const T = sinTilde(texto).split(/[^a-z0-9]+/).filter((x) => x.length > 2 && !VACIAS.has(x)), raiz = (x) => x.slice(0, 5);
    const rub = Object.entries(PISTAS).map(([r, l]) => [r, T.filter((x) => l.split(" ").some((k) => (k.length < 4 ? x === k : x.startsWith(k)))).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).map(([r]) => r);
    if (!rub.length) rub.push("Curiosidades");
    const R = new Set(T.filter((x) => !FLOJAS.has(x)).map(raiz)), raices = (l) => new Set(sinTilde(l).split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !VACIAS.has(w)).map(raiz)), de = (id) => estilos.find((e) => e.id === id);
    const una = (w) => w.replace(/s$/, ""), W = new Set(T.filter((x) => x.length > 3 && !FLOJAS.has(x) && !/^(mexico|ciudad|semana|efecto|estudio|video|reel)$/.test(x)).map(una)), enteras = (l) => sinTilde(l).split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !VACIAS.has(w)).map(una);
    const L = ejemplos.filter((x) => !NO.has(x.id)).map((x, i) => {
      const e = de(x.estilo), suyos = RUBROS_SUELTOS[x.id] || e?.rubros || [];
      const comunes = enteras(x.titulo).filter((w) => W.has(w)).length, pedido = Math.min(3, [...raices((e?.pedidos || []).join(" "))].filter((w) => R.has(w)).length);
      const suya = T.filter((w) => (SUYAS[x.id] || "").split(" ").some((q) => q && (q.length < 5 ? w === q || w === q + "s" : w.startsWith(q)))).length;
      const porRubro = rub.reduce((n, r, k) => { const j = suyos.indexOf(r); return n + (j < 0 ? 0 : (3 - Math.min(j, 2) * .8) / (k + 1)); }, 0);
      return { x, e, cerca: comunes + suya, n: comunes * 9 + suya * 6 + pedido * 1.5 + porRubro + (x.forma === "v" ? .7 : 0) - i * .01 };
    }).sort((a, b) => b.n - a.n);
    const ej = L.filter((q) => q.cerca).sort((a, b) => b.n - a.n)[0]?.x ?? null, otros = [];
    for (const { e } of L) if (e && e.id !== ej?.estilo && !otros.includes(e.nombre)) { otros.push(e.nombre); if (otros.length === 2) break; }
    return { ej, otros };
  }

  // ── útiles de dibujo ──
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mez = (a, b, k) => a + (b - a) * k, tr = (t, a, b) => lim((t - a) / (b - a));
  const sale = (k) => 1 - Math.pow(1 - k, 4), suave = (k) => (k < .5 ? 8 * k ** 4 : 1 - Math.pow(-2 * k + 2, 4) / 2);
  const rebote = (k) => { const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const azar = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const lienzo = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
  const DISPLAY = '"Bricolage Grotesque", "Arial Black", sans-serif', TEXTO = '"Instrument Sans", system-ui, sans-serif', SERIF = '"Instrument Serif", Georgia, serif';
  const conFiltro = "filter" in CanvasRenderingContext2D.prototype;
  // acomoda las palabras en renglones, al tamaño más grande que quepa
  function acomoda(c, P, fuente, { ancho, lineas, max, min = 44, alto = 1.08, cabe = 1e9 }) {
    if ("letterSpacing" in c) c.letterSpacing = "0px";
    for (let tam = max; ; tam -= 4) {
      const anchos = P.map((p, i) => { c.font = fuente(tam, i); return c.measureText(p).width; });
      c.font = fuente(tam, 0); const hueco = c.measureText(" ").width || tam * .25;
      const L = [[]]; let w = 0;
      anchos.forEach((a, i) => { if (L.at(-1).length && w + hueco + a > ancho) { L.push([]); w = 0; } w += (L.at(-1).length ? hueco : 0) + a; L.at(-1).push(i); });
      if ((L.length <= lineas && L.length * tam * alto <= cabe && Math.max(...anchos) <= ancho) || tam <= min) {
        const pos = []; L.forEach((fila, r) => { const total = fila.reduce((s, i) => s + anchos[i], 0) + hueco * (fila.length - 1); let x = -total / 2; fila.forEach((i) => { pos[i] = { x, y: r * tam * alto, w: anchos[i] }; x += anchos[i] + hueco; }); });
        return { tam, pos, alto: (L.length - 1) * tam * alto };
      }
    }
  }

  // ── los objetos ──
  const AQUI = (document.currentScript?.src || location.href).replace(/[^/]*$/, ""), guardadas = new Map();
  const trae = (o) => { if (!guardadas.has(o)) guardadas.set(o, new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { guardadas.delete(o); ok(null); }; i.src = AQUI + "obj/" + o + ".webp"; })); return Promise.race([guardadas.get(o), new Promise((ok) => setTimeout(() => ok(null), 5000))]); };
  // el color que manda en un objeto (los grises pesan poco)
  function color(im) { const c = lienzo(32, 32).getContext("2d", { willReadFrequently: true }); c.drawImage(im, 0, 0, 32, 32); const d = c.getImageData(0, 0, 32, 32).data, B = Array.from({ length: 12 }, () => [0, 0, 0, 0]); for (let i = 0; i < d.length; i += 4) { const [r, g, b] = [d[i], d[i + 1], d[i + 2]], M = Math.max(r, g, b), m = Math.min(r, g, b), s = M ? (M - m) / M : 0; if (d[i + 3] < 128 || s < .2 || M < 50) continue; const h = M === r ? ((g - b) / (M - m) + 6) % 6 : M === g ? (b - r) / (M - m) + 2 : (r - g) / (M - m) + 4, k = B[Math.floor(h * 2) % 12]; k[0] += r * s; k[1] += g * s; k[2] += b * s; k[3] += s; } const k = B.sort((a, b) => b[3] - a[3])[0]; return k[3] > 14 ? k.slice(0, 3).map((x) => x / k[3]) : [204, 59, 50]; }
  const viva = (k) => { const g = (k[0] + k[1] + k[2]) / 3; return k.map((x) => lim(g + (x - g) * 1.35, 0, 255)); };
  const claridad = ([r, g, b]) => (.2126 * (r / 255) ** 2.2 + .7152 * (g / 255) ** 2.2 + .0722 * (b / 255) ** 2.2);
  const hasta = (col, tope) => { let k = col; while (claridad(k) > tope) k = k.map((x) => x * .94); return k; }, desde = (col, piso) => { let k = col; while (claridad(k) < piso) k = k.map((x) => x + (255 - x) * .07); return k; };
  const rgb = (k, a = 1) => `rgba(${k.map((x) => Math.round(x)).join(",")},${a})`, junta = (a, b, k) => a.map((x, i) => mez(x, b[i], k));
  // un objeto con su sombra en el suelo; golpe = se aplasta al caer
  function objeto(c, im, x, y, tam, { giro = 0, golpe = 0, sombra = .3, suelo = .5, alto = 0 } = {}) {
    if (tam < 2) return; c.save(); c.translate(x, y);
    if (sombra > 0) { c.save(); c.translate(0, tam * suelo + alto); c.scale(1, .15); const r = tam * .42 * (1 - Math.min(.5, alto / 900)), s = c.createRadialGradient(0, 0, 0, 0, 0, r); s.addColorStop(0, `rgba(20,22,30,${sombra * (1 - Math.min(.8, alto / 600))})`); s.addColorStop(1, "rgba(20,22,30,0)"); c.fillStyle = s; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); }
    c.translate(0, tam * .5); c.scale(1 + golpe, 1 - golpe); c.rotate(giro); c.imageSmoothingQuality = "high"; c.drawImage(im, -tam / 2, -tam, tam, tam); c.restore();
  }

  // ── 1 · Editorial limpio: el protagonista cae, se mide y los suyos lo rodean ──
  function editorial(D) {
    if (!D.im.length) return editorialLetra(D);
    const { P, k, k2 } = D, c0 = lienzo(1, 1).getContext("2d"), f = (t, i) => `${i >= k && i <= k2 ? "italic " : ""}400 ${t}px ${SERIF}`;
    const A = acomoda(c0, P, f, { ancho: 930, lineas: 4, max: 220, min: 72, alto: .98, cabe: 560 }), base = 1500 - A.alto / 2 + A.tam * .26;
    const tono = hasta(viva(D.color), .19), papel = junta(D.color, [250, 250, 245], .86), borde = junta(D.color, [214, 220, 210], .72), CX = 540, CY = 640, R = 366, paso = Math.min(.3, 2.3 / P.length), entra = (i) => .8 + i * paso, fin = entra(P.length - 1) + .5;
    return (c, t) => {
      const g = c.createRadialGradient(540, 620, 80, 540, 900, 1250); g.addColorStop(0, "#fdfdfa"); g.addColorStop(.55, rgb(papel)); g.addColorStop(1, rgb(borde)); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const cae = tr(t, .05, .55), abre = sale(tr(t, .55, 1.4)), vuelta = suave(tr(t, fin, fin + 1.3)), cerca = 1 + .035 * tr(t, 0, DURA); c.translate(540, 960); c.scale(cerca, cerca); c.translate(-540, -960);
      // la regla circular
      c.save(); c.translate(CX, CY); c.rotate(vuelta * .5 + t * .03);
      if (abre > 0) {
        c.fillStyle = rgb(D.color, .13); c.beginPath(); c.arc(0, 0, R * .88 * abre, 0, 7); c.fill();
        c.strokeStyle = rgb(tono, .55); c.lineWidth = 3; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, v = lim(abre * 1.7 - i / 100), r = R + 30; if (v <= 0) continue; const l = (i % 6 ? 14 : 32) * v; c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a) * (r + l), Math.sin(a) * (r + l)); c.stroke(); }
      }
      c.restore();
      const arco = suave(tr(t, .9, fin)); if (arco > 0) { c.strokeStyle = rgb(tono); c.lineWidth = 10; c.lineCap = "round"; c.beginPath(); c.arc(CX, CY, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * arco); c.stroke(); }
      // los compañeros recorren el anillo: unos pasan por detrás
      const S = D.im.slice(1).map((im, i) => { const v = rebote(tr(t, 1.35 + i * .4, 1.95 + i * .4)), a = (i ? -.62 : 2.52) + t * .07 + vuelta * Math.PI * (i ? 1 : 1); return { im, v, x: CX + Math.cos(a) * R, y: CY + Math.sin(a) * R * .94, a }; });
      const satelite = (s) => { if (s.v <= 0) return; c.save(); c.shadowColor = "rgba(30,35,30,.28)"; c.shadowBlur = 34; c.shadowOffsetY = 16; c.fillStyle = "#fffefb"; c.beginPath(); c.arc(s.x, s.y, 116 * s.v, 0, 7); c.fill(); c.restore(); objeto(c, s.im, s.x, s.y, 162 * s.v, { giro: Math.sin(t * 1.7 + s.a) * .06, sombra: 0 }); };
      S.forEach(satelite);
      // el protagonista: cae, se aplasta, y salta cuando la frase termina
      const q = t - .55, brinco = tr(t, fin + .05, fin + .75), sube = Math.sin(brinco * Math.PI) * 150, tierra = t - fin - .75, golpe = cae < 1 ? -.05 * cae : (q > 0 ? Math.exp(-q * 6) * Math.cos(q * 20) * .2 : 0) + (tierra > 0 ? Math.exp(-tierra * 6) * Math.cos(tierra * 20) * .14 : 0) + Math.sin(t * 2.4) * .008;
      const alto = cae < 1 ? (1 - cae * cae) * 1100 : sube; objeto(c, D.im[0], CX, CY - alto, 560, { golpe, giro: Math.sin(brinco * Math.PI * 2) * .13 + Math.sin(t * 1.3) * .02, alto, sombra: .34 });
      if (tierra > 0 && tierra < .7) { c.strokeStyle = rgb(tono, (1 - tierra / .7) * .6); c.lineWidth = 5; c.beginPath(); c.ellipse(CX, CY + 280, 190 + tierra * 420, (190 + tierra * 420) * .16, 0, 0, 7); c.stroke(); }
      const raya = suave(tr(t, fin + .7, fin + 1.4)); if (raya > 0) { const q = { ...A.pos[k] }, y = base + q.y + A.tam * .15; if (k2 > k && A.pos[k2].y === q.y) q.w = A.pos[k2].x + A.pos[k2].w - q.x; c.strokeStyle = rgb(tono); c.lineWidth = A.tam * .04; c.lineCap = "round"; c.beginPath(); c.moveTo(540 + q.x, y); c.quadraticCurveTo(540 + q.x + q.w * raya * .5, y + A.tam * .06, 540 + q.x + q.w * raya, y - A.tam * .01); c.stroke(); }
      frase(c, D, A, f, t, entra, base, rgb(tono), "#1f231e");
    };
  }
  // palabra por palabra, enfocándose
  function frase(c, { P, k, k2 }, A, f, t, entra, base, fuerte, tinta) {
    c.textBaseline = "alphabetic"; c.textAlign = "left";
    P.forEach((p, i) => { const v = sale(tr(t, entra(i), entra(i) + .6)); if (v <= 0) return; const q = A.pos[i]; c.save(); c.globalAlpha = v; if (conFiltro && v < .96) c.filter = `blur(${((1 - v) * 11).toFixed(1)}px)`; c.font = f(A.tam, i); c.fillStyle = i >= k && i <= k2 ? fuerte : tinta; c.fillText(p, 540 + q.x, base + q.y + (1 - v) * 46); c.restore(); });
  }
  // sin objeto para ese tema: solo la frase, en grande, y su punto final
  function editorialLetra(D) {
    const { P, k, k2 } = D, c0 = lienzo(1, 1).getContext("2d"), f = (t, i) => `${i >= k && i <= k2 ? "italic " : ""}400 ${t}px ${SERIF}`, A = acomoda(c0, P, f, { ancho: 830, lineas: 6, max: 280, min: 80, alto: .98, cabe: 1300 }), base = 960 - A.alto / 2 + A.tam * .28, paso = Math.min(.3, 2.3 / P.length), entra = (i) => .3 + i * paso, fin = entra(P.length - 1) + .5, u = A.pos.at(-1), punto = /[?!…]$/.test(P.at(-1)) ? null : { x: 540 + u.x + u.w + A.tam * .13, y: base + u.y - A.tam * .055 };
    return (c, t) => {
      const g = c.createRadialGradient(540, 760, 120, 540, 960, 1250); g.addColorStop(0, "#fbfbf6"); g.addColorStop(.6, "#e9ede4"); g.addColorStop(1, "#c9d2c6"); c.fillStyle = g; c.fillRect(0, 0, W, H); const z = 1 + .05 * tr(t, 0, DURA); c.translate(540, 960); c.scale(z, z); c.translate(-540, -960);
      frase(c, D, A, f, t, entra, base, "#b92f27", "#1f231e");
      if (punto) { const q = tr(t, fin, fin + .4), o = tr(t, fin + .4, fin + 1.2); if (q > 0) { c.fillStyle = "#c2352c"; c.beginPath(); c.arc(punto.x, mez(-80, punto.y, q * q), A.tam * .072, 0, 7); c.fill(); } if (o > 0 && o < 1) { c.strokeStyle = `rgba(194,53,44,${(1 - o) * .7})`; c.lineWidth = 6 * (1 - o) + 1; c.beginPath(); c.arc(punto.x, punto.y, A.tam * .08 + sale(o) * 190, 0, 7); c.stroke(); } }
    };
  }

  // ── 2 · Dibujo de luz: el protagonista se arma con puntos de luz, se vuelve otro objeto y, al amanecer, cobra vida ──
  function luz(D) {
    if (!D.im.length) return luzLetra(D);
    const hor = 1130, TAM = 760, OX = 560, OY = 690, N = 1500;
    const sprites = new Map(), sprite = (r, g, b) => { const M = Math.max(r, g, b, 1), k = 255 / Math.max(M, 60), q = [r, g, b].map((x) => Math.min(255, Math.round(x * k / 28) * 28)), id = q.join(); if (!sprites.has(id)) { const s = lienzo(48, 48), c = s.getContext("2d"), h = c.createRadialGradient(24, 24, 0, 24, 24, 24), claro = q.map((x) => x + (255 - x) * .45); h.addColorStop(0, rgb(claro)); h.addColorStop(.2, rgb(q)); h.addColorStop(.34, rgb(q, .8)); h.addColorStop(.46, rgb(q, .26)); h.addColorStop(1, rgb(q, 0)); c.fillStyle = h; c.fillRect(0, 0, 48, 48); sprites.set(id, s); } return sprites.get(id); };
    const nube = (im) => {
      const c = lienzo(256, 256).getContext("2d", { willReadFrequently: true }); c.drawImage(im, 0, 0, 256, 256); const d = c.getImageData(0, 0, 256, 256).data; let hay = 0, Q; for (let i = 3; i < d.length; i += 4) if (d[i] > 120) hay++; let paso = Math.sqrt(hay / N / .87);
      for (; ; paso *= 1.03) { Q = []; for (let y = 0, f = 0; y < 256; y += paso * .87, f++) for (let x = f % 2 ? paso / 2 : 0; x < 256; x += paso) { const i = ((y | 0) * 256 + (x | 0)) * 4; if (d[i + 3] > 120) Q.push({ x: (x - 128) / 256 * TAM, y: (y - 128) / 256 * TAM, s: sprite(d[i], d[i + 1], d[i + 2]), f: Math.max(d[i], d[i + 1], d[i + 2]) / 255 }); } if (Q.length <= N) break; }
      Q.forEach((q) => (q.a = Math.atan2(q.y, q.x))); Q.sort((a, b) => a.a - b.a); const tope = Q.map((q) => q.f).sort((a, b) => a - b)[Math.floor(Q.length * .8)] || 1; Q.forEach((q) => (q.f = lim(.16 + .84 * (q.f / tope) ** 1.6, 0, 1)));   // un objeto oscuro brilla igual; sus detalles negros quedan apagados
      return { Q, paso: paso / 256 * TAM };
    };
    const n1 = nube(D.im[0]), n2 = D.im[1] ? nube(D.im[1]) : n1, M = Math.max(n1.Q.length, n2.Q.length), puntos = Array.from({ length: M }, (_, i) => ({ a: n1.Q[Math.floor(i * n1.Q.length / M)], b: n2.Q[Math.floor(i * n2.Q.length / M)], n: i }));
    const c0 = lienzo(1, 1).getContext("2d"), f = (t) => `600 ${t}px ${TEXTO}`, A = acomoda(c0, D.P, f, { ancho: 820, lineas: 4, max: 118, min: 50, alto: 1.14 }), pasoP = Math.min(.26, 2.2 / D.P.length), vivo = desde(D.color, .42);
    return (c, t) => {
      const alba = suave(tr(t, 4.5, 5.5)), cambia = D.im[1] ? suave(tr(t, 2.55, 3.35)) * (1 - suave(tr(t, 4.05, 4.8))) : 0, real = suave(tr(t, 4.9, 5.7));
      c.fillStyle = "#060710"; c.fillRect(0, 0, W, H);
      const aura = c.createRadialGradient(OX, OY, 40, OX, OY, 760); aura.addColorStop(0, rgb(D.color, .3 * tr(t, .8, 2))); aura.addColorStop(1, rgb(D.color, 0)); c.fillStyle = aura; c.fillRect(0, 0, W, H);
      if (alba > 0) { c.globalAlpha = alba; const g = c.createLinearGradient(0, 100, 0, hor); g.addColorStop(0, "#241543"); g.addColorStop(.55, "#8a3d4e"); g.addColorStop(1, "#f0a04a"); c.fillStyle = g; c.fillRect(0, 0, W, hor); const h = c.createLinearGradient(0, hor, 0, hor + 420); h.addColorStop(0, "#8a5028"); h.addColorStop(1, "rgba(6,7,16,0)"); c.fillStyle = h; c.fillRect(0, hor, W, 420); c.globalAlpha = 1; }
      for (let i = 0; i < 90; i++) { const b = (.25 + .5 * azar(i + 300)) * (.6 + .4 * Math.sin(t * 2 + i)) * (1 - alba * .85); c.fillStyle = `rgba(210,220,255,${b.toFixed(3)})`; const s = 1.5 + azar(i + 90) * 3; c.fillRect(azar(i + 40) * W, azar(i) * hor, s, s); }
      const escena = (fuerza, salta) => {
        // la persona de línea lo dibuja con la mano
        const v = sale(tr(t, .05, .6)), brazo = suave(tr(t, .35, .85)) * (1 - .6 * suave(tr(t, 4.9, 5.5))), X = 118, Y = hor, mx = X + mez(28, 74, brazo), my = Y - mez(112, 268, brazo);
        c.save(); c.globalAlpha = fuerza * v; c.strokeStyle = "#fff3d6"; c.shadowColor = rgb(vivo); c.shadowBlur = 18; c.lineWidth = 7; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(X - 26, Y); c.lineTo(X, Y - 104); c.lineTo(X + 26, Y); c.moveTo(X, Y - 104); c.lineTo(X, Y - 196); c.moveTo(X, Y - 184); c.lineTo(X - 28, Y - 112); c.moveTo(X, Y - 184); c.lineTo(mx, my); c.stroke(); c.beginPath(); c.arc(X, Y - 226, 27, 0, 7); c.stroke(); c.restore();
        const flota = Math.sin(t * 1.6) * 10, gira = Math.sin(t * .9) * .035;
        if (real > 0) { c.save(); c.globalAlpha = fuerza * real; objeto(c, D.im[0], OX, OY + flota, TAM, { giro: gira, sombra: 0 }); c.restore(); }
        c.save(); c.globalCompositeOperation = "lighter"; c.translate(OX, OY + flota);
        for (let j = 0; j < puntos.length; j += salta) {
          const p = puntos[j], r = azar(p.n), en = .55 + (p.a.x / TAM + .5) * .9 + r * .3, q = tr(t, en, en + .7); if (q <= 0) continue;
          const e = sale(q), ll = (1 - e) * (r - .5) * 520, m = lim(cambia * 1.5 - r * .5), rem = Math.sin(m * Math.PI) * 150 * (r - .3);
          const ax = mez(mx - OX, p.a.x, e) + ll * .5, ay = mez(my - OY, p.a.y, e) + Math.sin(e * Math.PI) * ll, x = mez(ax, p.b.x, m) + Math.cos(p.a.a) * rem + Math.sin(t * 1.3 + p.n) * 1.4, y = mez(ay, p.b.y, m) + Math.sin(p.a.a) * rem + Math.cos(t * 1.1 + p.n * 2) * 1.4;
          const br = (.8 + .2 * Math.sin(t * 3 + p.n * 1.7)) * fuerza * (1 - real * (r > .1 ? 1 : .2)); if (br < .02) continue; const s = mez(n1.paso, n2.paso, m) * 2.15 * (1 + (1 - e) * .8);
          if (m < 1) { c.globalAlpha = br * (1 - m) * p.a.f; c.drawImage(p.a.s, x - s / 2, y - s / 2, s, s); }
          if (m > 0) { c.globalAlpha = br * m * p.b.f; c.drawImage(p.b.s, x - s / 2, y - s / 2, s, s); }
        }
        c.restore();
      };
      escena(1, 1);
      c.save(); c.beginPath(); c.rect(0, hor, W, H - hor); c.clip(); c.translate(0, hor * 2); c.scale(1, -1); escena(.3, 3); c.restore();
      const n = c.createLinearGradient(0, hor + 40, 0, hor + 270); n.addColorStop(0, "rgba(6,7,16,0)"); n.addColorStop(1, "#060710"); c.fillStyle = n; c.fillRect(0, hor + 40, W, H - hor);
      const l = c.createLinearGradient(0, 0, W, 0); l.addColorStop(0, rgb(vivo, 0)); l.addColorStop(.5, rgb(vivo)); l.addColorStop(1, rgb(vivo, 0)); c.fillStyle = l; c.fillRect(0, hor - 2, W, 4);
      c.textAlign = "left"; c.textBaseline = "alphabetic"; c.font = f(A.tam);
      D.P.forEach((p, i) => { const v = sale(tr(t, .7 + i * pasoP, 1 + i * pasoP)); if (v <= 0) return; c.globalAlpha = v; c.fillStyle = i >= D.k && i <= D.k2 ? rgb(vivo) : "#f6f4ee"; c.fillText(p, 540 + A.pos[i].x, 1540 - A.alto / 2 + A.pos[i].y + (1 - v) * 22); });
      c.globalAlpha = 1;
    };
  }

  // sin objeto: la palabra se arma con puntos de luz
  function luzLetra(D) {
    const palabra = D.palabra.toLocaleUpperCase("es").slice(0, 16), hor = 1120;
    const m = lienzo(1000, 420), c = m.getContext("2d", { willReadFrequently: true }); let tam = 330;
    const F = (t) => { c.font = `700 ${t}px ${DISPLAY}`; if ("letterSpacing" in c) c.letterSpacing = t * .06 + "px"; };
    for (F(tam); c.measureText(palabra).width > 960 && tam > 60; tam -= 6) F(tam - 6);
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; const estira = Math.min(2.1, Math.max(1, 330 / tam)); c.save(); c.translate(500, 215); c.scale(1, estira); c.fillText(palabra, 0, 0); c.restore();
    const px = c.getImageData(0, 0, 1000, 420).data, puntos = []; let paso = Math.max(6, tam / 19);
    for (; ; paso *= 1.12) { puntos.length = 0; for (let y = 2; y < 420; y += paso) for (let x = 2; x < 1000; x += paso) if (px[((y | 0) * 1000 + (x | 0)) * 4 + 3] > 130) puntos.push({ x: x + 40, y: y + 440, n: puntos.length }); if (puntos.length < 1150) break; }
    const tinte = (color) => { const s = lienzo(1000, 420), q = s.getContext("2d"); q.drawImage(m, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = color; q.fillRect(0, 0, 1000, 420); return s; }, halo = { frio: tinte("#8fe8dc"), oro: tinte("#ffcd60") };
    const gris = (color) => { const s = lienzo(48, 48), q = s.getContext("2d"), g = q.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, "#fff"); g.addColorStop(.16, color); g.addColorStop(.4, color.replace("1)", ".22)")); g.addColorStop(1, color.replace("1)", "0)")); q.fillStyle = g; q.fillRect(0, 0, 48, 48); return s; };
    const frio = [gris("rgba(130,235,220,1)"), gris("rgba(178,160,255,1)")], oro = gris("rgba(255,205,96,1)");
    const f = (t) => `600 ${t}px ${TEXTO}`, A = acomoda(c, D.P, f, { ancho: 860, lineas: 4, max: 74, min: 46, alto: 1.24 }), pasoP = Math.min(.26, 2.2 / D.P.length);
    return (c, t) => {
      const alba = suave(tr(t, 3.9, 5.1));
      c.fillStyle = "#07080f"; c.fillRect(0, 0, W, H);
      if (alba > 0) {
        c.globalAlpha = alba; const g = c.createLinearGradient(0, 200, 0, hor); g.addColorStop(0, "#1a0f2c"); g.addColorStop(.6, "#5a2a2e"); g.addColorStop(1, "#d98a2c"); c.fillStyle = g; c.fillRect(0, 0, W, hor);
        const h = c.createLinearGradient(0, hor, 0, hor + 460); h.addColorStop(0, "#7c4a1c"); h.addColorStop(1, "rgba(7,8,15,0)"); c.fillStyle = h; c.fillRect(0, hor, W, 460); c.globalAlpha = 1;
      }
      for (let i = 0; i < 90; i++) { const y = azar(i) * hor, b = (.25 + .5 * azar(i + 300)) * (.6 + .4 * Math.sin(t * 2 + i)) * (1 - alba * .8); c.fillStyle = `rgba(210,220,255,${b.toFixed(3)})`; const s = 1.5 + azar(i + 90) * 3; c.fillRect(azar(i + 40) * W, y, s, s); }
      const escena = (fuerza) => {
        if (alba > 0) { const r = 150, y = hor + mez(170, -30, sale(alba)); c.save(); c.globalAlpha = fuerza; const g = c.createRadialGradient(735, y, 0, 735, y, 520); g.addColorStop(0, "rgba(255,214,120,.6)"); g.addColorStop(1, "rgba(255,170,60,0)"); c.beginPath(); c.rect(0, 0, W, hor); c.clip(); c.fillStyle = g; c.fillRect(0, 0, W, hor); c.fillStyle = "#ffe9b0"; c.beginPath(); c.arc(735, y, r, 0, 7); c.fill(); c.restore(); }
        // la persona de línea: señala y la palabra sale de su mano
        const v = sale(tr(t, .05, .6)), brazo = suave(tr(t, .35, .85)) * (1 - suave(tr(t, 3.7, 4.3))), X = 400, Y = hor;
        c.save(); c.globalAlpha = fuerza * v; c.strokeStyle = alba > .5 ? "#ffe2a8" : "#c9f5ec"; c.shadowColor = c.strokeStyle; c.shadowBlur = 16; c.lineWidth = 6; c.lineCap = c.lineJoin = "round"; c.beginPath();
        c.moveTo(X - 26, Y); c.lineTo(X, Y - 104); c.lineTo(X + 26, Y); c.moveTo(X, Y - 104); c.lineTo(X, Y - 196); c.moveTo(X, Y - 184); c.lineTo(X - 28, Y - 112);
        const mx = X + mez(28, 74, brazo), my = Y - mez(112, 268, brazo); c.moveTo(X, Y - 184); c.lineTo(mx, my); c.stroke(); c.beginPath(); c.arc(X, Y - 226, 27, 0, 7); c.stroke(); c.restore();
        c.save(); c.globalCompositeOperation = "lighter";
        for (const p of puntos) {
          const en = .6 + (p.x - 40) / 1000 * 1.35 + azar(p.n) * .3, q = tr(t, en, en + .75); if (q <= 0) continue; const e = sale(q), vuelta = (1 - e) * (azar(p.n + 7) - .5) * 460;
          const x = mez(mx, p.x, e) + vuelta * .5 + Math.sin(t * 1.3 + p.n) * 1.6, y = mez(my, p.y, e) + Math.sin(e * Math.PI) * vuelta + Math.cos(t * 1.1 + p.n * 2) * 1.6;
          const brillo = (.55 + .45 * Math.sin(t * 3 + p.n * 1.7) ** 2) * fuerza, s = paso * (1.75 + .7 * azar(p.n + 3)) * (1 + (1 - e) * .8);
          if (alba < 1) { c.globalAlpha = brillo * (1 - alba); c.drawImage(frio[p.n % 3 ? 0 : 1], x - s / 2, y - s / 2, s, s); }
          if (alba > 0) { c.globalAlpha = lim(brillo * alba * 1.3); c.drawImage(oro, x - s / 2, y - s / 2, s, s); }
        }
        c.restore();
      };
      // un resplandor detrás de la palabra ya armada, para que se lea de lejos
      const lista = tr(t, 2, 3); if (lista > 0) { c.globalAlpha = lista * mez(.16, .22, alba); c.drawImage(alba > .5 ? halo.oro : halo.frio, 40, 440); c.globalAlpha = 1; }
      escena(1);
      c.save(); c.beginPath(); c.rect(0, hor, W, H - hor); c.clip(); c.translate(0, hor * 2); c.scale(1, -1); escena(.2); c.restore();
      { const n = c.createLinearGradient(0, hor + 60, 0, hor + 330); n.addColorStop(0, "rgba(7,8,15,0)"); n.addColorStop(1, "#07080f"); c.fillStyle = n; c.fillRect(0, hor + 60, W, H - hor); }
      const l = c.createLinearGradient(0, 0, W, 0); l.addColorStop(0, "rgba(150,130,255,0)"); l.addColorStop(.5, alba > .5 ? "#ffd98a" : "#a99bff"); l.addColorStop(1, "rgba(150,130,255,0)"); c.fillStyle = l; c.fillRect(0, hor - 2, W, 4);
      c.textAlign = "left"; c.textBaseline = "alphabetic"; c.font = f(A.tam);
      D.P.forEach((p, i) => { const v = sale(tr(t, .7 + i * pasoP, 1 + i * pasoP)); if (v <= 0) return; c.globalAlpha = v; c.fillStyle = i >= D.k && i <= D.k2 ? (alba > .5 ? "#ffd479" : "#9df0e2") : "#f4f2ec"; c.fillText(p, 540 + A.pos[i].x, 1560 - A.alto / 2 + A.pos[i].y + (1 - v) * 22); });
      c.globalAlpha = 1;
    };
  }

  // ── 3 · Pro con profundidad: los objetos salen de sus tarjetas y una cámara vuela entre ellas ──
  function tarjetas(D) {
    const { P, k, k2, im } = D, M = 3, hay = im.length > 0;
    const tarjeta = (w, h, fondo, pinta) => { const s = lienzo(w + M * 2, h + M * 2), c = s.getContext("2d"); c.save(); if (Array.isArray(fondo)) { const g = c.createLinearGradient(0, M, w, h); g.addColorStop(0, rgb(junta(fondo, [255, 255, 255], .3))); g.addColorStop(1, rgb(fondo)); c.fillStyle = g; } else c.fillStyle = fondo; c.beginPath(); c.roundRect ? c.roundRect(M, M, w, h, 40) : c.rect(M, M, w, h); c.fill(); c.restore(); c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = 3; c.stroke(); c.translate(M, M); pinta(c, w, h); return s; };
    const letras = (palabras, color, max, lineas, y0) => (c, w, h) => { const f = (t) => `800 ${t}px ${DISPLAY}`, A = acomoda(c, palabras, f, { ancho: w - 170, lineas, max, min: 40, alto: 1.02, cabe: h - y0 - 50 }); c.font = f(A.tam); c.fillStyle = color; c.textAlign = "left"; c.textBaseline = "middle"; palabras.forEach((p, i) => c.fillText(p, w / 2 + A.pos[i].x, y0 + (h - y0) / 2 - A.alto / 2 + A.pos[i].y + A.tam * .03)); };
    const barras = (c, w, h) => { const alto = (h - 150) / 4; [[0, .32, .36, .6, .63, 1], [.08, .5, .56, .92], [0, .22, .3, .7, .74, .96], [0, 1]].forEach((L, f) => { for (let i = 0; i < L.length; i += 2) { c.fillStyle = f === 1 && i === 0 ? "#ff5a45" : ["rgba(160,175,255,.5)", "rgba(255,190,120,.45)", "rgba(120,220,200,.4)", "rgba(160,175,255,.18)"][f]; c.fillRect(60 + L[i] * (w - 120), 60 + f * (alto + 10), (L[i + 1] - L[i]) * (w - 120), alto); } }); };
    const antes = P.slice(0, k), despues = P.slice(k2 + 1), oscuro = junta(hasta(viva(D.color), .03), [26, 30, 52], .72), fuerte = hasta(viva(D.color), .24), nada = () => {};
    // cada tarjeta lateral: texto con su objeto asomado, o el objeto solo
    const lado = (texto, obj) => { const con = texto.length > 0; return { s: tarjeta(800, 600, con ? rgb(oscuro) : obj ? junta(viva(color(obj)), [255, 255, 255], .38) : rgb(oscuro), con ? letras(texto, "#f6f4ee", 150, 4, obj ? 190 : 0) : obj ? nada : barras), o: obj, ox: con ? 210 : 0, oy: con ? -250 : -20, tam: con ? 380 : 640 }; };
    const T = [
      { ...lado(antes, im[1]), x: -150, y: -860, z: 60, g: -.42, r: -.05 },
      { s: tarjeta(920, hay ? 800 : 470, "#fdfcf9", letras([D.palabra], rgb(fuerte), 300, 1, hay ? 530 : 0)), o: im[0], ox: 0, oy: -200, tam: 690, x: 40, y: 0, z: -140, g: .3, r: .03 },
      { ...lado(despues, im[2] ?? (antes.length ? im[1] : null)), x: 170, y: 860, z: 60, g: -.36, r: -.035 },
    ];
    // como imagen fija: copiar de un lienzo cientos de veces por cuadro podía trabar la tarjeta gráfica varios segundos
    if (window.createImageBitmap) T.forEach((o) => createImageBitmap(o.s).then((b) => { o.s = b; }).catch(() => {}));
    const VIA = [[0, -380, -1100, 300, .5], [.7, -150, -900, -60, .3], [1.6, -130, -885, -130, .16], [2.3, 40, -60, 130, -.34], [3.5, 50, -50, 10, -.18], [4.15, 170, 830, -60, .32], [4.95, 160, 820, -130, .2], [5.75, 20, -60, 230, -.14], [DURA + .3, 0, -60, 150, -.06]], FOCAL = 1250;
    return (c, t) => {
      let i = 0; while (i < VIA.length - 2 && t > VIA[i + 1][0]) i++; const a = VIA[i], b = VIA[i + 1], q = suave(tr(t, a[0], b[0])), cam = [1, 2, 3, 4].map((j) => mez(a[j], b[j], q));
      c.fillStyle = "#0a0b14"; c.fillRect(0, 0, W, H);
      const gx = 540 - cam[0] * .5, gy = 900 - cam[1] * .2, g = c.createRadialGradient(gx, gy, 60, gx, gy, 1150); g.addColorStop(0, rgb(viva(D.color), .72)); g.addColorStop(.5, rgb(junta(viva(D.color), [48, 34, 120], .6), .5)); g.addColorStop(1, "rgba(10,11,20,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let j = 0; j < 46; j++) { const z = 200 + azar(j) * 1500 + cam[2] - 300, e = FOCAL / (FOCAL + z); if (e <= 0 || e > 5) continue; const x = 540 + ((azar(j + 50) - .5) * 2600 - cam[0]) * e, y = 960 + ((azar(j + 99) - .5) * 3800 - cam[1]) * e; c.fillStyle = `rgba(255,240,225,${(.1 + .25 * azar(j + 7)).toFixed(2)})`; c.beginPath(); c.arc(x, y, (2 + 5 * azar(j + 3)) * e, 0, 7); c.fill(); }
      const px = c.getTransform().a, C = Math.cos(cam[3]), S = Math.sin(cam[3]);
      T.map((o, j) => { const llega = rebote(tr(t, j * .12, .7 + j * .12)), dx = o.x - cam[0], dz = o.z; return { o, j, llega, X: dx * C - dz * S, Z: dx * S + dz * C + cam[2] + (1 - llega) * 900, Y: o.y - cam[1] + Math.sin(t * 1.4 + j * 2) * 9 }; }).sort((x, y) => y.Z - x.Z).forEach(({ o, j, X, Y, Z, llega }) => {
        const giro = o.g + cam[3], w = o.s.width, h = o.s.height, co = Math.cos(giro), si = Math.sin(giro);
        c.save(); c.globalAlpha = lim(llega * 1.4); c.translate(540, 960); c.rotate(o.r);
        const borde = (u, d = 0) => { const z = Z + u * si - d * co, e = FOCAL / Math.max(120, FOCAL + z); return { x: (X + u * co + d * si) * e, e }; };
        const A = borde(-w / 2), B = borde(w / 2), y0 = (e) => (Y - h / 2) * e, y1 = (e) => (Y + h / 2) * e;
        c.save(); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 40 * px; c.shadowOffsetY = 26 * px; c.fillStyle = "#0a0b14"; c.beginPath(); c.moveTo(A.x + 24, y0(A.e) + 24); c.lineTo(B.x - 24, y0(B.e) + 24); c.lineTo(B.x - 24, y1(B.e) - 24); c.lineTo(A.x + 24, y1(A.e) - 24); c.fill(); c.restore();
        // una columna por píxel: letras y bordes limpios aunque la tarjeta esté muy girada
        const salto = 1 / px, X0 = Math.max(A.x, -640), X1 = Math.min(B.x, 640), aU = (x) => (x * (FOCAL + Z) - X * FOCAL) / (FOCAL * co - x * si);
        for (let x = X0; x < X1; x += salto) { const u0 = Math.max(0, aU(x) + w / 2), u1 = Math.min(w, aU(Math.min(X1, x + salto * 2)) + w / 2), e = FOCAL / Math.max(120, FOCAL + Z + (u0 - w / 2) * si); if (u1 - u0 > .01) c.drawImage(o.s, u0, 0, u1 - u0, h, x, y0(e), Math.min(salto * 2, X1 - x), h * e); }
        // el objeto sale de la tarjeta cuando la cámara llega
        if (o.o) { const v = rebote(tr(t, [.45, 1.75, 3.65][j], [1.1, 2.45, 4.3][j])), s0 = borde(o.ox, 8), s1 = borde(o.ox, 40 + 130 * v), tam = o.tam * v * s1.e; if (v > 0) { c.save(); c.translate(s0.x + 20, (Y + o.oy) * s0.e + tam * .43); c.scale(1, .17); const rs = tam * .4, sb = c.createRadialGradient(0, 0, 0, 0, 0, rs); sb.addColorStop(0, "rgba(10,11,20,.3)"); sb.addColorStop(1, "rgba(10,11,20,0)"); c.fillStyle = sb; c.fillRect(-rs, -rs, rs * 2, rs * 2); c.restore(); objeto(c, o.o, s1.x, (Y + o.oy) * s1.e, tam, { giro: Math.sin(t * 1.6 + j) * .05 - giro * .12, sombra: 0 }); } }
        c.restore();
      });
      const v = c.createLinearGradient(0, 1560, 0, H); v.addColorStop(0, "rgba(6,7,13,0)"); v.addColorStop(1, "rgba(6,7,13,.7)"); c.fillStyle = v; c.fillRect(0, 1560, W, 360);
    };
  }

  const ESTILOS = [{ id: "editorial", nombre: "Editorial limpio", hace: editorial }, { id: "luz", nombre: "Dibujo de luz", hace: luz }, { id: "espacio", nombre: "Tarjetas en 3D", hace: tarjetas }];
  let conLetras = false; const letrasYa = Promise.all([`800 100px "Bricolage Grotesque"`, `600 60px "Instrument Sans"`, `400 100px "Instrument Serif"`, `italic 400 100px "Instrument Serif"`].map((f) => document.fonts.load(f, "Añ").catch(() => 0))).then(() => { conLetras = true; }), fuentes = () => Promise.race([letrasYa, new Promise((ok) => setTimeout(ok, 1800))]);

  function monta(cv, alCambiar) {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, c = cv.getContext("2d");
    const QUIETO = [5.2, 6.3, 3.3]; let D = null, pedida = null, listos = [], n = 0, t = 0, antes = 0, pausa = false, visto = false, marco = 0;
    const talla = () => { const w = Math.round(Math.min(720, (cv.clientWidth || 330) * Math.min(2, devicePixelRatio || 1))); if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * 16 / 9); } };
    const de = (i) => (listos[i] ??= ESTILOS[i].hace(D));
    function pinta() {
      if (!D) return; talla(); c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); c.globalAlpha = 1; c.filter = "none"; de(n)(c, t);
      const velo = quieto ? 0 : Math.max(1 - t / CRUCE, (t - (DURA - CRUCE)) / CRUCE); if (velo > 0) { c.globalAlpha = lim(velo); c.fillStyle = "#08080b"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
      alCambiar?.(n, t / DURA);
    }
    function cuadro(ahora) {
      marco = 0; if (!visto || pausa || quieto || !D) return; t += Math.min(.06, (ahora - antes) / 1000 || 0); antes = ahora;
      if (t >= DURA) { t = 0; n = (n + 1) % ESTILOS.length; }
      pinta(); marco = requestAnimationFrame(cuadro);
    }
    const anda = () => { if (!marco && visto && !pausa && !quieto && D) { antes = performance.now(); marco = requestAnimationFrame(cuadro); } };
    new IntersectionObserver(([e]) => { visto = e.isIntersecting; anda(); }, { threshold: .1 }).observe(cv);
    new ResizeObserver(() => pinta()).observe(cv);
    return {
      quieto,
      async pon(texto) {
        const frase = limpia(texto); if (pedida === frase) return frase; pedida = frase;
        const T = tema(frase) ?? tema(texto), [im] = await Promise.all([Promise.all((T?.objetos ?? []).map(trae)), fuentes()]); if (pedida !== frase) return frase;
        const P = frase.split(" "); let k = T ? P.findIndex((p) => normal(p).split(" ").includes(T.palabras[0])) : -1, k2 = k < 0 ? -1 : Math.min(P.length - 1, k + T.palabras.length - 1); if (k < 0) k = k2 = clave(P); while (k2 > k && VACIAS.has(sinTilde(pelada(P[k2])))) k2--; if (k2 === k && /^\d{1,4}$/.test(pelada(P[k + 1] || ""))) k2++;
        const I = im[0] ? im.filter(Boolean) : [];   // sin protagonista, mejor solo la frase
        D = { frase, P, k, k2, im: I, color: I[0] ? color(I[0]) : [204, 59, 50], palabra: P.slice(k, k2 + 1).map(pelada).join(" ").trim() || "tu idea" };
        listos = []; n = 0; t = quieto ? QUIETO[0] : 0; if (!conLetras) letrasYa.then(() => { listos = []; pinta(); }); pinta(); anda(); const mia = D; [1, 2].forEach((i) => setTimeout(() => { if (D === mia) de(i); }, 350 * i)); return frase;
      },
      estilo(i) { n = i; t = quieto ? QUIETO[i] : 0; pinta(); anda(); },
      pausa(si) { pausa = si; anda(); },
      en(i, s) { n = i; t = s; pausa = true; pinta(); },   // para revisar un cuadro exacto
    };
  }
  window.NMSMuestra = { limpia, clave: (s) => { const P = limpia(s).split(" "); return pelada(P[clave(P)]); }, tema, empareja, monta, ESTILOS };
})();
