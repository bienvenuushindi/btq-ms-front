'use client';

type Category = {id: string | number; name: string};
export default function CategoryChips({categories, value, onChange}: {categories: Category[]; value: string; onChange: (id: string) => void}) {
  return <div aria-label="Filter by category" className="flex w-full min-w-0 gap-2 overflow-x-auto py-2">
    {[{id: '', name: 'All categories'}, ...categories].map((category) => <button key={category.id} type="button" aria-pressed={value === String(category.id)} onClick={() => onChange(String(category.id))} className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold ${value === String(category.id) ? 'border-sky-700 bg-sky-700 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>{category.name}</button>)}
  </div>;
}
