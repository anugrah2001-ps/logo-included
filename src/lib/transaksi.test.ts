import { describe, expect, it } from "vitest";
import { prosesTransaksi, sesiAwal, transferTerpakai } from "./transaksi";

const waktu = "2026-12-03T01:12:00.000Z";
const transfer = {
  jenis: "transfer" as const,
  nominal: 1_000_000,
  metode: "aster" as const,
  bank: "Bank Aster",
  rekening: "8890112099",
  penerima: "Bima",
};

describe("Transaksi simulasi Bank Aster", () => {
  it("memulai rekening 8890112050 dengan saldo Rp 10.000.000", () => {
    const hasil = prosesTransaksi(
      sesiAwal(),
      { jenis: "setor", nominal: 1_000_000, catatan: "Teller" },
      waktu,
      "AST-1",
    );
    expect(hasil.saldo).toBe(11_000_000);
    expect(hasil.bukti?.tujuan).toBe("8890112050");
    expect(hasil.bukti?.arah).toBe("Kredit");
    expect(hasil.bukti?.biaya).toBe(0);
  });
  it("tarik tunai mengurangi saldo tanpa biaya", () => {
    const hasil = prosesTransaksi(
      sesiAwal(),
      { jenis: "tarik", nominal: 500_000, catatan: "" },
      waktu,
      "AST-2",
    );
    expect(hasil.saldo).toBe(9_500_000);
    expect(hasil.bukti?.arah).toBe("Debit");
    expect(hasil.bukti?.biaya).toBe(0);
  });
  it.each([
    ["aster", 0, 9_000_000],
    ["bifast", 2_500, 8_997_500],
    ["online", 6_500, 8_993_500],
  ] as const)("transfer %s mengenakan biaya Rp %i", (metode, biaya, saldo) => {
    const hasil = prosesTransaksi(
      sesiAwal(),
      { ...transfer, metode, bank: "Bank Mandiri" },
      waktu,
      `AST-${metode}`,
    );
    expect(hasil.bukti?.biaya).toBe(biaya);
    expect(hasil.bukti?.total).toBe(1_000_000 + biaya);
    expect(hasil.saldo).toBe(saldo);
  });
  it.each(["pln", "pulsa", "pdam", "ewallet"] as const)(
    "layanan %s mengenakan admin Rp 1.500",
    (layanan) => {
      const hasil = prosesTransaksi(
        sesiAwal(),
        { jenis: "tagihan", nominal: 100_000, layanan, pelanggan: "081234567890" },
        waktu,
        "AST-B",
      );
      expect(hasil.bukti?.biaya).toBe(1_500);
      expect(hasil.saldo).toBe(9_898_500);
    },
  );
  it("menolak debit yang saldo nominalnya cukup tetapi biayanya tidak", () => {
    const hasil = prosesTransaksi(
      sesiAwal(),
      { ...transfer, nominal: 10_000_000, metode: "bifast" },
      waktu,
      "AST-C",
    );
    expect(hasil.error).toContain("Saldo tidak cukup");
    expect(hasil.saldo).toBe(10_000_000);
    expect(hasil.riwayat).toHaveLength(0);
  });
  it("membatasi gabungan transfer harian Rp 100.000.000 tanpa menghitung biaya", () => {
    const awal = { ...sesiAwal(), saldo: 200_000_000 };
    const pertama = prosesTransaksi(awal, { ...transfer, nominal: 60_000_000 }, waktu, "AST-D");
    const kedua = prosesTransaksi(
      pertama,
      { ...transfer, nominal: 40_000_000, metode: "online" },
      waktu,
      "AST-E",
    );
    expect(kedua.error).toBe("");
    expect(transferTerpakai(kedua.riwayat, waktu)).toBe(100_000_000);
    const ditolak = prosesTransaksi(kedua, { ...transfer, nominal: 1 }, waktu, "AST-F");
    expect(ditolak.error).toContain("limit transfer harian");
    expect(ditolak.saldo).toBe(kedua.saldo);
    expect(ditolak.riwayat).toHaveLength(2);
  });
  it("mengembalikan limit saat berganti tanggal WIB", () => {
    const sesi = prosesTransaksi(
      { ...sesiAwal(), saldo: 200_000_000 },
      { ...transfer, nominal: 100_000_000 },
      "2026-12-03T16:59:00Z",
      "AST-G",
    );
    expect(transferTerpakai(sesi.riwayat, "2026-12-03T17:00:00Z")).toBe(0);
    expect(prosesTransaksi(sesi, transfer, "2026-12-03T17:00:00Z", "AST-H").error).toBe("");
  });
  it.each([0, -1, 0.5, NaN, Infinity])("menolak nominal tidak valid %s tanpa mutasi", (nominal) => {
    const hasil = prosesTransaksi(
      sesiAwal(),
      { jenis: "setor", nominal, catatan: "" },
      waktu,
      "AST-I",
    );
    expect(hasil.error).not.toBe("");
    expect(hasil.saldo).toBe(10_000_000);
    expect(hasil.riwayat).toHaveLength(0);
  });
  it("menolak rekening sendiri dan isian tujuan kosong", () => {
    expect(
      prosesTransaksi(sesiAwal(), { ...transfer, rekening: "8890112050" }, waktu, "AST-J").error,
    ).toContain("rekening pengirim");
    expect(
      prosesTransaksi(sesiAwal(), { ...transfer, penerima: " " }, waktu, "AST-K").error,
    ).toContain("nama penerima");
    expect(
      prosesTransaksi(sesiAwal(), { ...transfer, metode: "bifast", bank: " " }, waktu, "AST-L")
        .error,
    ).toContain("bank tujuan");
    expect(
      prosesTransaksi(sesiAwal(), { ...transfer, rekening: "abc" }, waktu, "AST-M").error,
    ).toContain("6–30 digit");
  });
  it("riwayat menyimpan referensi, waktu, saldo dan urutan transaksi", () => {
    const pertama = prosesTransaksi(sesiAwal(), transfer, waktu, "AST-N");
    const kedua = prosesTransaksi(
      pertama,
      { jenis: "setor", nominal: 200_000, catatan: "Setoran teller" },
      waktu,
      "AST-O",
    );
    expect(kedua.riwayat.map((r) => r.referensi)).toEqual(["AST-O", "AST-N"]);
    expect(kedua.bukti).toMatchObject({
      waktu,
      saldo: 9_200_000,
      total: 200_000,
      catatan: "Setoran teller",
    });
    expect(pertama.riwayat).toHaveLength(1);
  });
});
