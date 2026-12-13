'use client';

import Toggle from '@/components/forms/Toggle';

export const packSizes = [
  {code: 'box', label: 'Box'},
  {code: 'dozen', label: 'Group'},
  {code: 'unit', label: 'Unit'},
];

export default function PackSizePricingCards({
  currency,
  activeTypes,
  prices,
  onToggle,
  onPriceChange,
  idPrefix = 'pricing',
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {packSizes.map((size) => {
        const active = Boolean(activeTypes?.[size.code]);
        const inputId = `${idPrefix}-${size.code}-price`;

        return (
          <div
            key={size.code}
            className={`rounded-xl border p-3 transition ${active ? 'border-blue-200 bg-blue-50/60' : 'border-slate-200 bg-white'}`}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <label htmlFor={inputId} className="text-sm font-semibold text-slate-900">
                {size.label}
              </label>
              <Toggle enabled={active} setEnabled={() => onToggle(size.code)} />
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs font-semibold uppercase text-slate-400">
                {currency}
              </span>
              <input
                id={inputId}
                name={`${size.code}_price`}
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                disabled={!active}
                required={active}
                value={prices?.[size.code] || ''}
                placeholder="0.00"
                onChange={(event) => onPriceChange(size.code, event.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-12 pr-3 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
