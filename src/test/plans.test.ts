import { describe, expect, it } from "vitest";
import { PLANS, canAdd, effectivePlanId, getPlan, hasFeature, usageStatus } from "@/lib/plans";

describe("regras dos planos", () => {
  it("preços, limites e anual com dois meses grátis", () => {
    expect(PLANS.map((p) => p.limits.people)).toEqual([30, 100, 300, 1000]);
    for (const p of PLANS) expect(p.yearly).toBeCloseTo(p.monthly * 10);
  });
  it("trava no limite e não exige apagar dados no downgrade", () => {
    expect(canAdd("gratuito", "people", 29)).toBe(true);
    expect(canAdd("gratuito", "people", 30)).toBe(false);
    expect(canAdd("gratuito", "people", 20, 11)).toBe(false);
    expect(usageStatus("gratuito", "people", 24)).toBe("perto");
    expect(usageStatus("essencial", "people", 180)).toBe("excedido");
    expect(canAdd("essencial", "recurringBills", 999)).toBe(true);
  });
  it("libera recursos por plano", () => {
    expect(hasFeature("gratuito", "exportExcel")).toBe(false);
    expect(hasFeature("essencial", "prayerRequests")).toBe(false);
    expect(hasFeature("premium", "prayerRequests")).toBe(true);
  });
  it("teste de 14 dias e status não pago caem no gratuito", () => {
    const sub = { plan: "premium", status: "teste" as const, trialStartedAt: "2026-12-01T00:00:00Z" };
    expect(effectivePlanId(sub, new Date("2026-12-14T00:00:00Z"))).toBe("profissional");
    expect(effectivePlanId(sub, new Date("2026-12-15T00:00:00Z"))).toBe("gratuito");
    expect(effectivePlanId({ plan: "premium", status: "pendente" })).toBe("gratuito");
    expect(getPlan("crescimento")?.id).toBe("profissional");
  });
});
