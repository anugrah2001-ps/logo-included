import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Briefcase, Check, Clock, ExternalLink, Percent, Store, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HeroBackdrop } from "@/components/site/HeroBackdrop";
import { PageHero, SectionHeading } from "@/components/site/Section";
import { Reveal } from "@/components/site/Reveal";
import { Rate, SpecTable } from "@/components/produk/SpecTable";
import { SimulasiKredit, type Simulasi } from "@/components/kredit/SimulasiKredit";
import { Analisis5C, LIMA_C } from "@/components/kredit/Analisis5C";
import { KREDIT, hitungCicilan } from "@/lib/kredit";
import { formatRupiah } from "@/lib/simpanan";

const GFORM_KREDIT_URL = "https://forms.gle/rSFwMFxNjy6CfeSx5";

export const Route = createFileRoute("/kredit")({
  head: () => ({
    meta: [
      { title: "Produk Kredit — Bank Aster" },
      { name: "description", content: "KTA Digital dan Kredit Modal Kerja UMKM Bank Aster, lengkap dengan simulasi cicilan dan analisis kredit 5C." },
      { property: "og:title", content: "Produk Kredit — Bank Aster" },
      { property: "og:description", content: "Hitung cicilan KTA dan modal kerja UMKM, lalu cek kelayakan dengan analisis 5C digital." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Kredit,
});

const PRODUK = [
  {
    icon: Wallet,
    eyebrow: "Kredit Konsumtif",
    title: "KTA Digital Aster",
    desc: "Pinjaman tanpa agunan untuk pendidikan, renovasi, atau kebutuhan mendesak. Pengajuan 100% online, pencairan ke rekening Aster Saver.",
    rows: [
      ["Limit Pinjaman", `${formatRupiah(KREDIT.kta.min)} – ${formatRupiah(KREDIT.kta.max)}`],
      ["Tenor", "12, 24, 36, 48, 60 bulan"],
      ["Suku Bunga", <Rate key="r">9,9% p.a. flat</Rate>],
      ["Agunan", "Tanpa agunan"],
      ["Syarat", "WNI 21–55 tahun, e-KTP, NPWP, slip gaji/rekening koran 3 bulan, penghasilan min. Rp 5 juta/bln"],
    ] as [string, React.ReactNode][],
    perks: ["Keputusan awal dalam 1×24 jam", "Pelunasan dipercepat tanpa penalti", "Cicilan tetap setiap bulan"],
  },
  {
    icon: Store,
    eyebrow: "Kredit Produktif",
    title: "Kredit Modal Kerja UMKM",
    desc: "Pembiayaan modal kerja untuk stok barang, bahan baku, dan operasional usaha, dengan skema cicilan yang mengikuti arus kas bisnis.",
    rows: [
      ["Plafon", `${formatRupiah(KREDIT.umkm.min)} – ${formatRupiah(KREDIT.umkm.max)}`],
      ["Tenor", "12 – 60 bulan"],
      ["Suku Bunga", <Rate key="r">8,5% p.a. efektif</Rate>],
      ["Skema Cicilan", "Anuitas bulanan; opsi grace period pokok 3 bulan"],
      ["Agunan", "Wajib untuk plafon di atas Rp 100 juta"],
      ["Syarat", "Usaha berjalan min. 1 tahun, NIB, NPWP, laporan keuangan/mutasi 6 bulan"],
    ] as [string, React.ReactNode][],
    perks: ["Terhubung dengan Aster Giro Bisnis", "Pendampingan literasi keuangan UMKM", "Top-up plafon setelah 6 bulan lancar"],
  },
];

function Kredit() {
  const [sim, setSim] = useState<Simulasi>({ jenis: "kta", pokok: 50_000_000, tenor: 24, bulanan: hitungCicilan("kta", 50_000_000, 24).bulanan });

  return (
    <>
      <PageHero
        eyebrow="Tahap 2 · Produk Kredit"
        title="Pembiayaan yang terukur untuk pribadi & usaha"
        desc="KTA Digital dan Kredit Modal Kerja UMKM dengan bunga transparan, simulasi cicilan instan, dan analisis kredit 5C yang sepenuhnya digital."
        chips={[
          { icon: Percent, label: "Bunga mulai", value: "8,5% p.a." },
          { icon: Clock, label: "Tenor", value: "hingga 60 bln" },
          { icon: Briefcase, label: "Plafon UMKM", value: "Rp 2 M" },
        ]}
      />

      <section className="container-aster space-y-12 py-16 sm:space-y-16 sm:py-24">
        {PRODUK.map((p, i) => (
          <div key={p.title} className="grid items-start gap-6 sm:gap-8 lg:grid-cols-2">
            <Reveal className={i % 2 ? "lg:order-2" : ""}>
              <div className="card-lift h-full rounded-3xl bg-hero p-6 text-midnight-foreground sm:p-8">
                <p.icon className="size-9 text-gold" />
                <Badge variant="gold" className="mt-5">{p.eyebrow}</Badge>
                <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">{p.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-midnight-muted sm:text-base">{p.desc}</p>
                <ul className="mt-6 space-y-2.5">
                  {p.perks.map((k) => (
                    <li key={k} className="flex items-center gap-2.5 text-sm">
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-gold/20 text-gold"><Check className="size-3" /></span>
                      {k}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <SpecTable title={`Spesifikasi ${p.title}`} rows={p.rows} />
            </Reveal>
          </div>
        ))}
      </section>

      <section className="bg-card py-16 sm:py-24">
        <div className="container-aster">
          <SectionHeading eyebrow="Simulasi Cicilan" title="Hitung cicilanmu dalam hitungan detik" desc="Pilih jenis kredit, atur nominal dan tenor. Hasil simulasi otomatis dipakai di analisis 5C di bawah." />
          <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1.2fr_1fr]">
            <SimulasiKredit onChange={setSim} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {LIMA_C.map((c, i) => (
                <Reveal key={c.key} delay={i * 80}>
                  <div className="card-lift flex gap-4 rounded-2xl border border-border bg-background p-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-soft text-primary"><c.icon className="size-5" /></span>
                    <span>
                      <span className="block font-bold text-foreground">{c.title}</span>
                      <span className="block text-sm text-muted-foreground">{c.desc}</span>
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-aster py-16 sm:py-24">
        <SectionHeading eyebrow="Analisis Kredit 5C Digital" title="Cek kelayakan sebelum mengajukan" desc="Jawab beberapa pertanyaan berdasarkan prinsip 5C. Sistem menilai tiap aspek secara instan." />
        <div className="mt-12"><Analisis5C simulasi={sim} /></div>
      </section>

      {/* CTA Penutup: Langsung Ajukan Kredit via Google Form */}
      <section className="container-aster pb-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-hero px-5 py-12 text-center sm:px-8 sm:py-14 md:px-16">
            <HeroBackdrop stars={false} />
            <div className="relative">
              <h2 className="text-2xl font-extrabold text-midnight-foreground sm:text-3xl md:text-4xl">
                Siap mengajukan <span className="text-shimmer-gold">{sim.jenis === "umkm" ? "Kredit UMKM?" : "KTA Digital?"}</span>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm text-midnight-muted sm:text-base">
                Lanjutkan pengajuan pinjamanmu secara online melalui formulir resmi Bank Aster, atau buka rekening pencairan terlebih dahulu jika belum memiliki rekening.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
                <Button asChild size="lg" variant="gold" className="group w-full sm:w-auto">
                  <a href={GFORM_KREDIT_URL} target="_blank" rel="noopener noreferrer">
                    Ajukan {sim.jenis === "umkm" ? "Kredit UMKM" : "KTA Digital"}
                    <ExternalLink />
                  </a>
                </Button>
                <Button asChild size="lg" variant="outline" className="w-full border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white sm:w-auto">
                  <Link to="/produk" search={{ tab: sim.jenis === "umkm" ? "giro" : "tabungan" }}>
                    {sim.jenis === "umkm" ? "Buka Aster Giro Bisnis" : "Buka Rekening Aster Saver"}
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}