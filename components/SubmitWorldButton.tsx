"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  gameId: string;
  hasPlexstarShop: boolean;
  isResubmit: boolean;
}

export default function SubmitWorldButton({ gameId, hasPlexstarShop, isResubmit }: Props) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    guidelinesConfirmed: false,
    policyConfirmed: false,
    fairnessConfirmed: false,
  });

  const canSubmit =
    form.guidelinesConfirmed &&
    form.policyConfirmed &&
    (!hasPlexstarShop || form.fairnessConfirmed);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    const res = await fetch(`/api/games/${gameId}/submit`, {
      method: "POST",
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      setLoading(false);
      return;
    }

    setModalOpen(false);
    router.refresh();
  };

  const handleOpen = () => {
    setForm({ guidelinesConfirmed: false, policyConfirmed: false, fairnessConfirmed: false });
    setError("");
    setModalOpen(true);
  };

  return (
    <>
      <button
        onClick={handleOpen}
        className="w-full bg-[#f97316] text-white text-[12px] font-medium px-4 py-2.5 rounded-lg"
      >
        {isResubmit ? "🔄 Re-submit for review" : "🚀 Submit for review"}
      </button>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => !loading && setModalOpen(false)}
          />

          {/* Modal */}
          <div className="relative bg-[#16151f] border border-[#2d2b3e] rounded-xl p-5 w-full max-w-md">
            <div className="text-[14px] font-medium text-[#e8e6f0] mb-1">
              Submit for review
            </div>
            <div className="text-[11px] text-[#9490b0] mb-5 leading-relaxed">
              Before your world goes to staff review, please confirm the following.
            </div>

            <div className="flex flex-col gap-2 mb-4">
              {[
                { key: "guidelinesConfirmed", label: "My world complies with Plextoria's Community Guidelines." },
                { key: "policyConfirmed", label: "I understand Plextoria may remove my world if it violates platform policies." },
              ].map((item) => (
                <div
                  key={item.key}
                  onClick={() => setForm({ ...form, [item.key]: !form[item.key as keyof typeof form] })}
                  className="flex items-start gap-3 p-3 bg-[#0d0d12] border border-[#2d2b3e] rounded-lg cursor-pointer"
                >
                  <div className={`w-4 h-4 rounded flex items-center justify-center text-[11px] flex-shrink-0 mt-0.5 border-2 ${
                    form[item.key as keyof typeof form]
                      ? "bg-[#f97316] border-[#f97316] text-white"
                      : "border-[#2d2b3e]"
                  }`}>
                    {form[item.key as keyof typeof form] && "✓"}
                  </div>
                  <div className="text-[12px] text-[#b0adc8] leading-relaxed">{item.label}</div>
                </div>
              ))}

              {hasPlexstarShop && (
                <div
                  onClick={() => setForm({ ...form, fairnessConfirmed: !form.fairnessConfirmed })}
                  className="flex items-start gap-3 p-3 bg-[#0d0d12] border border-[#2d2b3e] rounded-lg cursor-pointer"
                >
                  <div className={`w-4 h-4 rounded flex items-center justify-center text-[11px] flex-shrink-0 mt-0.5 border-2 ${
                    form.fairnessConfirmed
                      ? "bg-[#f97316] border-[#f97316] text-white"
                      : "border-[#2d2b3e]"
                  }`}>
                    {form.fairnessConfirmed && "✓"}
                  </div>
                  <div className="text-[12px] text-[#b0adc8] leading-relaxed">
                    All in-game Plexstar purchases are optional - my world is fully playable for free.
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-[#200e0e] border border-[#e24b4a33] rounded-lg px-3 py-2 text-[11px] text-[#e24b4a] mb-3">
                {error}
              </div>
            )}

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setModalOpen(false)}
                disabled={loading}
                className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[12px] px-4 py-2 rounded-lg disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!canSubmit || loading}
                className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
