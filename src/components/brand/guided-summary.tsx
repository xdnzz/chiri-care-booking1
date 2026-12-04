import type { BrandConfig } from "@/brand";

const steps = [
  {
    number: "1",
    title: "Where it hurts",
    detail: "Start with the part of the body, in plain words.",
    video: false,
  },
  {
    number: "2",
    title: "Who you will see",
    detail: "We suggest a clinician who can help with that.",
    video: false,
  },
  {
    number: "3",
    title: "A time that suits you",
    detail: "Morning or afternoon, in person or by video.",
    video: true,
  },
];

const summary = [
  { label: "Concern", value: "Not chosen yet" },
  { label: "Clinician", value: "Not chosen yet" },
  { label: "Time", value: "Not chosen yet" },
  { label: "Place", value: "Not chosen yet" },
];

export function GuidedSummary({ brand }: { brand: BrandConfig }) {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-[var(--brand-gap)] px-5 py-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <section>
        <h1 className="max-w-xl font-display text-[length:var(--brand-title)] leading-[1.15] text-ink">
          Book a visit, one step at a time
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">{brand.who}</p>
        <ol className="mt-8 grid gap-3">
          {steps.map((step) => (
            <li
              key={step.number}
              className="flex min-h-[var(--brand-control)] items-center gap-4 rounded-card border border-line bg-surface p-[var(--brand-card-pad)] shadow-[var(--brand-shadow)]"
            >
              <span className="grid size-[var(--brand-control)] shrink-0 place-items-center rounded-full bg-accent font-display text-lg text-on-accent">
                {step.number}
              </span>
              <span>
                <span className="block text-lg font-medium text-ink">{step.title}</span>
                <span className="mt-1 block text-muted">{step.detail}</span>
                {step.video ? (
                  <span className="mt-2 inline-flex rounded-full bg-chip px-2.5 py-0.5 text-xs font-medium text-on-chip">
                    Video visit
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ol>
      </section>
      <aside className="lg:sticky lg:top-6">
        <div className="rounded-card border border-line bg-surface p-6 shadow-[var(--brand-shadow)]">
          <h2 className="font-display text-3xl leading-tight text-ink">Your visit</h2>
          <p className="mt-2 text-muted">This stays beside you while you choose.</p>
          <dl className="mt-4 divide-y divide-line">
            {summary.map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-muted">{row.label}</dt>
                <dd className="text-right text-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-muted">{brand.patients}</p>
        </div>
      </aside>
    </div>
  );
}
