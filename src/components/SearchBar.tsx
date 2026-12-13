'use client';
import Input from '@/components/forms/Input';
import {useEffect, useRef, useState} from 'react';
import {useDebounce} from '@/app/hooks/useDebounce';
import {Search, X} from 'react-feather';
import clsx from 'clsx';

export function SearchBar({onSearch, containerClassName}: {onSearch: any, containerClassName?: any}) {
  const [query, setQuery] = useState('');
  const debouncedSearchTerm = useDebounce(query, 1000);
  const active = useRef(false);
  useEffect(() => {
    if (debouncedSearchTerm || active.current) {
      onSearch({ q: debouncedSearchTerm});
      // eslint-disable-next-line react-hooks/exhaustive-deps
      active.current = true;
    }
  }, [debouncedSearchTerm, onSearch]);

  return (
    <div className={containerClassName || 'w-full'}>
      <div className="group relative min-h-11 overflow-hidden rounded-xl border border-slate-300 bg-white shadow-[0_6px_16px_rgba(15,23,42,0.04)] transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition group-focus-within:bg-orange-50 group-focus-within:text-primary">
            <Search size={15}/>
          </span>
        </div>
        <Input
          type="text"
          placeholder="Search products, suppliers, requisitions..."
          className={clsx(
            'min-h-11 w-full border-0 bg-transparent py-2.5 pl-12 pr-11 text-sm text-slate-800 placeholder:text-slate-500',
            'focus:bg-white focus:outline-none focus:ring-0'
          )}
          name="query"
          id="query"
          autoComplete="true"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3">
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Clear search"
            >
              <X size={15}/>
            </button>
          ) : (
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">Find</span>
          )}
        </div>
      </div>
    </div>
  );
}
