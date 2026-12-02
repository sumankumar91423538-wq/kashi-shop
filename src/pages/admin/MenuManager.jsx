import { useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Download,
  Loader2,
  PackageOpen,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  UtensilsCrossed,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import MenuItemModal from '../../components/admin/MenuItemModal';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import FoodImage from '../../components/ui/FoodImage';
import { useAdminData } from '../../context/AdminDataContext';
import DB from '../../data/db';
import { createSeedMenu } from '../../data/seedMenu';
import { CATEGORY_ORDER } from '../../config/constants';
import { STRINGS } from '../../config/strings';
import { formatCurrency } from '../../utils/format';

export default function MenuManager() {
  const { menu = [], menuLoading } = useAdminData();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [editor, setEditor] = useState(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const fileRef = useRef(null);

  const categories = useMemo(() => {
    const present = [...new Set(menu.map((item) => item.category))];
    const ordered = CATEGORY_ORDER.filter((entry) => present.includes(entry));
    return [...ordered, ...present.filter((entry) => !CATEGORY_ORDER.includes(entry)).sort()];
  }, [menu]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return menu.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!search) return true;
      return `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(search);
    });
  }, [category, menu, query]);

  const outOfStock = menu.filter((item) => !item.available).length;

  const saveItem = async (payload) => {
    if (saving) return;
    setSaving(true);
    try {
      await DB.upsertItem(payload);
      toast.success(STRINGS.menuManager.itemSaved);
      setEditor(null);
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setSaving(false);
    }
  };

  const toggleStock = async (item) => {
    if (busyId) return;
    setBusyId(item.id);
    try {
      await DB.upsertItem({ ...item, available: !item.available });
      toast.success(STRINGS.menuManager.stockUpdated);
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setBusyId('');
    }
  };

  const deleteItem = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await DB.deleteItem(deleteTarget.id);
      toast.success(STRINGS.menuManager.itemDeleted);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setDeleting(false);
    }
  };

  const resetMenu = async () => {
    if (resetting) return;
    setResetting(true);
    try {
      await DB.saveMenu(createSeedMenu());
      toast.success(STRINGS.menuManager.menuReset);
      setResetOpen(false);
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setResetting(false);
    }
  };

  const exportJson = () => {
    try {
      const blob = new Blob([JSON.stringify(menu, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'kashi-menu.json';
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error(STRINGS.errors.generic);
    }
  };

  const importJson = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed) || !parsed.length) throw new Error('Not a menu array');
      const cleaned = parsed
        .filter((item) => item && typeof item.name === 'string' && Number(item.price) > 0)
        .map((item) => ({ ...item, name: item.name.trim() }));
      if (!cleaned.length) throw new Error('No valid dishes found');
      await DB.saveMenu(cleaned);
      toast.success(STRINGS.menuManager.importSuccess);
    } catch (error) {
      toast.error(STRINGS.menuManager.importError);
    }
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        kicker={STRINGS.admin.menuKicker}
        title={STRINGS.admin.menu}
        subtitle={STRINGS.menuManager.subtitle}
        aside={
          <div className="hidden items-center gap-2 sm:flex">
            <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white px-3 text-[9px] font-bold uppercase tracking-[0.08em] shadow-soft">
              <UtensilsCrossed size={12} aria-hidden="true" /> {menu.length} dishes
            </span>
            <span
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[9px] font-bold uppercase tracking-[0.08em] ${
                outOfStock ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${outOfStock ? 'bg-red-600' : 'bg-emerald-600'}`} />
              {outOfStock} out
            </span>
          </div>
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="font-display inline-flex min-h-10 items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 text-[9px] uppercase tracking-[0.07em] transition-colors hover:border-black"
              title={STRINGS.menuManager.import}
            >
              <Upload size={13} aria-hidden="true" /> Import
            </button>
            <button
              type="button"
              onClick={exportJson}
              className="font-display inline-flex min-h-10 items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 text-[9px] uppercase tracking-[0.07em] transition-colors hover:border-black"
              title={STRINGS.menuManager.export}
            >
              <Download size={13} aria-hidden="true" /> Export
            </button>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="font-display inline-flex min-h-10 items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 text-[9px] uppercase tracking-[0.07em] text-brand-muted transition-colors hover:border-black hover:text-brand-black"
              title={STRINGS.menuManager.resetMenu}
            >
              <RefreshCw size={13} aria-hidden="true" /> Reset
            </button>
            <button
              type="button"
              onClick={() => setEditor('new')}
              className="font-display inline-flex min-h-10 items-center gap-1.5 rounded-full bg-brand-red px-4 text-[9px] uppercase tracking-[0.07em] text-brand-cream transition-colors hover:bg-brand-redDark"
            >
              <Plus size={14} strokeWidth={2.6} aria-hidden="true" /> {STRINGS.menuManager.addItem}
            </button>
          </>
        }
      />

      <div className="admin-card p-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search dishes, categories…"
              className="input-clean bg-brand-cream/30 pl-10"
              aria-label="Search the menu manager"
            />
          </div>
          <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-brand-muted">
            {filtered.length} of {menu.length} dishes
          </p>
        </div>
        <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
          {['All', ...categories].map((entry) => (
            <button
              key={entry}
              type="button"
              onClick={() => setCategory(entry)}
              className={`min-h-8 shrink-0 rounded-full border px-3 text-[9px] font-bold uppercase tracking-[0.06em] transition-colors ${
                category === entry
                  ? 'border-brand-black bg-brand-black text-brand-cream'
                  : 'border-black/10 bg-white text-brand-black hover:border-black/30'
              }`}
            >
              {entry === 'All' ? STRINGS.menuManager.allCategories : entry}
            </button>
          ))}
        </div>
      </div>

      {menuLoading ? (
        <div className="grid min-h-[260px] place-items-center rounded-[24px] border border-dashed border-black/15 bg-white/50">
          <span className="h-7 w-7 animate-spin rounded-full border-2 border-brand-red/20 border-t-brand-red" />
        </div>
      ) : !filtered.length ? (
        <div className="grid min-h-[260px] place-items-center rounded-[24px] border border-dashed border-black/15 bg-white/50 p-6 text-center">
          <div>
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-cream text-brand-red">
              <PackageOpen size={21} aria-hidden="true" />
            </span>
            <p className="font-display mt-3 text-[20px] uppercase">{STRINGS.menuManager.emptyTitle}</p>
            <p className="mt-1 max-w-[300px] text-[10px] leading-relaxed text-brand-muted">
              {menu.length ? STRINGS.explore.noResultsText : STRINGS.menuManager.emptyText}
            </p>
            <button
              type="button"
              onClick={() => setEditor('new')}
              className="font-display mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-brand-black px-4 text-[9px] uppercase tracking-[0.07em] text-brand-cream"
            >
              <Plus size={13} aria-hidden="true" /> {STRINGS.menuManager.addItem}
            </button>
          </div>
        </div>
      ) : (
        <div className="admin-card overflow-hidden">
          {filtered.map((item) => (
            <article
              key={item.id}
              className={`flex flex-wrap items-center gap-3 border-b border-black/[0.06] p-3 last:border-b-0 sm:flex-nowrap ${
                item.available ? '' : 'bg-red-50/30'
              }`}
            >
              <FoodImage
                src={item.image}
                alt={item.name}
                category={item.category}
                className={`h-14 w-14 shrink-0 rounded-[15px] ${item.available ? '' : 'grayscale'}`}
              />
              <div className="min-w-[130px] flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 className="font-display text-[15px] uppercase leading-none">{item.name}</h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-[0.06em] ${
                      item.veg ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'
                    }`}
                  >
                    <span className={`h-1 w-1 rounded-full ${item.veg ? 'bg-emerald-600' : 'bg-red-600'}`} />
                    {item.veg ? 'Veg' : 'Non-veg'}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 max-w-[380px] text-[9px] leading-snug text-brand-muted">
                  {item.description || STRINGS.cart.dishNote}
                </p>
                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.08em] text-brand-muted/80">
                  {item.category} · {item.prepTime}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-display text-[20px] leading-none text-brand-red">
                  {formatCurrency(item.price)}
                </p>
                <p className="mt-1 text-[7px] font-bold uppercase tracking-[0.1em] text-brand-muted">
                  Rating {Number(item.rating || 4.5).toFixed(1)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleStock(item)}
                disabled={Boolean(busyId)}
                className={`inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[8px] font-bold uppercase tracking-[0.06em] transition-colors disabled:opacity-50 ${
                  item.available
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400'
                    : 'border-red-200 bg-red-50 text-red-700 hover:border-red-400'
                }`}
                aria-pressed={item.available}
                title={STRINGS.menuManager.available}
              >
                {busyId === item.id ? (
                  <Loader2 size={11} className="animate-spin" aria-hidden="true" />
                ) : (
                  <span className={`h-1.5 w-1.5 rounded-full ${item.available ? 'bg-emerald-600' : 'bg-red-600'}`} />
                )}
                {item.available ? STRINGS.menuManager.inStock : STRINGS.menuManager.outOfStock}
              </button>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => setEditor(item)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-white text-brand-black transition-colors hover:border-brand-black hover:bg-brand-black hover:text-brand-cream"
                  aria-label={`${STRINGS.menuManager.editItem}: ${item.name}`}
                >
                  <Pencil size={13} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-red-200 bg-red-50 text-red-700 transition-colors hover:bg-red-600 hover:text-white"
                  aria-label={`${STRINGS.menuManager.deleteTitle}: ${item.name}`}
                >
                  <Trash2 size={13} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        onChange={importJson}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />

      <MenuItemModal
        open={Boolean(editor)}
        item={editor === 'new' ? null : editor}
        categories={categories}
        onClose={() => setEditor(null)}
        onSave={saveItem}
        saving={saving}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={deleteItem}
        title={STRINGS.menuManager.deleteTitle}
        text={`${deleteTarget?.name || 'This dish'} — ${STRINGS.menuManager.deleteText}`}
        confirmLabel={STRINGS.menuManager.deleteConfirm}
        loading={deleting}
      />

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetMenu}
        title={STRINGS.menuManager.resetTitle}
        text={STRINGS.menuManager.resetText}
        confirmLabel={STRINGS.menuManager.resetConfirm}
        loading={resetting}
      />
    </div>
  );
}
