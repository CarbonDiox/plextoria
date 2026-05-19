"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const categories = [
  "Sandbox", "Building", "Adventure", "Survival",
  "Roleplay", "RPG", "Action", "Racing",
  "Horror", "Tycoon", "Parkour", "Puzzle",
];

export default function PublishPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    hasPlexstarShop: false,
    fairnessConfirmed: false,
    guidelinesConfirmed: false,
    policyConfirmed: false,
  });

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    const res = await fetch("/api/games", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        description: form.description,
        category: form.category,
        hasPlexstarShop: form.hasPlexstarShop,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      setLoading(false);
      return;
    }

    router.push("/creator");
    router.refresh();
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => step > 1 ? setStep(step - 1) : router.back()}
          className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[11px] px-3 py-1.5 rounded-lg"
        >
          ← Back
        </button>
        <div>
          <h1 className="text-[15px] font-medium text-[#e8e6f0]">Publish a game</h1>
          <div className="text-[10px] text-[#9490b0]">Step {step} of 3</div>
        </div>
      </div>

      {/* Step indicators */}
      <div className="flex items-center mb-8">
        {[1, 2, 3].map((s, i) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-medium flex-shrink-0 ${
                s < step
                  ? "bg-[#f97316] text-white"
                  : s === step
                  ? "border-2 border-[#f97316] text-[#f97316] bg-[#2d2b3e]"
                  : "border-2 border-[#2d2b3e] text-[#6a6780] bg-[#1e1c2a]"
              }`}
            >
              {s < step ? "✓" : s}
            </div>
            {i < 2 && (
              <div
                className={`flex-1 h-0.5 mx-1 ${
                  s < step ? "bg-[#f97316]" : "bg-[#2d2b3e]"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 1 - Game details */}
      {step === 1 && (
        <div>
          <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 mb-4">
            <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-4">
              Game details
            </div>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-[11px] text-[#9490b0] block mb-1.5">
                  Game name
                </label>
                <input
                  className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none focus:border-[#f9731688]"
                  placeholder="My Awesome Game"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[11px] text-[#9490b0] block mb-1.5">
                  Description
                </label>
                <textarea
                  className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none focus:border-[#f9731688] resize-none h-24 font-sans"
                  placeholder="Describe your game..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[11px] text-[#9490b0] block mb-1.5">
                  Category
                </label>
                <select
                  className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none cursor-pointer"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="">Select a category...</option>
                  {categories.map((c) => (
                    <option key={c} value={c.toUpperCase()}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] text-[#9490b0] block mb-1.5">
                  Thumbnail <span className="text-[#6a6780]">(optional)</span>
                </label>
                <div className="border border-dashed border-[#2d2b3e] rounded-lg p-6 text-center cursor-pointer hover:border-[#4a4860] transition-colors">
                  <div className="text-2xl mb-2">📁</div>
                  <div className="text-[11px] text-[#9490b0]">
                    Upload image (max 2MB · JPG/PNG · min 800×450)
                  </div>
                  <div className="text-[10px] text-[#6a6780] mt-1">
                    Games with a thumbnail may take longer to review
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => setStep(2)}
              disabled={!form.title || !form.category}
              className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Step 2 - Developers */}
      {step === 2 && (
        <div>
          <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 mb-4">
            <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
              Developers
            </div>
            <div className="text-[11px] text-[#9490b0] mb-4 leading-relaxed">
              Add collaborators by username. You&apos;re already included as the primary developer.
            </div>
            <div className="flex gap-2 mb-3">
              <input
                className="flex-1 bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none focus:border-[#f9731688]"
                placeholder="Add a username..."
              />
              <button className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-2 rounded-lg">
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="bg-[#2d2b3e] text-[#9490b0] text-[11px] px-3 py-1 rounded-md flex items-center gap-2">
                You <span className="text-[#f97316] text-[9px]">(owner)</span>
              </div>
            </div>
          </div>
          <div className="flex justify-between">
            <button
              onClick={() => setStep(1)}
              className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[12px] px-4 py-2 rounded-lg"
            >
              ← Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg"
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Step 3 - Compliance */}
      {step === 3 && (
        <div>
          <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 mb-4">
            <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-4">
              Compliance & disclosure
            </div>
            <div className="flex flex-col gap-2 mb-4">
              {[
                { key: "guidelinesConfirmed", label: "My game complies with Plextoria's Community Guidelines." },
                { key: "policyConfirmed", label: "I understand Plextoria may remove my game if it violates platform policies." },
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
            </div>

            {/* Plexstar shop disclosure */}
            <div className="bg-[#2d1a0a] border border-[#f9731630] rounded-lg p-3 mb-4">
              <div className="text-[11px] font-medium text-[#f97316] mb-2">
                ✦ In-game Plexstar purchases
              </div>
              <div className="text-[11px] text-[#9490b0] mb-3 leading-relaxed">
                Does your game let players spend Plexstars? You receive 30% of all revenue generated.
              </div>
              <div className="flex gap-2">
                {[
                  { label: "No", value: false },
                  { label: "Yes - disclose this", value: true },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => setForm({ ...form, hasPlexstarShop: opt.value })}
                    className={`text-[11px] px-3 py-1.5 rounded-lg border ${
                      form.hasPlexstarShop === opt.value
                        ? "border-[#f9731655] text-[#f97316] bg-[#7c3f0f22]"
                        : "border-[#2d2b3e] text-[#9490b0] bg-[#1e1c2a]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {form.hasPlexstarShop && (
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
                  All in-game Plexstar purchases are optional - my game is fully playable for free.
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-[#200e0e] border border-[#e24b4a33] rounded-lg px-3 py-2 text-[11px] text-[#e24b4a] mb-3">
              {error}
            </div>
          )}

          <div className="flex justify-between items-center">
            <button
              onClick={() => setStep(2)}
              className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[12px] px-4 py-2 rounded-lg"
            >
              ← Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={!form.guidelinesConfirmed || !form.policyConfirmed || (form.hasPlexstarShop && !form.fairnessConfirmed) || loading}
              className="bg-[#f97316] text-white text-[12px] font-medium px-5 py-2 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? "Submitting..." : "🚀 Submit for review"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}