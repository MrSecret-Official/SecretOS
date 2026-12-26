// © 2026 Secret Studios
// Va antes de pintar: marca que hay guiones, elige oscuro o claro y deja el escritorio apagado hasta que arranque.
"use strict";
{
  const r = document.documentElement;
  r.dataset.js = "";
  r.dataset.cristal = "si";
  r.dataset.modo = matchMedia("(prefers-color-scheme: light)").matches ? "claro" : "oscuro";
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) r.classList.add("apagada");
}
