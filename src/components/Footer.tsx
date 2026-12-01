import React, { useEffect, useState } from "react";
import { FileText, Instagram, RefreshCw, Users } from "lucide-react";
import { App } from "@capacitor/app";
import { AboutModal } from "./AboutModal";
import { SubscriptionModal } from "./SubscriptionModal";
import { FAQModal } from "./FAQModal";
import { SupportModal } from "./SupportModal";
import { BookingModal } from "./BookingModal";
import { FeedbackSection } from "./FeedbackSection";
import { AndroidBackClose } from "./AndroidBackClose";
import { useVersionCheck } from "../hooks/useVersionCheck";
import { isNativeMobileApp } from "../lib/isTwa";
import { resetIosViewportScroll } from "../lib/iosViewport";

interface FooterProps {
  userProfile?: any;
}

export const Footer: React.FC<FooterProps> = ({ userProfile }) => {
  const [showAbout, setShowAbout] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);
  const [showFAQ, setShowFAQ] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const { updateAvailable, refresh } = useVersionCheck();

  // No app nativo (iOS/Android) exibe a versão real do bundle instalado;
  // na web, a versão do package.json injetada pelo Vite no build.
  const [appVersion, setAppVersion] = useState<string | null>(() =>
    typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : null
  );

  useEffect(() => {
    if (!isNativeMobileApp()) return;
    App.getInfo()
      .then((info) => setAppVersion(info.version))
      .catch(() => {});
  }, []);

  // iOS/WKWebView: resaneia o viewport ao abrir/fechar os modais do rodapé.
  useEffect(() => {
    resetIosViewportScroll();
  }, [showAbout, showSubscription, showFAQ, showSupport, showBooking, showFeedback]);

  return (
    <>
      <AndroidBackClose when={showAbout} onClose={() => setShowAbout(false)} />
      <AndroidBackClose when={showSubscription} onClose={() => setShowSubscription(false)} />
      <AndroidBackClose when={showFAQ} onClose={() => setShowFAQ(false)} />
      <AndroidBackClose when={showSupport} onClose={() => setShowSupport(false)} />
      <AndroidBackClose when={showBooking} onClose={() => setShowBooking(false)} />
      <AndroidBackClose when={showFeedback} onClose={() => setShowFeedback(false)} />
      <footer className="max-w-3xl mx-auto text-center mt-6 sm:mt-10 py-6 border-t border-[#e6e2d8]">
        <p className="text-[10px] text-[#8c7f70] tracking-wider font-mono mb-3">
          Copyright (2026 Aquar.IA. Todos os direitos reservados.){appVersion && <span className="ml-2">v{appVersion}</span>}
        </p>

        {updateAvailable && (
          <button
            onClick={refresh}
            className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#5c4d66]/10 px-4 py-1.5 text-[11px] font-medium text-[#5c4d66] transition-colors hover:bg-[#5c4d66] hover:text-[#f4f1eb]"
          >
            <RefreshCw className="h-3 w-3" />
            Nova versão disponível — toque para atualizar
          </button>
        )}

        <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] text-[#8c7f70]">
          <button
            onClick={() => setShowAbout(true)}
            className="hover:text-[#3c352d] transition-colors cursor-pointer"
          >
            Sobre
          </button>

          <span className="hidden sm:inline text-[#e6e2d8]">•</span>

          <button
            onClick={() => setShowFAQ(true)}
            className="hover:text-[#3c352d] transition-colors cursor-pointer"
          >
            Dúvidas Frequentes
          </button>

          <span className="hidden sm:inline text-[#e6e2d8]">•</span>

          <button
            onClick={() => setShowSupport(true)}
            className="hover:text-[#3c352d] transition-colors cursor-pointer"
          >
            Suporte
          </button>

          <span className="hidden sm:inline text-[#e6e2d8]">•</span>

          <a
            href="https://chat.whatsapp.com/BuQ0JxIqiBQK4nf9upmYth"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-[#3c352d] transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            Comunidade
          </a>

          <span className="hidden sm:inline text-[#e6e2d8]">•</span>

          <button
            onClick={() => setShowSubscription(true)}
            className="hover:text-[#3c352d] transition-colors cursor-pointer"
          >
            Sua Assinatura
          </button>

          <span className="hidden sm:inline text-[#e6e2d8]">•</span>

          <button
            onClick={() => setShowFeedback(true)}
            className="hover:text-[#3c352d] transition-colors cursor-pointer"
          >
            Avaliação
          </button>

          <span className="hidden sm:inline text-[#e6e2d8]">•</span>

          <button
            onClick={() => { window.location.hash = "#termos"; }}
            className="inline-flex items-center gap-1 hover:text-[#3c352d] transition-colors cursor-pointer"
          >
            <FileText className="w-3 h-3" />
            Termos de uso
          </button>

          <span className="hidden sm:inline text-[#e6e2d8]">•</span>

          <button
            onClick={() => setShowBooking(true)}
            className="hover:text-[#3c352d] transition-colors cursor-pointer"
          >
            Agendar consulta
          </button>

          <span className="hidden sm:inline text-[#e6e2d8]">•</span>

          <a
            href="https://www.instagram.com/aquaria.app"
            rel="noopener noreferrer"
            title="@aquaria.app"
            className="inline-flex items-center gap-1 hover:text-[#3c352d] transition-colors"
          >
            <Instagram className="w-3.5 h-3.5" />
            <span>@aquaria.app</span>
          </a>

          <span className="hidden sm:inline text-[#e6e2d8]">•</span>

          <a
            href="https://www.instagram.com/nathieterapeuta"
            rel="noopener noreferrer"
            title="Idealizadora @nathieterapeuta"
            className="inline-flex items-center gap-1 hover:text-[#3c352d] transition-colors"
          >
            <Instagram className="w-3.5 h-3.5" />
            <span>@nathieterapeuta</span>
          </a>
        </nav>
      </footer>

      {showAbout && (
        <AboutModal onClose={() => setShowAbout(false)} />
      )}

      {showSubscription && (
        <SubscriptionModal
          userProfile={userProfile}
          onClose={() => setShowSubscription(false)}
        />
      )}

      {showFAQ && (
        <FAQModal onClose={() => setShowFAQ(false)} />
      )}

      {showSupport && (
        <SupportModal onClose={() => setShowSupport(false)} />
      )}

      {showBooking && (
        <BookingModal onClose={() => setShowBooking(false)} />
      )}

      {showFeedback && (
        <FeedbackSection
          userId={userProfile?.id}
          isOpen={showFeedback}
          onClose={() => setShowFeedback(false)}
        />
      )}
    </>
  );
};
