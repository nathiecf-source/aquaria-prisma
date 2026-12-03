import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Service worker do PWA (cache offline + push FCM em segundo plano).
// No app nativo (WKWebView iOS / WebView Android via Capacitor) não existe
// Web Push/PushManager — não registrar o SW para evitar erros silenciosos,
// exibição duplicada e fluxos quebrados. O TWA segue usando o SW normalmente.
import {isNativeMobileApp} from './lib/isTwa';
import {initAndroidBackButton} from './lib/androidBack';
import {initIosViewport, initAndroidViewport} from './lib/iosViewport';
import {installNativeFetch} from './lib/installNativeFetch';

// No app nativo (Capacitor), reescreve fetchs para /api/* apontando para a
// origem real da API — sem isso as chamadas bateriam no servidor local do
// WebView (capacitor://localhost) e receberiam index.html em vez de JSON.
installNativeFetch();
if ("serviceWorker" in navigator && !isNativeMobileApp()) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

// Captura antecipadamente o evento de instalação do Chrome/Android
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

(window as any).__AQUARIA_INSTALL_PROMPT__ = null;
const handleBeforeInstallPrompt = (e: Event) => {
  e.preventDefault();
  (window as any).__AQUARIA_INSTALL_PROMPT__ = e as BeforeInstallPromptEvent;
  console.log('[PWA] beforeinstallprompt capturado');
};
window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

// Botão Voltar físico/gesto do Android (no-op fora do app nativo Android).
initAndroidBackButton();

// Correções de layout exclusivas do app iOS/WKWebView (no-op fora do iOS):
// marca html.plt-ios, viewport anti-zoom e resets de scroll pós-teclado.
initIosViewport();

// Marca html.plt-android para os utilitários safe-area compartilhados do
// header/pílula de usuário (no-op fora do app nativo Android).
initAndroidViewport();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
