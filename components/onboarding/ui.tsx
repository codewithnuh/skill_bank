// Small reusable UI pieces shared across all onboarding steps.
// One job each. Import from here instead of duplicating.

// ─── Form field wrapper ───────────────────────────────────────────────────────

export function Field({
  label,
  required = false,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-widest text-stone-500 mb-1.5">
        {label}
        {required && <span className="text-green-700 ml-0.5">*</span>}
        {hint && (
          <span className="ml-1 normal-case font-normal text-stone-400">
            — {hint}
          </span>
        )}
      </label>
      {children}
    </div>
  );
}

// ─── Error banner ─────────────────────────────────────────────────────────────

export function ErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
    >
      <span className="shrink-0" aria-hidden>
        ⚠️
      </span>
      <span>{message}</span>
    </div>
  );
}

// ─── Loading spinner ──────────────────────────────────────────────────────────

export function Spinner() {
  return (
    <svg
      className="w-4 h-4 animate-spin"
      fill="none"
      viewBox="0 0 24 24"
      aria-label="Loading"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v8H4z"
      />
    </svg>
  );
}

// ─── Back button ──────────────────────────────────────────────────────────────

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex-1 py-3.5 rounded-xl font-semibold text-stone-600 text-sm bg-stone-100 hover:bg-stone-200 border border-stone-200 active:scale-[0.98] transition-all duration-150"
    >
      ← Back
    </button>
  );
}

// ─── Shared input style ───────────────────────────────────────────────────────
// Single source of truth for all text inputs. Change once, updates everywhere.

export const inputClass = `
  w-full px-4 py-3 rounded-xl border border-stone-200
  bg-stone-50 text-stone-800 placeholder-stone-400
  focus:outline-none focus:border-stone-500 focus:bg-white
  transition-colors duration-150 text-sm
`;
