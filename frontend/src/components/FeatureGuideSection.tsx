"use client";

import { useState } from "react";
import { FEATURE_CATALOG, FEATURE_CATEGORIES } from "@/lib/features";

interface FeatureGuideSectionProps {
  onOpenSimulator: () => void;
}

export function FeatureGuideSection({
  onOpenSimulator,
}: FeatureGuideSectionProps) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const allFeatures = Object.values(FEATURE_CATALOG);

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-[#DFE3EA] bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-3xl space-y-2">
            <h2 className="text-lg font-bold text-[#111827]">
              Panduan Memahami 20 Parameter Network Flow
            </h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">
              Bayangkan <strong>Network Flow</strong> seperti{" "}
              <em>catatan tagihan telepon</em> antara komputer pengguna (
              <strong>Forward / Fwd</strong>) dan server (
              <strong>Backward / Bwd</strong>). Sistem tidak membaca isi pesan
              pribadi, melainkan melihat durasi, kecepatan kirim, jeda antar
              paket (<strong>IAT</strong>), serta ukuran header untuk mengenali
              apakah koneksi tersebut normal atau serangan siber.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenSimulator}
            className="shrink-0 rounded-md bg-[#0F52BA] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0C4196]"
          >
            Coba di Simulator
          </button>
        </div>

        <div className="mt-5 grid gap-3 border-t border-[#DFE3EA] pt-4 sm:grid-cols-3">
          <div className="rounded-md border border-[#DFE3EA] bg-[#F9FAFB] p-3">
            <div className="text-xs font-semibold text-[#111827]">
              Fwd (Forward)
            </div>
            <p className="mt-1 text-xs text-[#4B5563]">
              Arah lalu lintas dari klien/pengirim menuju server tujuan.
            </p>
          </div>
          <div className="rounded-md border border-[#DFE3EA] bg-[#F9FAFB] p-3">
            <div className="text-xs font-semibold text-[#111827]">
              Bwd (Backward)
            </div>
            <p className="mt-1 text-xs text-[#4B5563]">
              Arah balasan dari server kembali ke klien.
            </p>
          </div>
          <div className="rounded-md border border-[#DFE3EA] bg-[#F9FAFB] p-3">
            <div className="text-xs font-semibold text-[#111827]">
              IAT (Inter-Arrival Time)
            </div>
            <p className="mt-1 text-xs text-[#4B5563]">
              Jarak waktu jeda antar satu paket dengan paket berikutnya (satuan
              mikrodetik / µs).
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-[#DFE3EA] bg-white p-6">
        <div className="flex flex-col gap-3 border-b border-[#DFE3EA] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#111827]">
              Glosarium 20 Fitur Model
            </h3>
            <p className="text-sm text-[#6B7280]">
              Cari berdasarkan nama istilah teknis atau penjelasan awam.
            </p>
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari fitur (mis. Port, IAT, Window)..."
            className="w-full rounded-md border border-[#DFE3EA] bg-[#F9FAFB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F52BA] focus:bg-white focus:outline-none sm:w-72"
          />
        </div>

        <div className="mt-6 space-y-8">
          {FEATURE_CATEGORIES.map((category) => {
            const items = allFeatures.filter((item) => {
              if (item.category !== category.id) return false;
              if (!normalizedQuery) return true;
              return (
                item.key.toLowerCase().includes(normalizedQuery) ||
                item.friendlyName.toLowerCase().includes(normalizedQuery) ||
                item.plainExplanation.toLowerCase().includes(normalizedQuery)
              );
            });

            if (items.length === 0) return null;

            return (
              <div key={category.id} className="space-y-3">
                <div>
                  <h4 className="text-sm font-semibold text-[#111827]">
                    {category.title}
                  </h4>
                  <p className="text-xs text-[#6B7280]">
                    {category.description}
                  </p>
                </div>

                <div className="divide-y divide-[#DFE3EA] rounded-md border border-[#DFE3EA]">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="grid gap-2 p-4 sm:grid-cols-[240px_1fr] sm:items-start"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#111827]">
                          {item.friendlyName}
                        </div>
                        <div className="font-mono-tabular mt-0.5 text-xs text-[#0F52BA]">
                          {item.key} ({item.unit})
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed text-[#4B5563]">
                        {item.plainExplanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
