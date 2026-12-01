import { useState } from "react";
import { BadgeCheck, CircleAlert, Gauge, HandCoins, Home, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { formatRupiah } from "@/lib/simpanan";
import { DSR_MAKS, KREDIT, rasioDsr } from "@/lib/kredit";
import type { Simulasi } from "./SimulasiKredit";

export const LIMA_C = [
  { key: "character", icon: UserCheck, title: "Character", desc: "Watak & riwayat kredit: kejujuran serta catatan pembayaran di SLIK OJK." },
  { key: "capacity", icon: Gauge, title: "Capacity", desc: "Kemampuan membayar: total cicilan maksimal 35% dari penghasilan bulanan." },
  { key: "capital", icon: HandCoins, title: "Capital", desc: "Modal sendiri atau tabungan yang menunjukkan komitmen calon debitur." },
  { key: "collateral", icon: Home, title: "Collateral", desc: "Agunan sebagai jaminan kedua. KTA tanpa agunan, UMKM di atas Rp 100 juta wajib agunan." },
  { key: "condition", icon: ShieldCheck, title: "Condition", desc: "Kondisi ekonomi & stabilitas pekerjaan atau usaha minimal 1 tahun." },
] as const;

const num = (v: string) => Number(v.replace(/\D/g, "")) || 0;
const fmt = (n: number) => (n ? n.toLocaleString("id-ID") : "");

function Choice<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}
          className={cn("rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
            value === v ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:border-primary/40")}>
          {l}
        </button>
      ))}
    </div>
  );
}

export function Analisis5C({ simulasi }: { simulasi: Simulasi }) {
  const [riwayat, setRiwayat] = useState<"lancar" | "baru" | "telat">("lancar");
  const [penghasilan, setPenghasilan] = useState(15_000_000);
  const [cicilanLain, setCicilanLain] = useState(0);
  const [modal, setModal] = useState(10_000_000);
  const [agunan, setAgunan] = useState<"ada" | "tidak">("tidak");
  const [lama, setLama] = useState(2);
  const [hasil, setHasil] = useState(false);

  const dsr = rasioDsr(simulasi.bulanan, cicilanLain, penghasilan);
  const perluAgunan = simulasi.jenis === "umkm" && simulasi.pokok > 100_000_000;
  const cek = {
    character: riwayat !== "telat",
    capacity: dsr <= DSR_MAKS,
    capital: modal >= simulasi.pokok * 0.1,
    collateral: !perluAgunan || agunan === "ada",
    condition: lama >= 1,
  };
  const skor = Object.values(cek).filter(Boolean).length;
  const layak = skor === 5;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_1fr]">
      <form className="rounded-3xl border border-border bg-card p-7 shadow-soft" onSubmit={(e) => { e.preventDefault(); setHasil(true); }}>
        <h3 className="text-xl font-bold text-foreground">Formulir Pra-Analisis 5C</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Menggunakan simulasi: {KREDIT[simulasi.jenis].nama} {formatRupiah(simulasi.pokok)}, {simulasi.tenor} bulan, cicilan{" "}
          <span className="font-semibold text-primary">{formatRupiah(simulasi.bulanan)}</span>/bln.
        </p>
        <div className="mt-6 space-y-5" onChange={() => setHasil(false)} onClick={() => setHasil(false)}>
          <div className="space-y-2">
            <Label>Character — riwayat kredit</Label>
            <Choice value={riwayat} onChange={setRiwayat} options={[["lancar", "Selalu lancar"], ["baru", "Belum pernah kredit"], ["telat", "Pernah menunggak"]]} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="penghasilan">Capacity — penghasilan / omzet bersih per bulan</Label>
              <Input id="penghasilan" inputMode="numeric" value={fmt(penghasilan)} onChange={(e) => setPenghasilan(num(e.target.value))} className="rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cicilan-lain">Cicilan lain per bulan</Label>
              <Input id="cicilan-lain" inputMode="numeric" value={fmt(cicilanLain)} onChange={(e) => setCicilanLain(num(e.target.value))} placeholder="0" className="rounded-xl" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="modal">Capital — tabungan / modal sendiri</Label>
            <Input id="modal" inputMode="numeric" value={fmt(modal)} onChange={(e) => setModal(num(e.target.value))} placeholder="0" className="rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label>Collateral — agunan (BPKB/sertifikat)</Label>
            <Choice value={agunan} onChange={setAgunan} options={[["ada", "Ada agunan"], ["tidak", "Tanpa agunan"]]} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lama">Condition — lama bekerja / usaha berjalan (tahun)</Label>
            <Input id="lama" type="number" min={0} max={50} value={lama} onChange={(e) => setLama(Math.max(0, Number(e.target.value) || 0))} className="rounded-xl" />
          </div>
        </div>
        <Button type="submit" size="lg" className="mt-7 w-full"><Sparkles /> Analisis Kelayakan</Button>
      </form>

      <div className={cn("rounded-3xl p-7 transition-all duration-500", hasil ? "bg-hero text-midnight-foreground shadow-lift" : "border border-dashed border-border bg-card")}>
        {!hasil ? (
          <div className="py-10 text-center">
            <Gauge className="mx-auto size-10 text-muted-foreground" />
            <p className="mt-4 font-semibold text-foreground">Hasil analisis muncul di sini</p>
            <p className="mt-1 text-sm text-muted-foreground">Isi formulir lalu tekan Analisis Kelayakan.</p>
          </div>
        ) : (
          <div className="animate-fade-up">
            <p className="text-sm font-semibold text-midnight-muted">Skor 5C</p>
            <p className="mt-1 text-5xl font-extrabold">{skor}<span className="text-2xl text-midnight-muted">/5</span></p>
            <p className={cn("mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold", layak ? "bg-gold text-gold-foreground" : "bg-midnight-foreground/10")}>
              {layak ? <BadgeCheck className="size-4" /> : <CircleAlert className="size-4" />}
              {layak ? "Layak diajukan" : skor >= 3 ? "Perlu perbaikan" : "Belum memenuhi syarat"}
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {LIMA_C.map((c) => {
                const ok = cek[c.key];
                const note =
                  c.key === "capacity" ? `DSR ${Number.isFinite(dsr) ? Math.round(dsr * 100) : "–"}% (maks 35%)`
                  : c.key === "capital" ? `Minimal 10% pinjaman: ${formatRupiah(simulasi.pokok * 0.1)}`
                  : c.key === "collateral" ? (perluAgunan ? "Wajib agunan untuk plafon ini" : "Tidak wajib agunan")
                  : c.key === "condition" ? "Minimal 1 tahun" : "Tanpa tunggakan";
                return (
                  <li key={c.key} className="flex items-start gap-3 rounded-2xl bg-midnight-foreground/5 p-3">
                    {ok ? <BadgeCheck className="mt-0.5 size-5 shrink-0 text-gold" /> : <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" />}
                    <span><span className="font-semibold">{c.title}</span><span className="block text-xs text-midnight-muted">{note}</span></span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-xs text-midnight-muted">Hasil ini simulasi edukatif, bukan keputusan kredit resmi Bank Aster.</p>
          </div>
        )}
      </div>
    </div>
  );
}
