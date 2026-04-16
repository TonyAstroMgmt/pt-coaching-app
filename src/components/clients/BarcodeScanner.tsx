"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onScan: (barcode: string) => void;
};

export default function BarcodeScanner({ isOpen, onClose, onScan }: Props) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    let scanner: Html5Qrcode | null = null;
    let stopped = false;

    const startScanner = async () => {
      try {
        setError(null);
        scanner = new Html5Qrcode("barcode-reader");
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            if (!stopped) {
              stopped = true;
              scanner
                ?.stop()
                .then(() => {
                  scannerRef.current = null;
                  onScan(decodedText);
                })
                .catch(() => {
                  onScan(decodedText);
                });
            }
          },
          () => {
            // scan failure (no code found yet) — expected, ignore
          }
        );
      } catch (err) {
        if (!mountedRef.current) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.toLowerCase().includes("permission")) {
          setError("Camera permission denied");
        } else if (msg.toLowerCase().includes("no camera") || msg.toLowerCase().includes("not found")) {
          setError("No camera available");
        } else {
          setError(msg);
        }
      }
    };

    // Small delay to ensure DOM element exists
    const timer = setTimeout(startScanner, 100);

    return () => {
      clearTimeout(timer);
      stopped = true;
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .catch(() => {})
          .finally(() => {
            scannerRef.current = null;
          });
      }
    };
  }, [isOpen, onScan]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg)]/90">
      <div className="relative w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="mb-4 text-lg font-bold text-[var(--text-primary)]">Scan Barcode</h2>

        {error ? (
          <div className="rounded-lg bg-red-500/10 p-6 text-center">
            <p className="text-red-400">{error}</p>
            <button
              onClick={onClose}
              className="mt-4 rounded-lg bg-[var(--bg-surface)] px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <div
              id="barcode-reader"
              className="overflow-hidden rounded-lg"
              style={{ minHeight: 300 }}
            />
            <p className="mt-3 text-center text-sm text-[var(--text-muted)]">
              Point camera at barcode
            </p>
          </>
        )}
      </div>
    </div>
  );
}
