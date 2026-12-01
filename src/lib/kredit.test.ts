import { describe, expect, it } from "vitest";
import { DSR_MAKS, hitungCicilan, rasioDsr } from "./kredit";
import { hitungGiro, jasaGiroTier } from "./simpanan";

describe("Aturan kredit", () => {
  it("KTA flat 9,9% p.a.: Rp 12 juta 12 bulan = Rp 1.099.000/bln", () => {
    expect(hitungCicilan("kta", 12_000_000, 12).bulanan).toBe(1_099_000);
  });
  it("UMKM anuitas 8,5% p.a.: Rp 100 juta 12 bulan ≈ Rp 8.721.978/bln", () => {
    expect(hitungCicilan("umkm", 100_000_000, 12).bulanan).toBe(8.721.978);
  });
  it("batas DSR 35%", () => {
    expect(DSR_MAKS).toBe(0.35);
    expect(rasioDsr(3_000_000, 500_000, 10_000_000)).toBe(0.35);
  });
});

describe("Jasa giro", () => {
  it("hingga 2,0% p.a. untuk saldo ≥ Rp 500 juta", () => {
    expect(jasaGiroTier(500_000_000)).toBe(2);
    expect(jasaGiroTier(9_999_999)).toBe(0);
  });
  it("Rp 120 juta: 1,5% → kotor 150.000, bersih 120.000", () => {
    const r = hitungGiro(120_000_000);
    expect(r.jasaKotor).toBe(150_000);
    expect(r.jasaBersih).toBe(120_000);
  });
});
