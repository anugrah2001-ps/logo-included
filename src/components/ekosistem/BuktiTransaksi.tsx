import { Check, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatRupiah } from "@/lib/simpanan";
import { REKENING_SIMULASI, type BuktiTransaksi as Bukti } from "@/lib/transaksi";
import asterLogo from "@/assets/aster-logo.png";

export function formatWaktu(waktu: string): string {
  return (
    new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(new Date(waktu)) + " WIB"
  );
}

export function BuktiTransaksi({ bukti, onClose }: { bukti: Bukti | null; onClose: () => void }) {
  return (
    <Dialog
      open={bukti !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg p-6 sm:max-w-lg">
        <DialogHeader>
          <div className="mb-4 flex items-center gap-3">
            <img src={asterLogo} alt="Bank Aster" className="size-10 object-contain" />
            <div className="text-left">
              <p className="font-bold text-foreground">Bank Aster</p>
              <p className="text-xs text-muted-foreground">Tumbuh Cerdas, Terarah Pasti</p>
            </div>
          </div>
          <DialogTitle>Bukti Transaksi Bank Aster</DialogTitle>
          <DialogDescription>
            Resi simulasi · Bukan bukti transaksi keuangan nyata.
          </DialogDescription>
        </DialogHeader>
        {bukti && (
          <>
            <div className="flex items-center gap-3 border-y border-border py-4 text-success">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-success-soft">
                <Check className="size-5" />
              </span>
              <div>
                <p className="font-bold">Transaksi berhasil</p>
                <p className="text-sm text-muted-foreground">{bukti.layanan}</p>
              </div>
            </div>
            <dl className="space-y-3 text-sm">
              {[
                ["Nomor referensi", bukti.referensi],
                ["Tanggal & waktu", formatWaktu(bukti.waktu)],
                ["Nasabah", REKENING_SIMULASI.nama],
                ["Rekening sumber", REKENING_SIMULASI.nomor],
                [
                  bukti.jenis === "transfer"
                    ? "Penerima"
                    : bukti.jenis === "tagihan"
                      ? "Nomor pelanggan / HP"
                      : "Rekening tujuan",
                  bukti.tujuan,
                ],
                ...(bukti.catatan ? [["Catatan teller", bukti.catatan]] : []),
                ["Nominal transaksi", formatRupiah(bukti.nominal)],
                ["Biaya admin", formatRupiah(bukti.biaya)],
              ].map(([label, value]) => (
                <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-4">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="break-words text-right font-medium text-foreground">{value}</dd>
                </div>
              ))}
              <div className="flex flex-wrap justify-between gap-2 border-t border-dashed border-border pt-4">
                <dt className="font-semibold">Total {bukti.arah.toLowerCase()}</dt>
                <dd className="text-lg font-bold text-primary">{formatRupiah(bukti.total)}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted-foreground">Saldo setelah transaksi</dt>
                <dd className="font-bold text-foreground">{formatRupiah(bukti.saldo)}</dd>
              </div>
            </dl>
            <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0" />
              Dokumen latihan pelayanan Teller & Digital Banking Officer.
            </p>
            <Button className="w-full" onClick={onClose}>
              Selesai
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
