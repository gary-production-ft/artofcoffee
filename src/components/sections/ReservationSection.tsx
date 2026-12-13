"use client";

import React, { useState } from "react";
import { MagneticButton } from "@/components/ui/MagneticButton";

interface FormState {
  name: string;
  date: string;
  time: string;
  guests: string;
  notes: string;
}

interface ConfirmedBooking {
  id: string;
  name: string;
  date: string;
  time: string;
  guests: number;
}

const TIME_SLOTS = [
  "08:30",
  "10:00",
  "11:30",
  "13:00",
  "14:30",
  "16:00",
  "17:30",
];

export function ReservationSection() {
  const [form, setForm] = useState<FormState>({
    name: "",
    date: "",
    time: "10:00",
    guests: "2",
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<
    "idle" | "submitting" | "confirmed" | "error"
  >("idle");
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  const validateClient = (): boolean => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      next.name = "Please enter your name (at least 2 characters).";
    }
    if (!form.date) {
      next.date = "Please choose a preferred date.";
    }
    if (!form.time) {
      next.time = "Please select a time.";
    }
    const guestsNum = Number(form.guests);
    if (!Number.isInteger(guestsNum) || guestsNum < 1 || guestsNum > 12) {
      next.guests = "Guests must be between 1 and 12.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateClient()) return;

    setStatus("submitting");
    setErrors({});

    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          date: form.date,
          time: form.time,
          guests: Number(form.guests),
          notes: form.notes.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrors(
          data.errors ?? { form: "Unable to confirm your reservation." }
        );
        setStatus("error");
        return;
      }

      setConfirmed(data.reservation);
      setStatus("confirmed");
    } catch {
      setErrors({ form: "Network error. Please try again." });
      setStatus("error");
    }
  };

  const handleReset = () => {
    setConfirmed(null);
    setStatus("idle");
    setForm({ name: "", date: "", time: "10:00", guests: "2", notes: "" });
    setErrors({});
  };

  return (
    <section
      id="section-visit"
      aria-label="Visit and Reservations"
      className="cv-auto relative z-20 bg-oat px-5 py-24 text-obsidian md:px-12 md:py-36"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-14 lg:grid-cols-12">
        {/* Left Editorial CTA & Contact */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-center gap-4">
              <span className="font-display text-4xl font-light italic text-roasted md:text-5xl">
                08
              </span>
              <span aria-hidden="true" className="h-px w-12 bg-copper" />
              <span className="label-editorial text-walnut">
                Visit &amp; Reservations
              </span>
            </div>

            <h2 className="mt-5 font-display text-[clamp(2.5rem,5.2vw,4.6rem)] font-light leading-[0.95] tracking-[-0.02em] text-obsidian">
              SAVE A SEAT AT{" "}
              <em className="font-light italic text-roasted">THE TABLE.</em>
            </h2>

            <p className="mt-6 max-w-md text-sm font-normal leading-relaxed text-espresso/85 md:text-base">
              Whether for a quiet morning pour-over or an afternoon tasting
              flight, reserve your table ahead and arrive unhurried.
            </p>
          </div>

          <div className="mt-10 space-y-4 border-t border-walnut/25 pt-8">
            <div>
              <span className="label-editorial text-[10px] text-walnut">
                Direct Contact
              </span>
              <p className="mt-1 text-base font-normal text-obsidian">
                [PLACEHOLDER] hello@theartofcoffee.example · +1 (503) 555-0148
              </p>
            </div>
            <div className="flex flex-wrap gap-6 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                data-cursor="interactive"
                className="min-h-[44px] inline-flex items-center label-editorial text-espresso underline decoration-copper/60 underline-offset-4 hover:text-roasted"
              >
                Instagram
              </a>
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noreferrer"
                data-cursor="interactive"
                className="min-h-[44px] inline-flex items-center label-editorial text-espresso underline decoration-copper/60 underline-offset-4 hover:text-roasted"
              >
                Pinterest
              </a>
            </div>
          </div>
        </div>

        {/* Right Reservation Card */}
        <div className="border border-walnut/25 bg-cream p-7 shadow-[0_24px_50px_-24px_rgba(23,20,17,0.22)] md:p-10 lg:col-span-7">
          {status === "confirmed" && confirmed ? (
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[340px] flex-col justify-between py-4"
            >
              <div>
                <span className="label-editorial text-copper">
                  Reservation Confirmed · {confirmed.id}
                </span>
                <h3 className="mt-3 font-display text-4xl font-light text-obsidian">
                  We look forward to welcoming you, {confirmed.name}.
                </h3>
                <p className="mt-4 text-sm font-normal leading-relaxed text-espresso/85">
                  Table for <strong>{confirmed.guests}</strong> on{" "}
                  <strong>{confirmed.date}</strong> at{" "}
                  <strong>{confirmed.time}</strong>.
                </p>
              </div>

              <div className="mt-8 border-t border-oat pt-6">
                <button
                  type="button"
                  data-cursor="interactive"
                  onClick={handleReset}
                  className="min-h-[44px] border border-obsidian px-6 py-2.5 label-editorial text-obsidian transition-colors hover:bg-obsidian hover:text-cream"
                >
                  Make Another Reservation
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="res-name"
                    className="block label-editorial text-[10px] text-walnut"
                  >
                    Full Name *
                  </label>
                  <input
                    id="res-name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g. Clara Vance"
                    className="mt-2 min-h-[44px] w-full border border-oat bg-white/70 px-3.5 py-2.5 text-sm text-obsidian placeholder:text-taupe/70 focus:border-copper focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-roasted">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="res-guests"
                    className="block label-editorial text-[10px] text-walnut"
                  >
                    Guests *
                  </label>
                  <select
                    id="res-guests"
                    name="guests"
                    value={form.guests}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, guests: e.target.value }))
                    }
                    className="mt-2 min-h-[44px] w-full border border-oat bg-white/70 px-3.5 py-2.5 text-sm text-obsidian focus:border-copper focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "Guest" : "Guests"}
                      </option>
                    ))}
                  </select>
                  {errors.guests && (
                    <p className="mt-1.5 text-xs text-roasted">
                      {errors.guests}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="res-date"
                    className="block label-editorial text-[10px] text-walnut"
                  >
                    Date *
                  </label>
                  <input
                    id="res-date"
                    name="date"
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="mt-2 min-h-[44px] w-full border border-oat bg-white/70 px-3.5 py-2.5 text-sm text-obsidian focus:border-copper focus:outline-none"
                  />
                  {errors.date && (
                    <p className="mt-1.5 text-xs text-roasted">{errors.date}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="res-time"
                    className="block label-editorial text-[10px] text-walnut"
                  >
                    Time *
                  </label>
                  <select
                    id="res-time"
                    name="time"
                    value={form.time}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, time: e.target.value }))
                    }
                    className="mt-2 min-h-[44px] w-full border border-oat bg-white/70 px-3.5 py-2.5 text-sm text-obsidian focus:border-copper focus:outline-none"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  {errors.time && (
                    <p className="mt-1.5 text-xs text-roasted">{errors.time}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="res-notes"
                  className="block label-editorial text-[10px] text-walnut"
                >
                  Dietary Notes or Seating Preference
                </label>
                <textarea
                  id="res-notes"
                  name="notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  placeholder="Window table, oat milk preference, quiet corner..."
                  className="mt-2 w-full border border-oat bg-white/70 px-3.5 py-2.5 text-sm text-obsidian placeholder:text-taupe/70 focus:border-copper focus:outline-none"
                />
              </div>

              {errors.form && (
                <p role="alert" className="text-sm text-roasted">
                  {errors.form}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <MagneticButton
                  type="submit"
                  disabled={status === "submitting"}
                  className="border-obsidian bg-obsidian text-cream hover:bg-espresso disabled:opacity-50"
                >
                  {status === "submitting"
                    ? "Confirming..."
                    : "Confirm Reservation"}
                </MagneticButton>
                <span className="text-xs text-walnut/80">
                  Instant confirmation · No deposit required
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
