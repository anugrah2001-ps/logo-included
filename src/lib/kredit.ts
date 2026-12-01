// Aturan produk kredit Bank Aster (Tahap 2).

export const KREDIT = {
  kta: {
    nama: "KTA Digital",
    min: 5_000_000,
    max: 200_000_000,
    tenor: [12, 24, 36, 48, 60],
    bungaPa: 9.9,
    metode: "flat" as const,
  },
  umkm: {
    nama: "Modal Kerja UMKM",
    min: 10_000_000,
    max: 2_000_000_000,
    tenor: [12, 24, 36, 48, 60],
    bungaPa: 8.5,
    metode: "anuitas" as const,
  },
} as const;

export type JenisKredit = keyof typeof KREDIT;
export const DSR_MAKS = 0.35;
export const PROVISI = 0.01;

export function hitungCicilan(jenis: JenisKredit, pokok: number, tenor: number) {
  const k = KREDIT[jenis];
  const r = k.bungaPa / 100 / 12;
  const cicilan =
    k.metode === "flat"
      ? pokok / tenor + pokok * r
      : (pokok * r) / (1 - Math.pow(1 + r, -tenor));
  const bulanan = Math.round(cicilan);
  const totalBayar = bulanan * tenor;
  return { bulanan, totalBayar, totalBunga: totalBayar - pokok, provisi: Math.round(pokok * PROVISI) };
}

export function rasioDsr(cicilanBaru: number, cicilanLain: number, penghasilan: number): number {
  return penghasilan > 0 ? (cicilanBaru + cicilanLain) / penghasilan : Infinity;
}
