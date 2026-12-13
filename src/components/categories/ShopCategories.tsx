'use client';
import {useState} from 'react';
import {useFetcher} from '@/app/hooks/useFetcher';
import {API_ENDPOINTS, send, deleteItem} from '@/lib/api';
import {revalidateCache} from '@/lib/cache';
import TransitionLink from '@/components/navigation/TransitionLink';
import CategoryChips from './CategoryChips';

export default function ShopCategories() {
  const shop = useFetcher(API_ENDPOINTS.SHOP_CATEGORIES);
  const catalog = useFetcher(API_ENDPOINTS.CATEGORY_CATALOG);
  const [editing, setEditing] = useState(false);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const selected = new Set((shop.data || []).map((category) => String(category.id)));
  const categories = (editing ? catalog.data || [] : shop.data || []).filter((category) => (category.active || selected.has(String(category.id))) && category.name.toLowerCase().includes(query.trim().toLowerCase()));
  const toggle = async (category) => {
    setBusy(String(category.id)); setError('');
    try {
      if (selected.has(String(category.id))) await deleteItem(`/categories/shop/${category.id}`);
      else await send(`/categories/shop/${category.id}`, new FormData());
      await revalidateCache({prefixes: [API_ENDPOINTS.SHOP_CATEGORIES, API_ENDPOINTS.PRODUCT_MARKET, API_ENDPOINTS.SEARCH_PRODUCT_MARKET]});
    } catch (value) { setError(value instanceof Error ? value.message : 'Could not update categories'); }
    finally { setBusy(null); }
  };
  return <div className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4">
    <div className="mb-4 flex items-center justify-between gap-3"><h1 className="text-xl font-bold">Shop categories</h1><button type="button" onClick={() => setEditing(!editing)} className="rounded-full bg-sky-700 px-4 py-2 text-sm font-semibold text-white">{editing ? 'Done' : 'Edit categories'}</button></div>
    <input aria-label="Search categories" placeholder="Search categories…" value={query} onChange={(event) => setQuery(event.target.value)} className="min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"/>
    <CategoryChips categories={editing ? catalog.data || [] : shop.data || []} value={categoryId} onChange={setCategoryId}/>
    {(error || shop.error || (editing && catalog.error)) && <p role="alert" className="py-3 text-sm text-red-700">{error || 'Could not load categories. Please refresh.'}</p>}
    {shop.isLoading || (editing && catalog.isLoading) ? <p className="py-6 text-slate-500">Loading categories…</p> : <ul className="divide-y divide-slate-100">
      {categories.filter((category) => !categoryId || String(category.id) === categoryId).map((category) => <li key={category.id} className="flex items-center justify-between gap-4 py-4">
        <TransitionLink href={`/categories/${category.id}/products`} loadingMessage="Opening category products..." className="min-w-0 flex-1"><span className="block font-semibold text-sky-700">{category.name}</span><span className="text-xs text-slate-500">{category.selected_variants_count ?? 0} selected variants · {category.market_variants_count ?? 0} market variants</span></TransitionLink>
        {editing && <button type="button" disabled={busy !== null} onClick={() => toggle(category)} className="shrink-0 rounded-full border border-slate-200 px-3 py-2 text-sm disabled:opacity-50">{busy === String(category.id) ? 'Saving…' : selected.has(String(category.id)) ? 'Remove' : 'Add'}</button>}
      </li>)}
      {!categories.length && <li className="py-6 text-sm text-slate-500">{editing ? 'No categories match your search.' : 'Select categories using Edit categories to organize your shop.'}</li>}
    </ul>}
  </div>;
}
