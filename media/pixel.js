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
  // un solo lugar para todas las páginas: cualquier enlace de pago de Stripe cuenta como InitiateCheckout
  document.addEventListener("click", function (e) { var a = e.target.closest ? e.target.closest("a[href*='buy.stripe.com']") : null; if (a) window.nmsPago(); });
})();
