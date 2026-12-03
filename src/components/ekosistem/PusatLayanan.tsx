import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  CreditCard,
  Eye,
  History,
  ReceiptText,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatRupiah } from "@/lib/simpanan";
import {
  ADMIN_TAGIHAN,
  REKENING_SIMULASI,
  TAGIHAN,
  TRANSFER,
  prosesTransaksi,
  sesiAwal,
  transferTerpakai,
  type TagihanId,
  type TransferId,
  type TransaksiInput,
} from "@/lib/transaksi";
import { cn } from "@/lib/utils";
import { BuktiTransaksi, formatWaktu } from "./BuktiTransaksi";

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
function Nominal({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field id={id} label="Nominal transaksi">
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
          Rp
        </span>
        <Input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          required
          value={value ? Number(value).toLocaleString("id-ID") : ""}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 15))}
          className="h-12 pl-12 text-lg font-semibold tabular-nums"
        />
      </div>
    </Field>
  );
}
function Ringkasan({
  nominal,
  biaya,
  kredit,
}: {
  nominal: number;
  biaya: number;
  kredit: boolean;
}) {
  return (
    <dl className="mt-6 space-y-3 border-t border-border pt-4 text-sm">
      <div className="flex justify-between gap-4">
        <dt className="text-muted-foreground">Biaya admin</dt>
        <dd className="font-medium">{formatRupiah(biaya)}</dd>
      </div>
      <div className="flex flex-wrap justify-between gap-2">
        <dt className="font-semibold">Total {kredit ? "kredit" : "debit"}</dt>
        <dd className="text-xl font-bold text-primary">{formatRupiah(nominal + biaya)}</dd>
      </div>
    </dl>
  );
}

export function PusatLayanan() {
  const [sesi, setSesi] = useState(sesiAwal);
  const [tab, setTab] = useState("teller");
  const [tunai, setTunai] = useState<"setor" | "tarik">("setor");
  const [nominalTunai, setNominalTunai] = useState("");
  const [catatan, setCatatan] = useState("");
  const [metode, setMetode] = useState<TransferId>("aster");
  const [bank, setBank] = useState("");
  const [rekening, setRekening] = useState("");
  const [penerima, setPenerima] = useState("");
  const [nominalTransfer, setNominalTransfer] = useState("");
  const [layanan, setLayanan] = useState<TagihanId>("pln");
  const [pelanggan, setPelanggan] = useState("");
  const [nominalTagihan, setNominalTagihan] = useState("");
  const [sekarang, setSekarang] = useState<string | null>(null);
  useEffect(() => {
    setSekarang(new Date().toISOString());
    const timer = window.setInterval(() => setSekarang(new Date().toISOString()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const terpakai = sekarang ? transferTerpakai(sesi.riwayat, sekarang) : 0;
  const biayaTransfer = TRANSFER.find((t) => t.id === metode)?.biaya ?? 0;
  function submit(event: FormEvent, input: TransaksiInput) {
    event.preventDefault();
    const waktu = new Date().toISOString();
    const referensi = `AST-${waktu.slice(0, 10).replaceAll("-", "")}-${crypto.randomUUID().toUpperCase()}`;
    setSekarang(waktu);
    setSesi((prev) => prosesTransaksi(prev, input, waktu, referensi));
  }
  function changeTab(value: string) {
    setTab(value);
    setSesi((prev) => ({ ...prev, error: "" }));
  }
  const submitButton = (
    <Button
      type="submit"
      size="lg"
      className="mt-6 w-full sm:w-auto"
      disabled={sesi.bukti !== null}
    >
      Proses Transaksi <ArrowRight className="size-4" />
    </Button>
  );

  return (
    <>
      <section className="container-aster py-12 md:py-16" aria-label="Pusat layanan simulasi">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">Rekening & transaksi</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Simulasi akademik · Tidak memindahkan uang nyata · Data sesi dihapus saat meninggalkan
              atau memuat ulang halaman.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
            <ShieldCheck className="size-4" />
            Mode role play
          </span>
        </div>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.65fr)]">
          <aside className="min-w-0">
            <div className="rounded-lg bg-midnight p-6 text-midnight-foreground shadow-soft md:p-8">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-midnight-muted">
                  Aster Saver · Rekening simulasi
                </span>
                <Wallet className="size-5 shrink-0 text-gold" />
              </div>
              <p className="mt-8 text-sm text-midnight-muted">Saldo tersedia</p>
              <p
                className="mt-2 break-words text-3xl font-extrabold tabular-nums"
                aria-live="polite"
                data-testid="saldo-simulasi"
              >
                {formatRupiah(sesi.saldo)}
              </p>
              <p className="mt-2 text-xs text-midnight-muted">
                Saldo awal {formatRupiah(REKENING_SIMULASI.saldoAwal)}
              </p>
              <dl className="mt-8 space-y-4 border-t border-midnight-foreground/15 pt-6 text-sm">
                <div>
                  <dt className="text-midnight-muted">Nama nasabah</dt>
                  <dd className="mt-1 font-semibold">{REKENING_SIMULASI.nama}</dd>
                </div>
                <div>
                  <dt className="text-midnight-muted">Nomor rekening</dt>
                  <dd className="mt-1 font-semibold tabular-nums">{REKENING_SIMULASI.nomor}</dd>
                </div>
              </dl>
            </div>
            <div className="mt-6 border-b border-border pb-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" />
                <h3 className="text-sm font-bold">Limit transfer harian</h3>
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums">
                {formatRupiah(REKENING_SIMULASI.limitTransferHarian)}
              </p>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-muted-foreground">Terpakai hari ini</dt>
                  <dd>{formatRupiah(terpakai)}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-muted-foreground">Sisa limit</dt>
                  <dd className="font-semibold text-primary">
                    {formatRupiah(REKENING_SIMULASI.limitTransferHarian - terpakai)}
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                Gabungan seluruh metode transfer, tidak termasuk biaya. Diperbarui setiap pukul
                00.00 WIB.
              </p>
            </div>
          </aside>
          <div className="min-w-0">
            <Tabs value={tab} onValueChange={changeTab}>
              <TabsList className="grid h-auto w-full grid-cols-3 gap-1 rounded-lg p-1">
                <TabsTrigger
                  value="teller"
                  className="min-h-14 flex-col gap-1 whitespace-normal px-2 py-2 sm:flex-row sm:gap-2"
                >
                  <Banknote className="size-4 shrink-0" />
                  <span>Setor & Tarik Tunai</span>
                </TabsTrigger>
                <TabsTrigger
                  value="transfer"
                  className="min-h-14 flex-col gap-1 whitespace-normal px-2 py-2 sm:flex-row sm:gap-2"
                >
                  <ArrowUpRight className="size-4 shrink-0" />
                  <span>Transfer Dana</span>
                </TabsTrigger>
                <TabsTrigger
                  value="tagihan"
                  className="min-h-14 flex-col gap-1 whitespace-normal px-2 py-2 sm:flex-row sm:gap-2"
                >
                  <CreditCard className="size-4 shrink-0" />
                  <span>Tagihan & Top Up</span>
                </TabsTrigger>
              </TabsList>
              <TabsContent value="teller" className="mt-6">
                <h3 className="text-xl font-bold">Setor & Tarik Tunai</h3>
                <p className="mt-2 text-sm text-muted-foreground">Pelayanan Teller</p>
                <form
                  className="mt-6"
                  onSubmit={(e) =>
                    submit(e, { jenis: tunai, nominal: Number(nominalTunai), catatan })
                  }
                >
                  <div className="grid gap-6 sm:grid-cols-2">
                    <Field id="jenis-tunai" label="Jenis transaksi">
                      <Select
                        value={tunai}
                        onValueChange={(v) => {
                          if (v === "setor" || v === "tarik") setTunai(v);
                        }}
                      >
                        <SelectTrigger id="jenis-tunai" className="h-12">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="setor">Setor Tunai</SelectItem>
                          <SelectItem value="tarik">Tarik Tunai</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Nominal id="nominal-tunai" value={nominalTunai} onChange={setNominalTunai} />
                  </div>
                  <div className="mt-6">
                    <Field id="catatan-teller" label="Catatan teller (opsional)">
                      <Textarea
                        id="catatan-teller"
                        placeholder="Catatan pelayanan"
                        value={catatan}
                        onChange={(e) => setCatatan(e.target.value)}
                        maxLength={300}
                        className="min-h-24"
                      />
                    </Field>
                  </div>
                  <Ringkasan nominal={Number(nominalTunai)} biaya={0} kredit={tunai === "setor"} />
                  {sesi.error && (
                    <p role="alert" className="mt-4 text-sm text-destructive">
                      {sesi.error}
                    </p>
                  )}
                  {submitButton}
                </form>
              </TabsContent>
              <TabsContent value="transfer" className="mt-6">
                <h3 className="text-xl font-bold">Transfer Dana</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Pelayanan Digital Banking Officer
                </p>
                <form
                  className="mt-6"
                  onSubmit={(e) =>
                    submit(e, {
                      jenis: "transfer",
                      nominal: Number(nominalTransfer),
                      metode,
                      bank,
                      rekening,
                      penerima,
                    })
                  }
                >
                  <Field id="metode-transfer" label="Tujuan transfer">
                    <Select
                      value={metode}
                      onValueChange={(v) => {
                        const item = TRANSFER.find((t) => t.id === v);
                        if (item) setMetode(item.id);
                      }}
                    >
                      <SelectTrigger id="metode-transfer" className="h-12">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TRANSFER.map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.label} · {formatRupiah(t.biaya)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <div className="mt-6 grid gap-6 sm:grid-cols-2">
                    <Field id="bank-tujuan" label="Bank tujuan">
                      <Input
                        id="bank-tujuan"
                        value={metode === "aster" ? "Bank Aster" : bank}
                        readOnly={metode === "aster"}
                        required
                        maxLength={80}
                        onChange={(e) => setBank(e.target.value)}
                        placeholder="Nama bank"
                        className="h-12"
                      />
                    </Field>
                    <Field id="rekening-tujuan" label="Nomor rekening tujuan">
                      <Input
                        id="rekening-tujuan"
                        inputMode="numeric"
                        value={rekening}
                        onChange={(e) =>
                          setRekening(e.target.value.replace(/\D/g, "").slice(0, 30))
                        }
                        placeholder="Nomor rekening"
                        required
                        className="h-12"
                      />
                    </Field>
                    <Field id="nama-penerima" label="Nama penerima">
                      <Input
                        id="nama-penerima"
                        value={penerima}
                        onChange={(e) => setPenerima(e.target.value)}
                        placeholder="Nama lengkap penerima"
                        maxLength={100}
                        required
                        className="h-12"
                      />
                    </Field>
                    <Nominal
                      id="nominal-transfer"
                      value={nominalTransfer}
                      onChange={setNominalTransfer}
                    />
                  </div>
                  <Ringkasan
                    nominal={Number(nominalTransfer)}
                    biaya={biayaTransfer}
                    kredit={false}
                  />
                  {sesi.error && (
                    <p role="alert" className="mt-4 text-sm text-destructive">
                      {sesi.error}
                    </p>
                  )}
                  {submitButton}
                </form>
              </TabsContent>
              <TabsContent value="tagihan" className="mt-6">
                <h3 className="text-xl font-bold">Bayar Tagihan & Top Up</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Pelayanan Digital Banking Officer
                </p>
                <form
                  className="mt-6"
                  onSubmit={(e) =>
                    submit(e, {
                      jenis: "tagihan",
                      nominal: Number(nominalTagihan),
                      layanan,
                      pelanggan,
                    })
                  }
                >
                  <Field id="layanan-tagihan" label="Pilihan layanan">
                    <Select
                      value={layanan}
                      onValueChange={(v) => {
                        const item = TAGIHAN.find((t) => t.id === v);
                        if (item) setLayanan(item.id);
                      }}
                    >
                      <SelectTrigger id="layanan-tagihan" className="h-12">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TAGIHAN.map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <div className="mt-6 grid gap-6 sm:grid-cols-2">
                    <Field id="nomor-pelanggan" label="Nomor pelanggan / HP">
                      <Input
                        id="nomor-pelanggan"
                        inputMode="numeric"
                        value={pelanggan}
                        onChange={(e) =>
                          setPelanggan(e.target.value.replace(/\D/g, "").slice(0, 30))
                        }
                        placeholder="Nomor pelanggan atau HP"
                        required
                        className="h-12"
                      />
                    </Field>
                    <Nominal
                      id="nominal-tagihan"
                      value={nominalTagihan}
                      onChange={setNominalTagihan}
                    />
                  </div>
                  <Ringkasan
                    nominal={Number(nominalTagihan)}
                    biaya={ADMIN_TAGIHAN}
                    kredit={false}
                  />
                  {sesi.error && (
                    <p role="alert" className="mt-4 text-sm text-destructive">
                      {sesi.error}
                    </p>
                  )}
                  {submitButton}
                </form>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>
      <section className="border-y border-border bg-card py-12 md:py-16">
        <div className="container-aster">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <History className="size-5 text-primary" />
              <h2 className="text-2xl font-bold">Riwayat Mutasi Transaksi</h2>
            </div>
            <span className="text-sm text-muted-foreground">
              {sesi.riwayat.length} transaksi berhasil
            </span>
          </div>
          <div className="mt-6 overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[800px] text-sm">
              <caption className="sr-only">
                Mutasi rekening simulasi Bank Aster, transaksi terbaru di atas
              </caption>
              <thead className="bg-muted text-left text-muted-foreground">
                <tr>
                  {["Waktu & Referensi", "Layanan", "Debit", "Kredit", "Saldo", "Bukti"].map(
                    (h) => (
                      <th key={h} className="px-4 py-4 font-medium">
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sesi.riwayat.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <ReceiptText className="mx-auto mb-4 size-8 text-muted-foreground" />
                      <p className="font-semibold">Belum ada transaksi</p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Saldo awal {formatRupiah(REKENING_SIMULASI.saldoAwal)}
                      </p>
                    </td>
                  </tr>
                ) : (
                  sesi.riwayat.map((r) => (
                    <tr key={r.referensi} className="transition-colors hover:bg-muted/40">
                      <td className="max-w-64 px-4 py-4">
                        <p className="whitespace-nowrap">{formatWaktu(r.waktu)}</p>
                        <p className="mt-1 break-all text-xs text-muted-foreground">
                          {r.referensi}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="flex items-center gap-2 font-semibold">
                          {r.arah === "Kredit" ? (
                            <ArrowDownLeft className="size-4 shrink-0 text-success" />
                          ) : (
                            <ArrowUpRight className="size-4 shrink-0 text-primary" />
                          )}
                          {r.layanan}
                        </p>
                        <p className="mt-1 max-w-56 break-words text-xs text-muted-foreground">
                          {r.tujuan}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 tabular-nums">
                        {r.arah === "Debit" ? formatRupiah(r.total) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-medium text-success tabular-nums">
                        {r.arah === "Kredit" ? formatRupiah(r.total) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-semibold tabular-nums">
                        {formatRupiah(r.saldo)}
                      </td>
                      <td className="px-4 py-4">
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Lihat bukti transaksi"
                          aria-label={`Lihat bukti ${r.referensi}`}
                          onClick={() => setSesi((prev) => ({ ...prev, bukti: r }))}
                        >
                          <Eye className="size-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Debit mencakup nominal dan biaya admin. Kredit adalah setoran tunai. Waktu transaksi
            menggunakan WIB.
          </p>
        </div>
      </section>
      <section className="container-aster py-12 md:py-16">
        <h2 className="text-2xl font-bold">Biaya & Limit Transaksi Bank Aster</h2>
        <div className="mt-6 overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[600px] text-sm">
            <caption className="sr-only">
              Referensi biaya dan limit untuk simulasi pelayanan Bank Aster
            </caption>
            <thead className="bg-midnight text-left text-midnight-foreground">
              <tr>
                <th className="px-6 py-4 font-medium">Jenis layanan</th>
                <th className="px-6 py-4 font-medium">Biaya / transaksi</th>
                <th className="px-6 py-4 font-medium">Ketentuan limit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-card">
              {[
                ["Setor Tunai", formatRupiah(0), "Tanpa limit harian dalam simulasi"],
                ["Tarik Tunai", formatRupiah(0), "Sesuai saldo tersedia"],
                ...TRANSFER.map((t) => [
                  t.label,
                  formatRupiah(t.biaya),
                  `${formatRupiah(REKENING_SIMULASI.limitTransferHarian)} / hari (gabungan)`,
                ]),
                ...TAGIHAN.map((t) => [
                  t.label,
                  formatRupiah(ADMIN_TAGIHAN),
                  "Sesuai saldo tersedia, termasuk biaya admin",
                ]),
              ].map(([label, biaya, limit], i) => (
                <tr key={label} className={cn(i % 2 === 1 && "bg-muted/30")}>
                  <td className="px-6 py-4 font-medium">{label}</td>
                  <td className="whitespace-nowrap px-6 py-4 tabular-nums">{biaya}</td>
                  <td className="px-6 py-4 text-muted-foreground">{limit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Ketentuan pada halaman ini berlaku untuk latihan simulasi Bank Aster, bukan tarif layanan
          perbankan nyata.
        </p>
      </section>
      <BuktiTransaksi
        bukti={sesi.bukti}
        onClose={() => setSesi((prev) => ({ ...prev, bukti: null }))}
      />
    </>
  );
}
