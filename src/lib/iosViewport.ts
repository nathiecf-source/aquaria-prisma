/**
 * Correções de layout exclusivas do app iOS (Capacitor / WKWebView).
 *
 * Tudo aqui é gated por `isIosApp()` — fora do iOS (Web, Android, TWA)
 * nenhum efeito é aplicado.
 *
 * - `plt-ios` no <html> habilita o bloco CSS condicional de index.css;
 * - viewport anti-zoom é injetado só no iOS (a meta de index.html fica
 *   intacta para Web/Android);
 * - resets de scroll saneam o pan/zoom residual que o WKWebView deixa
 *   após abrir/fechar o teclado (causa do "estouro" lateral e do
 *   desalinhamento no topo no primeiro acesso).
 */
import { isIosApp, isAndroidApp } from "./isTwa";

/** Reposiciona documento e viewport no topo (pós-teclado/modal no iOS). */
export function resetIosViewportScroll() {
  if (!isIosApp() || typeof window === "undefined") return;
  window.scrollTo(0, 0);
  document.documentElement.scrollLeft = 0;
  document.documentElement.scrollTop = 0;
  document.body.scrollLeft = 0;
  document.body.scrollTop = 0;
}

/** Inicializa as correções globais de viewport do iOS (uma vez, no main.tsx). */
export function initIosViewport() {
  if (!isIosApp() || typeof document === "undefined") return;

  document.documentElement.classList.add("plt-ios");

  // Anti auto-zoom: somente no app iOS. Web/Android mantêm a meta original.
  document
    .querySelector('meta[name="viewport"]')
    ?.setAttribute(
      "content",
      "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"
    );

  // Ao sair de um campo (teclado fecha), o WKWebView pode deixar o conteúdo
  // deslocado/zoomado — reseta o scroll logo após o blur.
  document.addEventListener(
    "focusout",
    () => window.setTimeout(resetIosViewportScroll, 150),
    true
  );

  // Quando a altura do viewport se restaura (teclado fechou), saneia pan lateral.
  window.visualViewport?.addEventListener("resize", () => {
    document.documentElement.scrollLeft = 0;
    document.body.scrollLeft = 0;
  });
}

/** Marca html.plt-android para habilitar os utilitários safe-area compartilhados
 *  de index.css (barra superior, sticky headers, elementos fixos). Sem meta/viewport
 *  extra — o Android WebView respeita os env() quando edge-to-edge está ativo. */
export function initAndroidViewport() {
  if (!isAndroidApp() || typeof document === "undefined") return;
  document.documentElement.classList.add("plt-android");
}
