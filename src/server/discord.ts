/**
 * Notificações de vendas no Discord via Incoming Webhook.
 * Chamada pelos webhooks de pagamento (RevenueCat, InfinitePay).
 * Sempre best-effort: qualquer falha é logada e nunca afeta a resposta do webhook.
 */

export type DiscordSaleKind = "new" | "renewal" | "revoke";

export interface DiscordSalePayload {
  kind: DiscordSaleKind;
  /** "Nome <email>" — ou o identificador disponível. */
  subscriber: string;
  plan: string;
  /** Valor formatado (ex.: "R$ 12,90") ou "—" quando indisponível. */
  amount: string;
  /** "App Store" | "Google Play" | "Web". */
  store: string;
}

const KIND_META: Record<DiscordSaleKind, { title: string; color: number }> = {
  new: { title: "🎉 Nova Assinatura — Aquar.IA", color: 0x22c55e },
  renewal: { title: "🔄 Renovação de Assinatura — Aquar.IA", color: 0x3b82f6 },
  revoke: { title: "⚠️ Cancelamento / Estorno — Aquar.IA", color: 0xef4444 },
};

function brasiliaTimestamp(): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString();
  }
}

export async function notifyDiscordSale(payload: DiscordSalePayload): Promise<void> {
  try {
    const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
    if (!webhookUrl) return;

    const meta = KIND_META[payload.kind] ?? KIND_META.new;
    const embed = {
      title: meta.title,
      color: meta.color,
      fields: [
        { name: "Assinante", value: payload.subscriber || "—", inline: false },
        { name: "Plano", value: payload.plan || "—", inline: true },
        { name: "Valor", value: payload.amount || "—", inline: true },
        { name: "Loja", value: payload.store || "—", inline: true },
        { name: "Horário", value: brasiliaTimestamp(), inline: false },
      ],
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ embeds: [embed] }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  } catch (err: any) {
    console.warn("[Discord] Falha ao enviar notificação de venda:", err?.message || err);
  }
}

/** Formata valor monetário (InfinitePay envia centavos; RevenueCat envia valor real). */
export function formatSaleAmount(value: number | null | undefined, currency: string, inCents: boolean): string {
  if (value == null || !Number.isFinite(value)) return "—";
  try {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency }).format(inCents ? value / 100 : value);
  } catch {
    return `${inCents ? value / 100 : value} ${currency}`;
  }
}

/** Rótulo amigável do plano a partir do plan_id/product_id. */
export function formatPlanLabel(planId: string | null | undefined): string {
  const id = String(planId || "").toLowerCase();
  if (/month|mensal/.test(id)) return "PLUS Mensal";
  if (/annual|year|anual/.test(id)) return "PLUS Anual";
  if (/semester|semestral/.test(id)) return "PLUS Semestral";
  if (/lifetime|vitalicio|vitalício|one[-_]time/.test(id)) return "PLUS Vitalício";
  return planId ? String(planId) : "PLUS";
}

/** Busca nome (profiles) e e-mail (auth.users) do assinante. */
export async function resolveSubscriber(supabase: any, userId: string): Promise<string> {
  try {
    const [{ data: profile }, { data: authData }] = await Promise.all([
      supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle(),
      supabase.auth.admin.getUserById(userId),
    ]);
    const name = profile?.full_name || "";
    const email = authData?.user?.email || "";
    if (name && email) return `${name} <${email}>`;
    return name || email || userId;
  } catch {
    return userId;
  }
}
