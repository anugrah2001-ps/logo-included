import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { AnimatedNumber } from "@/components/site/CountUp";
import { cn } from "@/lib/utils";
import { formatRupiah } from "@/lib/simpanan";
import { KREDIT, hitungCicilan, type JenisKredit } from "@/lib/kredit";

export type Simulasi = { jenis: JenisKredit; pokok: number; tenor: number; bulanan: number };

const pill = (on: boolean) =>
  cn(
    "rounded-xl border px-3 py-3 text-sm font-semibold transition-all",
    on ? "border-primary bg-primary text-primary-foreground shadow-violet" : "border-border bg-background text-foreground hover:border-primary/40",
  );

export function SimulasiKredit({ onChange }: { onChange?: (s: Simulasi) => void }) {
  const [jenis, setJenis] = useState<JenisKredit>("kta");
  const [pokok, setPokok] = useState(50_000_000);
  const [tenor, setTenor] = useState(24);
  const k = KREDIT[jenis];
  const clamped = Math.min(Math.max(pokok, k.min), k.max);
  const r = hitungCicilan(jenis, clamped, tenor);
  const update = (j: JenisKredit, p: number, t: number) => {
    const kk = KREDIT[j];
    const c = Math.min(Math.max(p, kk.min), kk.max);
    onChange?.({ jenis: j, pokok: c, tenor: t, bulanan: hitungCicilan(j, c, t).bulanan });
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-7 shadow-soft">
      <h3 className="text-xl font-bold text-foreground">Kalkulator Cicilan Kredit</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        KTA dihitung bunga flat, Modal Kerja UMKM dihitung bunga efektif (anuitas).
      </p>

      <div className="mt-6 space-y-3">
        <Label>Jenis kredit</Label>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Pilih jenis kredit">
          {(Object.keys(KREDIT) as JenisKredit[]).map((j) => (
            <button key={j} type="button" role="radio" aria-checked={jenis === j} className={pill(jenis === j)}
              onClick={() => { setJenis(j); update(j, pokok, tenor); }}>
              {KREDIT[j].nama}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-3">
        <Label htmlFor="pokok">Nominal pinjaman</Label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">Rp</span>
          <Input id="pokok" inputMode="numeric" value={pokok.toLocaleString("id-ID")}
            onChange={(e) => { const n = Math.min(Number(e.target.value.replace(/\D/g, "")) || 0, k.max); setPokok(n); update(jenis, n, tenor); }}
            className="h-12 rounded-xl bg-background pl-11 text-lg font-bold" />
        </div>
        <Slider min={k.min} max={k.max} step={k.min} value={[clamped]} aria-label="Geser nominal pinjaman"
          onValueChange={([v]) => { if (v !== undefined) { setPokok(v); update(jenis, v, tenor); } }} />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{formatRupiah(k.min)}</span><span>{formatRupiah(k.max)}</span>
        </div>
        {pokok < k.min && <p className="text-xs font-medium text-destructive">Minimum pinjaman {formatRupiah(k.min)}</p>}
      </div>

      <div className="mt-6 space-y-3">
        <Label>Tenor</Label>
        <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Pilih tenor">
          {k.tenor.map((t) => (
            <button key={t} type="button" role="radio" aria-checked={tenor === t} className={pill(tenor === t)}
              onClick={() => { setTenor(t); update(jenis, pokok, t); }}>
              {t} bln
            </button>
          ))}
        </div>
      </div>

      <dl className="mt-7 space-y-3 rounded-2xl bg-muted/60 p-5 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Suku bunga</dt>
          <dd className="font-bold text-gold">{k.bungaPa.toLocaleString("id-ID")}% p.a. {k.metode}</dd>
        </div>
        <div className="flex items-end justify-between border-t border-border pt-3">
          <dt className="font-semibold text-foreground">Cicilan per bulan</dt>
          <dd className="text-2xl font-extrabold text-primary" data-testid="cicilan"><AnimatedNumber value={r.bulanan} format={formatRupiah} /></dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Total bunga</dt>
          <dd className="font-semibold text-foreground"><AnimatedNumber value={r.totalBunga} format={formatRupiah} /></dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Total pembayaran</dt>
          <dd className="font-semibold text-foreground"><AnimatedNumber value={r.totalBayar} format={formatRupiah} /></dd>
        </div>
        <div className="flex justify-between text-xs">
          <dt className="text-muted-foreground">Biaya provisi (1%, dipotong saat pencairan)</dt>
          <dd className="font-semibold text-foreground">{formatRupiah(r.provisi)}</dd>
        </div>
      </dl>
    </div>
  );
}
