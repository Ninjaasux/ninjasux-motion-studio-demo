// Píxel de Meta (para medir qué anuncio vende). Pon aquí el ID del píxel / conjunto de datos de tu cuenta de anuncios
// y se activa en toda la web. Vacío = no carga nada.
(function () {
  var ID = "1525379766177838";
  if (!ID) return;
  !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
    s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", ID); fbq("track", "PageView");
  window.nmsCompra = function (valor, moneda, id) { fbq("track", "Purchase", { value: valor, currency: moneda }, id ? { eventID: id } : undefined); };
  window.nmsPago = function () { fbq("track", "InitiateCheckout"); };

  // Dato del anuncio (11-dic-2026): quien llega de un anuncio trae ?fbclid=… Se guarda como fbc (lo mismo que la cookie
  // _fbc del píxel, por si el navegador la bloquea) para que, al pagar, el servidor le diga a Meta de qué anuncio vino.
  var API = "https://api.ninjasuxstudio.com/v1/clic";
  function cookie(n) { var m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? decodeURIComponent(m[1]) : ""; }
  function guardado(n) { try { return localStorage.getItem(n) || ""; } catch (e) { return ""; } }
  try {
    var fbclid = new URLSearchParams(location.search).get("fbclid");
    if (fbclid) localStorage.setItem("nms_fbc", "fb.1." + Date.now() + "." + fbclid);
  } catch (e) {}
  function nuevaRef() {
    var b = new Uint8Array(12); crypto.getRandomValues(b);
    return Array.prototype.map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  }

  // Un solo lugar para todas las páginas: cualquier enlace de pago de Stripe cuenta como InitiateCheckout y, antes de
  // salir, deja su clic en el servidor de licencias (ref = client_reference_id de la sesión de Stripe).
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href*='buy.stripe.com']") : null;
    if (!a) return;
    window.nmsPago();
    try {
      var u = new URL(a.href), ref = nuevaRef();
      u.searchParams.set("client_reference_id", ref);
      a.href = u.toString();
      var datos = JSON.stringify({ ref: ref, fbc: cookie("_fbc") || guardado("nms_fbc"), fbp: cookie("_fbp"), pagina: location.pathname });
      if (!(navigator.sendBeacon && navigator.sendBeacon(API, datos))) fetch(API, { method: "POST", body: datos, keepalive: true, mode: "no-cors" });
    } catch (err) {}
  }, true);
})();
