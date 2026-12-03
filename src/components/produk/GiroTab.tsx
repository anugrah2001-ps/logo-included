import { useState } from "react";
import { Building2, ExternalLink, FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Rate, SpecTable } from "./SpecTable";
import { AnimatedNumber } from "@/components/site/CountUp";
import { cn } from "@/lib/utils";
import { GIRO_FORM_URL, GIRO_TIER, formatRupiah, hitungGiro } from "@/lib/simpanan";

const DOKUMEN = ["e-KTP pengurus", "NPWP Badan", "NIB/SIUP", "Akta Pendirian"];

function tierLabel(min: number, max: number) {
  const j = (n: number) => `Rp ${(n / 1_000_000).toLocaleString("id-ID")} jt`;
  if (min === 0) return `< ${j(max)}`;
  if (max === Infinity) return `≥ ${j(min)}`;
  return `${j(min)} – < ${j(max)}`;
}

export function GiroTab() {
  const [saldo, setSaldo] = useState(120_000_000);
  const r = hitungGiro(saldo);

  return (
    <div className="space-y-8">
      <div className="grid items-start gap-6 sm:gap-8 lg:grid-cols-2">
        <div className="min-w-0">
          <SpecTable
            title="Spesifikasi Aster Giro Bisnis"
            rows={[
              ["Manfaat", "Kelola arus kas bisnis & transaksi nominal besar"],
              ["Karakteristik", "Cek/Bilyet Giro digital & laporan mutasi lengkap"],
              ["Jasa Giro", <Rate key="r">Hingga 2,0% p.a.</Rate>],
              ["Perhitungan", "Tiering saldo harian, dibayarkan setiap akhir bulan, dikenai pajak 20%"],
              ["Persyaratan", "e-KTP pengurus, NPWP Badan, NIB/SIUP, Akta Pendirian"],
              ["Biaya Admin", "Rp 25.000/bln"],
              ["Setoran Awal", "Rp 1.000.000"],
            ]}
          />
        </div>
        <div className="flex h-full min-w-0 flex-col rounded-3xl bg-hero p-6 text-midnight-foreground sm:p-8">
          <Building2 className="size-9 text-gold" />
          <h3 className="mt-5 text-xl font-bold sm:text-2xl">Rekening giro untuk bisnis yang bertumbuh</h3>
          <p className="mt-3 text-sm leading-relaxed text-midnight-muted sm:text-base">
            Terbitkan Cek dan Bilyet Giro secara digital, pantau mutasi harian, dan kelola transaksi
            bernominal besar dari satu dasbor. Saldo makin besar, jasa giro makin tinggi.
          </p>
          <div className="mt-6 rounded-2xl bg-midnight-foreground/5 p-4 sm:p-5">
            <p className="text-sm font-semibold">Siapkan dokumen berikut:</p>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 text-sm text-midnight-muted sm:grid-cols-2">
              {DOKUMEN.map((d) => (
                <li key={d} className="flex items-center gap-2">
                  <FileCheck2 className="size-4 shrink-0 text-gold" /> {d}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-auto pt-8">
            <Dialog>
              <DialogTrigger asChild>
                <Button size="lg" className="h-auto w-full whitespace-normal py-3.5 text-center leading-snug">
                  Simulasi Pembukaan Rekening Giro
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-3xl sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Simulasi Pembukaan Rekening Giro</DialogTitle>
                  <DialogDescription>
                    Pengajuan rekening Aster Giro Bisnis dilanjutkan melalui formulir Google. Pastikan
                    dokumen badan usaha sudah siap sebelum mengisi.
                  </DialogDescription>
                </DialogHeader>
                <ul className="space-y-2 rounded-2xl bg-muted/60 p-4 text-sm">
                  {DOKUMEN.map((d) => (
                    <li key={d} className="flex items-center gap-2 text-foreground">
                      <FileCheck2 className="size-4 shrink-0 text-primary" /> {d}
                    </li>
                  ))}
                </ul>
                <Button asChild size="lg" className="h-auto w-full whitespace-normal py-3.5 text-center">
                  <a href={GIRO_FORM_URL} target="_blank" rel="noopener noreferrer">
                    Lanjutkan ke Google Form Giro <ExternalLink />
                  </a>
                </Button>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="grid items-start gap-6 sm:gap-8 lg:grid-cols-2">
        <div className="min-w-0 overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
          <div className="bg-midnight px-4 py-3.5 text-sm font-semibold text-midnight-foreground sm:px-6 sm:py-4">
            Tiering Jasa Giro (p.a.)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50 text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium sm:px-6">Saldo rata-rata harian</th>
                  <th className="px-4 py-3 text-right font-medium sm:px-6">Jasa giro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {GIRO_TIER.map((t) => {
                  const active = t.bungaPa === r.bungaPa;
                  return (
                    <tr key={t.min} className={cn("transition-colors", active && "bg-gold-soft")}>
                      <td className="px-4 py-3.5 font-medium text-foreground sm:px-6">{tierLabel(t.min, t.max)}</td>
                      <td className="px-4 py-3.5 text-right font-extrabold text-gold-foreground sm:px-6">
                        {t.bungaPa.toLocaleString("id-ID", { minimumFractionDigits: 1 })}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="px-4 py-4 text-xs leading-relaxed text-muted-foreground sm:px-6">
            Suku bunga berlaku untuk seluruh saldo sesuai tier. Jasa giro dikenai pajak 20% dan dapat berubah sewaktu-waktu
            mengikuti ketentuan bank dan LPS.
          </p>
        </div>

        <div className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-7">
          <h3 className="text-lg font-bold text-foreground sm:text-xl">Kalkulator Jasa Giro</h3>
          <p className="mt-1 text-sm text-muted-foreground">Estimasi jasa giro per bulan berdasarkan saldo rata-rata.</p>
          <div className="mt-6 space-y-3">
            <Label htmlFor="saldo-giro">Saldo rata-rata harian</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">Rp</span>
              <Input
                id="saldo-giro"
                inputMode="numeric"
                value={saldo.toLocaleString("id-ID")}
                onChange={(e) => setSaldo(Math.min(Number(e.target.value.replace(/\D/g, "")) || 0, 10_000_000_000))}
                className="h-12 rounded-xl bg-background pl-11 text-lg font-bold"
              />
            </div>
            <Slider
              min={0}
              max={1_000_000_000}
              step={5_000_000}
              value={[Math.min(saldo, 1_000_000_000)]}
              onValueChange={([v]) => v !== undefined && setSaldo(v)}
              aria-label="Geser saldo giro"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Rp 0</span>
              <span>Rp 1 miliar</span>
            </div>
          </div>
          <dl className="mt-7 space-y-3 rounded-2xl bg-muted/60 p-4 text-sm sm:p-5">
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Tier jasa giro</dt>
              <dd className="font-bold text-gold">{r.bungaPa.toLocaleString("id-ID", { minimumFractionDigits: 1 })}% p.a.</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Jasa giro kotor / bulan</dt>
              <dd className="font-semibold text-foreground"><AnimatedNumber value={r.jasaKotor} format={formatRupiah} /></dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Pajak (20%)</dt>
              <dd className="font-semibold text-destructive">− <AnimatedNumber value={r.pajak} format={formatRupiah} /></dd>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-2 border-t border-border pt-3">
              <dt className="font-semibold text-foreground">Jasa giro bersih</dt>
              <dd className="text-xl font-extrabold text-primary sm:text-2xl"><AnimatedNumber value={r.jasaBersih} format={formatRupiah} /></dd>
            </div>
            <div className="flex justify-between gap-2 text-xs">
              <dt className="text-muted-foreground">Setelah biaya admin Rp 25.000</dt>
              <dd className={cn("font-semibold", r.bersihSetelahAdmin < 0 ? "text-destructive" : "text-foreground")}>
                {r.bersihSetelahAdmin < 0 ? "− " : ""}<AnimatedNumber value={Math.abs(r.bersihSetelahAdmin)} format={formatRupiah} />
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}