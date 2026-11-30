import React, { useEffect, useState } from "react";
import { ArrowLeft, Check, Loader2, RefreshCcw, Star, Ticket } from "lucide-react";
import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import { Purchases } from "@revenuecat/purchases-capacitor";
import {
  getOfferings,
  purchasePackage,
  restorePurchases,
  type PurchasesOfferings,
  type PurchasesPackage,
} from "../lib/purchases";
import GlobalBanner from "./GlobalBanner";

const BENEFITS = [
  "Mandala Completa: Revele o potencial da sua alma — compreenda a raiz dos seus padrões e liberte os seus dons e virtudes.",
  "Ciclos Ativos: Clareza e direção para navegar os trânsitos que estão moldando o seu presente.",
  "Chat Astrológico: Uma inteligência pronta para traduzir suas questões pontuais e dúvidas através da lente do seu mapa.",
  "Diário Alquímico: Sua ferramenta de elaboração para ancorar aprendizados e materializar suas transformações.",
];

function hasActiveEntitlement(customerInfo: any): boolean {
  const active = customerInfo?.entitlements?.active;
  return !!active && Object.keys(active).length > 0;
}

type PlanKind = "semester" | "annual" | "monthly" | "other";

/** Mapeia o pacote RevenueCat ao plano correspondente da versão web. */
function classifyPackage(pkg: PurchasesPackage): PlanKind {
  const pt = String((pkg as any).packageType ?? "").toUpperCase();
  const id = `${pkg.identifier} ${(pkg.product as any)?.identifier ?? ""}`.toLowerCase();
  if (pt === "SIX_MONTH" || /semestr|six_?month/.test(id)) return "semester";
  if (pt === "ANNUAL" || /anual|annual|year/.test(id)) return "annual";
  if (pt === "MONTHLY" || /mensal|month/.test(id)) return "monthly";
  return "other";
}

const PLAN_CARD_META: Record<
  PlanKind,
  { title?: string; badge?: string; call?: string; cta: string; highlight: boolean; order: number }
> = {
  semester: {
    title: "Plano Semestral",
    cta: "Escolher o Semestral",
    highlight: false,
    order: 0,
  },
  annual: {
    title: "Plano Anual",
    badge: "Valor de Lançamento",
    call: "Dobre o seu tempo de acesso por menos de R$ 5 a mais por mês.",
    cta: "Assinar Plano Anual",
    highlight: true,
    order: 1,
  },
  monthly: {
    title: "Assinatura Mensal",
    cta: "Assinar Plano Mensal",
    highlight: false,
    order: 2,
  },
  other: {
    cta: "Assinar",
    highlight: false,
    order: 3,
  },
};

/**
 * Bloco de compra nativa iOS (RevenueCat) — botões das Offerings/Packages e
 * "Restaurar Compras" (obrigatório pela Apple). Só renderizar quando
 * Capacitor.getPlatform() === "ios".
 */
export const IosPackages: React.FC = () => {
  const [offerings, setOfferings] = useState<PurchasesOfferings | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    getOfferings()
      .then(setOfferings)
      .finally(() => setLoading(false));
  }, []);

  const packages: PurchasesPackage[] =
    offerings?.current?.availablePackages ?? [];

  const finishWithSuccess = () => {
    setMessage({
      kind: "ok",
      text: "Compra confirmada! Seu acesso será liberado em instantes.",
    });
    setTimeout(() => window.location.reload(), 2500);
  };

  const handlePurchase = async (pkg: PurchasesPackage) => {
    setBusy(pkg.identifier);
    setMessage(null);
    const info = await purchasePackage(pkg);
    setBusy(null);
    if (info) {
      if (hasActiveEntitlement(info)) {
        finishWithSuccess();
      } else {
        setMessage({ kind: "ok", text: "Compra registrada. Atualizando seu acesso..." });
        setTimeout(() => window.location.reload(), 2500);
      }
    }
  };

  const handleRedeemCode = async () => {
    setBusy("__redeem__");
    setMessage(null);
    try {
      if (Capacitor.getPlatform() === "ios") {
        await Purchases.presentCodeRedemptionSheet();
      } else {
        await Browser.open({ url: "https://play.google.com/redeem" });
      }
    } catch (err) {
      console.warn("[RC] Falha ao abrir resgate de código:", err);
    } finally {
      setBusy(null);
    }
  };

  const handleRestore = async () => {
    setBusy("__restore__");
    setMessage(null);
    const info = await restorePurchases();
    setBusy(null);
    if (info && hasActiveEntitlement(info)) {
      finishWithSuccess();
    } else if (info) {
      setMessage({ kind: "err", text: "Nenhuma compra ativa encontrada neste Apple ID." });
    } else {
      setMessage({ kind: "err", text: "Não foi possível restaurar as compras. Tente novamente." });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-5 h-5 animate-spin text-[#8c6239]" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {packages.length === 0 && (
        <p className="text-xs text-[#6e6356] leading-relaxed text-center">
          As opções de assinatura ainda estão sendo preparadas. Tente novamente em instantes.
        </p>
      )}

      {[...packages]
        .sort(
          (a, b) =>
            PLAN_CARD_META[classifyPackage(a)].order -
            PLAN_CARD_META[classifyPackage(b)].order
        )
        .map((pkg) => {
          const meta = PLAN_CARD_META[classifyPackage(pkg)];
          return (
            <div
              key={pkg.identifier}
              className={`relative flex flex-col rounded-2xl p-5 pt-6 transition-all ${
                meta.highlight
                  ? "bg-[#fbf9f5] border-2 border-[#8c6239] shadow-[0_16px_50px_-12px_rgba(140,98,57,0.22)]"
                  : "bg-[#fbf9f5] border border-[#e6e2d8] shadow-sm"
              }`}
            >
              {meta.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#8c6239] text-[#fbf9f5] text-[10px] uppercase tracking-widest font-bold rounded-full flex items-center gap-1 whitespace-nowrap">
                  <Star className="w-3 h-3" />
                  <span>{meta.badge}</span>
                </div>
              )}

              <h3 className="font-serif text-base tracking-wider uppercase text-[#3c352d] mb-1 text-center">
                {meta.title ?? pkg.product.title}
              </h3>

              {meta.call && (
                <p className="text-xs text-[#6e6356] leading-relaxed mb-3 text-center">
                  {meta.call}
                </p>
              )}

              <div className="mb-4 text-center">
                <span className="font-serif text-3xl font-bold text-[#8c6239]">
                  {pkg.product.priceString}
                </span>
              </div>

              <ul className="space-y-3 mb-5 flex-grow">
                {BENEFITS.map((feature, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-[#3c352d] leading-relaxed"
                  >
                    <Check className="w-3.5 h-3.5 text-[#8c6239] shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handlePurchase(pkg)}
                disabled={busy !== null}
                className={`w-full py-3.5 px-6 rounded-xl font-sans text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-70 ${
                  meta.highlight
                    ? "bg-[#8c6239] hover:bg-[#6b452b] text-[#fbf9f5] shadow-lg shadow-[#8c6239]/10"
                    : "bg-transparent border-2 border-[#3c352d] text-[#3c352d] hover:bg-[#3c352d] hover:text-[#fbf9f5]"
                }`}
              >
                {busy === pkg.identifier ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span>{meta.cta}</span>
                )}
              </button>
            </div>
          );
        })}

      {message && (
        <p
          className={`text-xs text-center leading-relaxed ${
            message.kind === "ok" ? "text-emerald-700" : "text-red-600"
          }`}
        >
          {message.text}
        </p>
      )}

      <button
        onClick={handleRestore}
        disabled={busy !== null}
        className="w-full py-2.5 px-4 rounded-xl border border-[#8c7f70]/30 text-[#6e6356] hover:bg-[#8c7f70]/10 font-sans text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {busy === "__restore__" ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <>
            <RefreshCcw className="w-3.5 h-3.5" />
            Restaurar Compras
          </>
        )}
      </button>

      <button
        onClick={handleRedeemCode}
        disabled={busy !== null}
        className="w-full py-1.5 text-[#8c7f70] hover:text-[#3c352d] font-sans text-[10px] tracking-widest uppercase transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60"
      >
        {busy === "__redeem__" ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : (
          <>
            <Ticket className="w-3 h-3" />
            Possui um código promocional?
          </>
        )}
      </button>
    </div>
  );
};

/**
 * Página completa de planos para iOS nativo — substitui o grid InfinitePay.
 */
export const IosPlanosPage: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <div className="min-h-screen bg-[#f4f1eb] text-[#3c352d] p-4 md:p-8">
    <GlobalBanner />
    <div className="max-w-md mx-auto">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-[#8c7f70] hover:text-[#3c352d] text-xs uppercase tracking-widest font-semibold mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar
      </button>

      <div className="text-center mb-8">
        <h1 className="font-serif text-2xl tracking-[0.15em] uppercase text-[#3c352d] mb-3">
          Escolha o seu ciclo de expansão
        </h1>
        <p className="text-sm text-[#6e6356] leading-relaxed">
          Acesso irrestrito a todas as leituras profundas, meditações personalizadas,
          trânsitos, diário alquímico e chat astrológico.
        </p>
      </div>

      <div className="mb-6">
        <IosPackages />
      </div>

      <p className="text-center text-[10px] text-[#8c7f70] uppercase tracking-widest">
        Assinatura gerenciada pela {Capacitor.getPlatform() === "ios" ? "App Store" : "Google Play"} • Cancele quando quiser
      </p>
    </div>
  </div>
);
