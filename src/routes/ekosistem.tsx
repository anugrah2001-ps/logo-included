import { createFileRoute } from "@tanstack/react-router";
import { Check, CreditCard, Landmark, PiggyBank } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { HeroBackdrop } from "@/components/site/HeroBackdrop";
import { PillarCards } from "@/components/site/PillarCards";
import { Reveal } from "@/components/site/Reveal";
import { PageHero, SectionHeading } from "@/components/site/Section";
import { cn } from "@/lib/utils";
import { PusatLayanan } from "@/components/ekosistem/PusatLayanan";

export const Route = createFileRoute("/ekosistem")({
  head: () => ({
    meta: [
      { title: "Pusat Layanan & Simulasi Transaksi Digital — Bank Aster" },
      { name: "description", content: "Tahap 3 Bank Aster: simulasi Teller dan Digital Banking Officer untuk setor tunai, tarik tunai, transfer, tagihan, bukti transaksi, dan mutasi rekening." },
      { property: "og:title", content: "Pusat Layanan & Simulasi Transaksi Digital — Bank Aster" },
      { property: "og:description", content: "Pusat latihan layanan perbankan Bank Aster dengan saldo simulasi, resi digital, dan riwayat transaksi otomatis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Ekosistem,
});

const TAHAP = [
  {
    no: "Tahap 1",
    title: "Identitas Bank & Desain Produk Pendanaan",
    status: "selesai" as const,
    items: ["Identitas & profil bank", "Tabungan Aster Saver", "Aster Giro Bisnis", "Aster Deposito Berjangka"],
  },
  {
    no: "Tahap 2",
    title: "Produk Kredit",
    status: "selesai" as const,
    items: ["Kredit konsumtif (KTA digital)", "Kredit modal kerja UMKM", "Analisis kredit 5C digital"],
  },
  {
    no: "Tahap 3",
    title: "Pusat Layanan & Simulasi Transaksi Digital",
    status: "aktif" as const,
    items: ["Setor & tarik tunai (Teller)", "Transfer dana & BI-FAST", "Tagihan & top up", "Bukti transaksi & mutasi rekening"],
  },
];

function Ekosistem() {
  return (
    <>
      <PageHero
        eyebrow="Tahap 3 · Ekosistem Layanan"
        title="Pusat Layanan & Simulasi Transaksi Digital Bank Aster"
        desc="Pelayanan Teller dan Digital Banking Officer: transaksi tunai, transfer dana, pembayaran tagihan, dan top up dalam satu rekening simulasi."
        chips={[
          { icon: PiggyBank, label: "Simpanan", value: "Selesai" },
          { icon: Landmark, label: "Kredit", value: "Selesai" },
          { icon: CreditCard, label: "Digital", value: "Aktif" },
        ]}
      />
      <PusatLayanan />
      <section className="container-aster py-24">
        <SectionHeading eyebrow="Tiga Pilar" title="Pilar layanan Bank Aster" />
        <PillarCards className="mt-12" />
      </section>
      <section className="bg-card py-24">
        <div className="container-aster">
          <SectionHeading eyebrow="Peta Jalan" title="Dibangun tahap demi tahap" />
          <div className="relative mt-14">
            {/* Progress rail */}
            <Reveal className="absolute left-0 right-0 top-0 hidden lg:block">
              <div className="h-1 rounded-full bg-muted">
                <div className="h-full w-full animate-draw-line rounded-full bg-violet-gradient [animation-delay:200ms]" />
              </div>
            </Reveal>
            <ol className="grid gap-6 lg:grid-cols-3 lg:pt-8">
              {TAHAP.map((t, i) => {
                const active = t.status === "aktif";
                return (
                  <Reveal as="li" key={t.no} delay={i * 150} className="h-full">
                    <div
                      className={cn(
                        "card-lift relative h-full overflow-hidden rounded-3xl border p-7",
                        active ? "border-transparent bg-hero text-midnight-foreground" : "border-border bg-background",
                      )}
                    >
                      {active && <HeroBackdrop stars={false} />}
                      <div className="relative">
                        <div className="flex items-center justify-between">
                          <span className={cn("text-sm font-bold", active ? "text-gold" : "text-primary")}>{t.no}</span>
                          <Badge variant={t.status}>{active ? "Aktif" : "Selesai"}</Badge>
                        </div>
                        <h3 className={cn("mt-4 text-xl font-bold", active ? "text-midnight-foreground" : "text-foreground")}>
                          {t.title}
                        </h3>
                        <ul className="mt-5 space-y-2.5">
                          {t.items.map((item) => (
                            <li
                              key={item}
                              className={cn("flex items-center gap-2.5 text-sm", active ? "text-midnight-muted" : "text-muted-foreground")}
                            >
                              <span
                                className={cn(
                                  "grid size-5 place-items-center rounded-full",
                                  active ? "bg-gold/20 text-gold" : "bg-violet-soft text-primary",
                                )}
                              >
                                <Check className="size-3" />
                              </span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
