"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, QrCode } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type ReportQrButtonProps = {
  reportNo: string;
  verifyUrl: string;
  /** PNG data URL of the QR code, generated on the server. */
  qrDataUrl: string;
};

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  return response.blob();
}

export function ReportQrButton({
  reportNo,
  verifyUrl,
  qrDataUrl,
}: ReportQrButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timeout = setTimeout(() => setStatus("idle"), 2000);
    return () => clearTimeout(timeout);
  }, [status]);

  async function handleCopy() {
    try {
      // Pass a promise so Safari keeps the user-gesture context.
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": dataUrlToBlob(qrDataUrl) }),
      ]);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  function handleDownload() {
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${reportNo}-qr.png`;
    link.click();
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          <QrCode aria-hidden />
          QR code
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Verification QR code</DialogTitle>
          <DialogDescription>
            Paste this into the report document. Scanning it opens the
            verification page for this report.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrDataUrl}
            alt={`QR code to verify report ${reportNo}`}
            width={240}
            height={240}
            className="rounded-lg border bg-white p-2"
          />
          <p className="font-mono text-sm font-semibold">{reportNo}</p>
          <p className="max-w-full break-all text-center text-xs text-muted-foreground">
            {verifyUrl}
          </p>
        </div>

        <DialogFooter className="gap-2 sm:justify-center">
          <Button type="button" variant="outline" onClick={handleDownload}>
            <Download aria-hidden />
            Download PNG
          </Button>
          <Button type="button" onClick={handleCopy} aria-live="polite">
            {status === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
            {status === "copied"
              ? "Copied"
              : status === "failed"
                ? "Copy failed – use download"
                : "Copy QR image"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
