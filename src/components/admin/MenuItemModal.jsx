import { useEffect, useState } from 'react';
import { ImagePlus, Leaf, Save, Sparkles } from 'lucide-react';
import Modal from '../ui/Modal';
import PillButton from '../ui/PillButton';
import FoodImage from '../ui/FoodImage';
import { STRINGS } from '../../config/strings';
import { isValidImageUrl, isValidName, isValidPrice, trimTo } from '../../utils/validators';

const DEFAULT_CATEGORY = 'Snacks/Chaat';

export default function MenuItemModal({ open, item, categories = [], onClose, onSave, saving = false }) {
  const [form, setForm] = useState({
    name: '',
    category: DEFAULT_CATEGORY,
    description: '',
    price: '',
    image: '',
    veg: true,
    available: true,
    prepTime: '10-15 min',
    rating: 4.5,
  });
  const [newCategory, setNewCategory] = useState('');
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (item) {
      setForm({
        name: item.name || '',
        category: item.category || DEFAULT_CATEGORY,
        description: item.description || '',
        price: item.price != null ? String(item.price) : '',
        image: item.image || '',
        veg: item.veg !== false,
        available: item.available !== false,
        prepTime: item.prepTime || '10-15 min',
        rating: Number(item.rating) || 4.5,
      });
    } else {
      setForm({
        name: '',
        category: categories[0] || DEFAULT_CATEGORY,
        description: '',
        price: '',
        image: '',
        veg: true,
        available: true,
        prepTime: '10-15 min',
        rating: 4.5,
      });
    }
    setNewCategory('');
    setCreatingCategory(false);
    setErrors({});
  }, [open, item, categories]);

  const setField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const categoryOptions = [
    ...new Set([...(categories || []), form.category].filter((entry) => entry && entry !== '__new')),
  ];

  const submit = async () => {
    const next = {};
    if (!isValidName(form.name)) next.name = STRINGS.menuManager.invalidName;
    if (!isValidPrice(form.price)) next.price = STRINGS.menuManager.invalidPrice;
    if (!form.category || form.category === '__new') next.category = STRINGS.menuManager.invalidCategory;
    if (!isValidImageUrl(form.image)) next.image = 'Use a valid http(s) image link, or leave it blank.';
    setErrors(next);
    if (Object.keys(next).length) return;

    await onSave?.({
      ...(item || {}),
      name: trimTo(form.name.trim(), 70),
      category: trimTo(form.category.trim(), 40),
      description: trimTo(form.description.trim(), 160),
      price: Number(form.price),
      image: form.image.trim(),
      veg: form.veg,
      available: form.available,
      prepTime: trimTo(form.prepTime || '10-15 min', 20),
      rating: Number(form.rating) || 4.5,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={item ? STRINGS.menuManager.editItem : STRINGS.menuManager.addItem}
      subtitle={STRINGS.menuManager.subtitle}
      size="md"
      dismissible={!saving}
      footer={
        <div className="grid grid-cols-[1fr_1.4fr] gap-2">
          <PillButton variant="ghost" size="sm" onClick={onClose} disabled={saving}>
            {STRINGS.common.cancel}
          </PillButton>
          <PillButton variant="red" size="sm" loading={saving} icon={Save} onClick={submit}>
            {saving ? STRINGS.menuManager.saving : STRINGS.menuManager.saveItem}
          </PillButton>
        </div>
      }
    >
      <div className="flex items-start gap-3 rounded-2xl bg-brand-cream/70 p-3">
        <FoodImage
          src={form.image}
          alt={form.name || 'Dish preview'}
          category={form.category === '__new' ? newCategory || DEFAULT_CATEGORY : form.category}
          className="h-[68px] w-[68px] shrink-0 rounded-[16px]"        />
        <div className="min-w-0 flex-1">
          <label htmlFor="menu-image" className="field-label">
            {STRINGS.menuManager.imageUrl}
          </label>
          <input
            id="menu-image"
            value={form.image}
            onChange={(event) => setField('image', event.target.value)}
            placeholder={STRINGS.menuManager.imagePlaceholder}
            className="h-10 w-full rounded-xl border border-black/10 bg-white px-3 text-[10px] font-medium focus:border-brand-red focus:outline-none"
          />
          {errors.image ? <p className="mt-1 text-[9px] font-medium text-brand-red">{errors.image}</p> : null}
          <p className="mt-1 flex items-center gap-1 text-[8px] text-brand-muted">
            <ImagePlus size={10} aria-hidden="true" /> Leave blank for a warm emoji tile.
          </p>
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="menu-name" className="field-label">
            {STRINGS.menuManager.name} <span className="text-brand-red">*</span>
          </label>
          <input
            id="menu-name"
            value={form.name}
            onChange={(event) => setField('name', event.target.value)}
            maxLength={70}
            placeholder="e.g. Samosa Chaat"
            className="input-clean"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name ? <p className="mt-1 text-[9px] font-medium text-brand-red">{errors.name}</p> : null}
        </div>
        <div>
          <label htmlFor="menu-price" className="field-label">
            {STRINGS.menuManager.price} <span className="text-brand-red">*</span>
          </label>
          <input
            id="menu-price"
            type="number"
            inputMode="decimal"
            min="1"
            step="1"
            value={form.price}
            onChange={(event) => setField('price', event.target.value)}
            placeholder="0"
            className="input-clean"
            aria-invalid={Boolean(errors.price)}
          />
          {errors.price ? <p className="mt-1 text-[9px] font-medium text-brand-red">{errors.price}</p> : null}
        </div>
        <div>
          <label htmlFor="menu-category" className="field-label">
            {STRINGS.menuManager.category} <span className="text-brand-red">*</span>
          </label>
          <select
            id="menu-category"
            value={creatingCategory ? '__new' : form.category}
            onChange={(event) => {
              const value = event.target.value;
              if (value === '__new') {
                setCreatingCategory(true);
                setNewCategory('');
                setField('category', '');
              } else {
                setCreatingCategory(false);
                setField('category', value);
              }
            }}
            className="input-clean"
            aria-invalid={Boolean(errors.category)}
          >
            {categoryOptions.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
            <option value="__new">+ {STRINGS.menuManager.newCategory}</option>
          </select>
          {creatingCategory ? (
            <input
              value={newCategory}
              onChange={(event) => {
                setNewCategory(event.target.value);
                setField('category', event.target.value);
              }}
              onBlur={() => {
                if (!newCategory.trim()) {
                  setCreatingCategory(false);
                  setField('category', categories[0] || DEFAULT_CATEGORY);
                }
              }}
              maxLength={40}
              placeholder={STRINGS.menuManager.newCategoryPlaceholder}
              className="input-clean mt-1.5"
              aria-label={STRINGS.menuManager.newCategory}
            />
          ) : null}
          {errors.category ? (
            <p className="mt-1 text-[9px] font-medium text-brand-red">{errors.category}</p>
          ) : null}
        </div>
        <div>
          <label htmlFor="menu-prep" className="field-label">
            Prep time
          </label>
          <input
            id="menu-prep"
            value={form.prepTime}
            onChange={(event) => setField('prepTime', event.target.value)}
            maxLength={20}
            placeholder="10-15 min"
            className="input-clean"
          />
        </div>
      </div>

      <div className="mt-3">
        <label htmlFor="menu-description" className="field-label">
          {STRINGS.menuManager.description}
        </label>
        <textarea
          id="menu-description"
          value={form.description}
          onChange={(event) => setField('description', event.target.value)}
          rows={2}
          maxLength={160}
          placeholder="Short, delicious description"
          className="w-full resize-none rounded-xl border border-black/10 bg-white px-3 py-2.5 text-[11px] font-medium focus:border-brand-red focus:outline-none"
        />
        <p className="mt-1 text-right text-[8px] text-brand-muted">{form.description.length}/160</p>
      </div>

      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <div className="rounded-2xl border border-black/10 bg-white p-3">
          <p className="field-label">{STRINGS.menuManager.veg} / {STRINGS.menuManager.nonVeg}</p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setField('veg', true)}
              className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border text-[9px] font-bold uppercase tracking-[0.06em] transition-colors ${
                form.veg
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-black/10 bg-brand-cream text-brand-black'
              }`}
              aria-pressed={form.veg}
            >
              <Leaf size={12} aria-hidden="true" /> {STRINGS.menuManager.veg}
            </button>
            <button
              type="button"
              onClick={() => setField('veg', false)}
              className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border text-[9px] font-bold uppercase tracking-[0.06em] transition-colors ${
                !form.veg
                  ? 'border-red-700 bg-red-700 text-white'
                  : 'border-black/10 bg-brand-cream text-brand-black'
              }`}
              aria-pressed={!form.veg}
            >
              {STRINGS.menuManager.nonVeg}
            </button>
          </div>
        </div>
        <div className="rounded-2xl border border-black/10 bg-white p-3">
          <p className="field-label">{STRINGS.menuManager.available}</p>
          <button
            type="button"
            onClick={() => setField('available', !form.available)}
            className={`flex min-h-9 w-full items-center justify-between gap-2 rounded-full border px-3 text-[9px] font-bold uppercase tracking-[0.06em] transition-colors ${
              form.available
                ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                : 'border-black/10 bg-brand-cream text-brand-muted'
            }`}
            aria-pressed={form.available}
          >
            {form.available ? STRINGS.menuManager.inStock : STRINGS.menuManager.outOfStock}
            <span
              className={`relative h-5 w-9 rounded-full transition-colors ${
                form.available ? 'bg-emerald-700' : 'bg-black/15'
              }`}
              aria-hidden="true"
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
                  form.available ? 'left-[18px]' : 'left-0.5'
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[8px] font-medium leading-relaxed text-brand-muted">
        <Sparkles size={11} className="shrink-0 text-brand-red" aria-hidden="true" />
        {STRINGS.menuManager.availableHint}
      </p>
    </Modal>
  );
}
