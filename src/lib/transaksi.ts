export const REKENING_SIMULASI = {
  nama: "Nadia Putri",
  nomor: "8890112050",
  saldoAwal: 10_000_000,
  limitTransferHarian: 100_000_000,
} as const;

export const TRANSFER = [
  { id: "aster", label: "Sesama Bank Aster", biaya: 0 },
  { id: "bifast", label: "Antarbank BI-FAST", biaya: 2_500 },
  { id: "online", label: "Transfer Online", biaya: 6_500 },
] as const;
export const TAGIHAN = [
  { id: "pln", label: "Token / Tagihan Listrik PLN" },
  { id: "pulsa", label: "Pulsa & Paket Data" },
  { id: "pdam", label: "PDAM" },
  { id: "ewallet", label: "Top Up E-Wallet" },
] as const;
export const ADMIN_TAGIHAN = 1_500;
export type TransferId = (typeof TRANSFER)[number]["id"];
export type TagihanId = (typeof TAGIHAN)[number]["id"];
export type TransaksiInput =
  | { jenis: "setor" | "tarik"; nominal: number; catatan: string }
  | {
      jenis: "transfer";
      nominal: number;
      metode: TransferId;
      bank: string;
      rekening: string;
      penerima: string;
    }
  | { jenis: "tagihan"; nominal: number; layanan: TagihanId; pelanggan: string };

export interface BuktiTransaksi {
  referensi: string;
  waktu: string;
  tanggal: string;
  jenis: TransaksiInput["jenis"];
  layanan: string;
  tujuan: string;
  catatan: string;
  nominal: number;
  biaya: number;
  total: number;
  arah: "Debit" | "Kredit";
  saldo: number;
}
export interface SesiTransaksi {
  saldo: number;
  riwayat: BuktiTransaksi[];
  bukti: BuktiTransaksi | null;
  error: string;
}
export function sesiAwal(): SesiTransaksi {
  return { saldo: REKENING_SIMULASI.saldoAwal, riwayat: [], bukti: null, error: "" };
}
export function tanggalJakarta(waktu: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(waktu));
}
export function transferTerpakai(riwayat: BuktiTransaksi[], waktu: string): number {
  const tanggal = tanggalJakarta(waktu);
  return riwayat
    .filter((r) => r.jenis === "transfer" && r.tanggal === tanggal)
    .reduce((total, r) => total + r.nominal, 0);
}
export function biayaTransaksi(input: TransaksiInput): number {
  if (input.jenis === "transfer") return TRANSFER.find((t) => t.id === input.metode)?.biaya ?? 0;
  return input.jenis === "tagihan" ? ADMIN_TAGIHAN : 0;
}
export function prosesTransaksi(
  sesi: SesiTransaksi,
  input: TransaksiInput,
  waktu: string,
  referensi: string,
): SesiTransaksi {
  const gagal = (error: string): SesiTransaksi => ({ ...sesi, bukti: null, error });
  if (!Number.isSafeInteger(input.nominal) || input.nominal <= 0)
    return gagal("Masukkan nominal Rupiah bulat lebih dari Rp 0.");
  let layanan = input.jenis === "setor" ? "Setor Tunai" : "Tarik Tunai";
  let tujuan = REKENING_SIMULASI.nomor as string;
  let catatan = "";
  if (input.jenis === "transfer") {
    const metode = TRANSFER.find((t) => t.id === input.metode);
    if (!metode) return gagal("Pilih metode transfer yang valid.");
    if (!/^\d{6,30}$/.test(input.rekening))
      return gagal("Nomor rekening tujuan harus berisi 6–30 digit.");
    if (input.rekening === REKENING_SIMULASI.nomor && input.metode === "aster")
      return gagal("Rekening tujuan tidak boleh sama dengan rekening pengirim.");
    if (!input.penerima.trim()) return gagal("Isi nama penerima.");
    if (input.metode !== "aster" && !input.bank.trim()) return gagal("Isi bank tujuan.");
    if (
      transferTerpakai(sesi.riwayat, waktu) + input.nominal >
      REKENING_SIMULASI.limitTransferHarian
    )
      return gagal("Nominal melebihi sisa limit transfer harian Rp 100.000.000.");
    layanan = metode.label;
    tujuan = `${input.penerima.trim()} · ${input.metode === "aster" ? "Bank Aster" : input.bank.trim()} · ${input.rekening}`;
  } else if (input.jenis === "tagihan") {
    const tagihan = TAGIHAN.find((t) => t.id === input.layanan);
    if (!tagihan) return gagal("Pilih layanan yang valid.");
    if (!/^\d{6,30}$/.test(input.pelanggan))
      return gagal("Nomor pelanggan / HP harus berisi 6–30 digit.");
    layanan = tagihan.label;
    tujuan = input.pelanggan;
  } else {
    catatan = input.catatan.trim();
  }
  const biaya = biayaTransaksi(input);
  const total = input.nominal + biaya;
  if (!Number.isSafeInteger(total)) return gagal("Nominal terlalu besar.");
  const kredit = input.jenis === "setor";
  if (!kredit && total > sesi.saldo)
    return gagal("Saldo tidak cukup untuk nominal transaksi dan biaya admin.");
  const saldo = sesi.saldo + (kredit ? total : -total);
  if (!Number.isSafeInteger(saldo)) return gagal("Saldo melampaui batas simulasi.");
  const bukti: BuktiTransaksi = {
    referensi,
    waktu,
    tanggal: tanggalJakarta(waktu),
    jenis: input.jenis,
    layanan,
    tujuan,
    catatan,
    nominal: input.nominal,
    biaya,
    total,
    arah: kredit ? "Kredit" : "Debit",
    saldo,
  };
  return { saldo, riwayat: [bukti, ...sesi.riwayat], bukti, error: "" };
}
