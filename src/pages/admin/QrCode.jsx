import { useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Hash, Link2, Printer, QrCode as QrIcon, Sparkles } from 'lucide-react';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import { useAdminData } from '../../context/AdminDataContext';
import { buildQrPosterHtml, printHtmlDocument } from '../../utils/printBill';
import { isValidHttpUrl } from '../../utils/validators';
import { QR_BASE_NOTE } from '../../config/constants';
import { STRINGS } from '../../config/strings';

const BASE_KEY = 'chompo_qr_base';

function cleanBase(value) {
  const text = String(value || '').trim();
  if (!isValidHttpUrl(text)) return '';
  try {
    const url = new URL(text);
    const path = url.pathname.replace(/index\.html?$/i, '').replace(/\/+$/, '');
    return `${url.origin}${path}`;
  } catch {
    return '';
  }
}

function defaultBase() {
  if (typeof window === 'undefined') return '';
  try {
    const saved = window.localStorage.getItem(BASE_KEY);
    if (saved && cleanBase(saved)) return cleanBase(saved);
  } catch {
    // fall through
  }
  return cleanBase(`${window.location.origin}${window.location.pathname}`) || window.location.origin;
}

export default function QrCodePage() {
  const { settings } = useAdminData();
  const [base, setBase] = useState(defaultBase);
  const [mode, setMode] = useState('single');
  const [table, setTable] = useState('1');
  const [rangeStart, setRangeStart] = useState('1');
  const [rangeEnd, setRangeEnd] = useState('8');
  const [baseUrl, setBaseUrl] = useState(defaultBase);
  const [tables, setTables] = useState([1]);
  const [error, setError] = useState('');
  const canvasRefs = useRef({});

  const qrValue = (tableNumber) => `${baseUrl}/#/?table=${tableNumber}`;

  const previewTable = useMemo(() => tables[0] || 1, [tables]);

  const generate = () => {
    const clean = cleanBase(base);
    if (!clean) {
      setError(STRINGS.qr.urlError);
      return;
    }
    let list = [];
    if (mode === 'range') {
      const start = Math.round(Number(rangeStart));
      const end = Math.round(Number(rangeEnd));
      if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        start < 1 ||
        end > 99 ||
        start > end
      ) {
        setError(STRINGS.qr.rangeError);
        return;
      }
      if (end - start + 1 > 24) {
        setError('Keep a poster run to 24 tables or fewer.');
        return;
      }
      list = Array.from({ length: end - start + 1 }, (_, index) => start + index);
    } else {
      const number = Math.round(Number(table));
      if (!Number.isFinite(number) || number < 1 || number > 99) {
        setError(STRINGS.qr.tableError);
        return;
      }
      list = [number];
    }
    setError('');
    setBaseUrl(clean);
    setTables(list);
    try {
      window.localStorage.setItem(BASE_KEY, clean);
    } catch {
      // Poster still works in this session.
    }
    toast.success(`${list.length} QR ${list.length === 1 ? 'code' : 'codes'} ready.`);
  };

  const downloadPng = (tableNumber) => {
    const canvas = canvasRefs.current[tableNumber];
    if (!canvas) {
      toast.error('QR is still drawing. Try again.');
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const anchor = document.createElement('a');
      anchor.href = dataUrl;
      anchor.download = `kashi-table-${tableNumber}-qr.png`;
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      toast.success(STRINGS.qr.downloadToast);
    } catch {
      toast.error(STRINGS.errors.generic);
    }
  };

  const printPoster = (tableNumber) => {
    const canvas = canvasRefs.current[tableNumber];
    if (!canvas) {
      toast.error('QR is still drawing. Try again.');
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const html = buildQrPosterHtml({
        shopName: settings.shopName,
        tagline: settings.tagline,
        address: settings.address,
        phone: settings.phone,
        table: tableNumber,
        qrSvg: `<img src="${dataUrl}" alt="QR code for table ${tableNumber}" style="width:100%;height:100%" />`,
      });
      printHtmlDocument(html, { widthMm: 148 });
    } catch {
      toast.error(STRINGS.errors.generic);
    }
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        kicker={STRINGS.admin.qrKicker}
        title={STRINGS.admin.qr}
        subtitle={STRINGS.qr.subtitle}
        aside={
          <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white px-3 text-[9px] font-bold uppercase tracking-[0.08em] shadow-soft">
            <QrIcon size={12} aria-hidden="true" /> {tables.length} generated
          </span>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <section className="admin-card p-4 sm:p-5" aria-label="QR settings">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-red/10 text-brand-red">
              <Link2 size={16} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[8px] font-bold uppercase tracking-[0.17em] text-brand-muted">
                Destination
              </p>
              <p className="font-display text-[17px] uppercase leading-none">{STRINGS.qr.publicUrl}</p>
            </div>
          </div>
          <label htmlFor="public-url" className="field-label mt-4">
            {STRINGS.qr.publicUrl}
          </label>
          <input
            id="public-url"
            value={base}
            onChange={(event) => {
              setBase(event.target.value);
              setError('');
            }}
            placeholder="https://your-shop.com/"
            className="input-clean"
            aria-invalid={Boolean(error)}
          />
          <p className="mt-1.5 text-[9px] leading-relaxed text-brand-muted">
            {STRINGS.qr.publicUrlHint}
          </p>

          <div className="mt-4">
            <p className="field-label">{STRINGS.qr.table}</p>
            <div className="flex rounded-full border border-black/10 bg-brand-cream/60 p-0.5">
              <button
                type="button"
                onClick={() => setMode('single')}
                className={`min-h-8 flex-1 rounded-full text-[9px] font-bold uppercase tracking-[0.06em] transition-colors ${
                  mode === 'single' ? 'bg-brand-black text-brand-cream' : 'text-brand-muted'
                }`}
                aria-pressed={mode === 'single'}
              >
                Single table
              </button>
              <button
                type="button"
                onClick={() => setMode('range')}
                className={`min-h-8 flex-1 rounded-full text-[9px] font-bold uppercase tracking-[0.06em] transition-colors ${
                  mode === 'range' ? 'bg-brand-black text-brand-cream' : 'text-brand-muted'
                }`}
                aria-pressed={mode === 'range'}
              >
                {STRINGS.qr.rangeMode}
              </button>
            </div>

            {mode === 'single' ? (
              <div className="mt-2.5">
                <div className="relative">
                  <Hash
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={table}
                    onChange={(event) => {
                      setTable(event.target.value);
                      setError('');
                    }}
                    className="input-clean pl-9"
                    aria-label={STRINGS.qr.table}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <label>
                  <span className="mb-1 block text-[8px] font-bold uppercase tracking-[0.1em] text-brand-muted">
                    {STRINGS.qr.rangeStart}
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={rangeStart}
                    onChange={(event) => {
                      setRangeStart(event.target.value);
                      setError('');
                    }}
                    className="input-clean"
                  />
                </label>
                <label>
                  <span className="mb-1 block text-[8px] font-bold uppercase tracking-[0.1em] text-brand-muted">
                    {STRINGS.qr.rangeEnd}
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={rangeEnd}
                    onChange={(event) => {
                      setRangeEnd(event.target.value);
                      setError('');
                    }}
                    className="input-clean"
                  />
                </label>
              </div>
            )}
            {error ? <p className="mt-1.5 text-[9px] font-medium text-brand-red">{error}</p> : null}
          </div>

          <button
            type="button"
            onClick={generate}
            className="font-display mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-red px-4 text-[10px] uppercase tracking-[0.08em] text-brand-cream transition-colors hover:bg-brand-redDark"
          >
            <Sparkles size={14} aria-hidden="true" /> Generate QR
          </button>

          <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-brand-cream/55 p-3">
            <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-brand-muted">Preview URL</p>
            <p className="mt-1 break-all text-[9px] font-medium leading-relaxed text-brand-black">
              {qrValue(previewTable)}
            </p>
          </div>

          <p className="mt-4 flex items-start gap-2 text-[9px] font-medium leading-relaxed text-brand-muted">
            <QrIcon size={13} className="mt-0.5 shrink-0 text-brand-red" aria-hidden="true" />
            <span>
              {STRINGS.qr.note} {QR_BASE_NOTE}
            </span>
          </p>
        </section>

        <section aria-label="Generated QR posters" className="min-w-0">
          <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {tables.map((tableNumber) => (
              <article
                key={tableNumber}
                className="relative overflow-hidden rounded-[26px] border border-black/10 bg-white shadow-soft"
              >
                <div className="relative bg-brand-red px-4 pb-8 pt-4 text-brand-cream">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-[8px] uppercase tracking-[0.22em] text-brand-cream/60">
                      {STRINGS.qr.tableLabel}
                    </p>
                    <span className="rounded-full border border-white/25 bg-white/10 px-2 py-0.5 text-[7px] font-bold uppercase tracking-[0.1em]">
                      {STRINGS.home.openBadge}
                    </span>
                  </div>
                  <p className="font-display text-[42px] leading-[0.85]">{tableNumber}</p>
                  <p className="mt-1 font-display text-[10px] uppercase tracking-[0.16em] text-brand-cream/65">
                    {settings.shopName}
                  </p>
                  <span className="absolute -bottom-8 -right-5 h-24 w-24 rounded-full border-[10px] border-white/10" />
                </div>
                <div className="-mt-4 px-4 pb-4">
                  <div className="mx-auto flex max-w-[210px] flex-col items-center rounded-[20px] bg-brand-cream p-4 shadow-card">
                    <QRCodeSVG
                      value={qrValue(tableNumber)}
                      size={170}
                      level="M"
                      includeMargin
                      bgColor="#FFF8E7"
                      fgColor="#111111"
                      aria-label={`QR code for table ${tableNumber}`}
                    />
                    <p className="font-display mt-3 text-[10px] uppercase tracking-[0.16em] text-brand-black">
                      {STRINGS.qr.scan}
                    </p>
                    <p className="mt-0.5 text-[7.5px] font-semibold uppercase tracking-[0.08em] text-brand-muted">
                      {settings.shopName} · Table {tableNumber}
                    </p>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => downloadPng(tableNumber)}
                      className="font-display inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white px-2 text-[8px] uppercase tracking-[0.06em] transition-colors hover:border-brand-black"
                    >
                      <Download size={12} aria-hidden="true" /> PNG
                    </button>
                    <button
                      type="button"
                      onClick={() => printPoster(tableNumber)}
                      className="font-display inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-brand-black px-2 text-[8px] uppercase tracking-[0.06em] text-brand-cream transition-colors hover:bg-brand-red"
                    >
                      <Printer size={12} aria-hidden="true" /> {STRINGS.qr.printPoster}
                    </button>
                  </div>
                  <p className="mt-2 break-all text-center text-[7px] leading-relaxed text-brand-muted/70">
                    {qrValue(tableNumber)}
                  </p>
                </div>
                <div className="hidden" aria-hidden="true">
                  <QRCodeCanvas
                    ref={(element) => {
                      if (element) canvasRefs.current[tableNumber] = element;
                      else delete canvasRefs.current[tableNumber];
                    }}
                    value={qrValue(tableNumber)}
                    size={512}
                    level="M"
                    includeMargin
                    bgColor="#FFFFFF"
                    fgColor="#111111"
                  />
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
