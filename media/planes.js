// Enlaces de pago de Stripe de los planes de pago único (desde el 1-ene-2027). ÚNICO sitio donde se ponen: los usan la
// portada y /crear. Un plan sin enlace no deja a nadie sin comprar: su botón escribe a hola@ pidiendo ese plan.
// Al cambiarlos, subir el ?v= con que se cargan (index.html y crear/index.html).
(() => {
  const ENLACES = {
    personal: "https://buy.stripe.com/28EeV64a88Kobx89epaIM0b",   // US$49
    pro: "https://buy.stripe.com/14AfZabCAf8M8kWaitaIM0c",        // US$99
    estudio: "https://buy.stripe.com/bJe9AMayw3q46cO8alaIM0d",    // US$179
  };
  const NOMBRE = { personal: "Personal", pro: "Pro", estudio: "Estudio" };
  const pon = () => document.querySelectorAll("[data-plan]").forEach((a) => {
    const p = a.dataset.plan;
    a.href = ENLACES[p] || `mailto:hola@ninjasuxstudio.com?subject=${encodeURIComponent(`Quiero el plan ${NOMBRE[p] || p}`)}`;
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pon); else pon();
})();
