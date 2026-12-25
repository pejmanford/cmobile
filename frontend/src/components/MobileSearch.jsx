import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { CloseIcon, SearchIcon } from "./Icons";
import PriceTag from "./PriceTag";

// حداقل تعداد حروف برای نمایش پیشنهادها و تعداد پیشنهادهای نمایش‌داده‌شده
const MIN_CHARS = 4;
const MAX_SUGGESTIONS = 4;

// نوار جستجوی موبایل که مثل نوتیفیکیشن از بالای صفحه باز می‌شود؛
// با تایپ ۴ حرف یا بیشتر، تا ۴ محصول پیشنهادی همراه قیمت نشان داده می‌شود
function MobileSearch({ open, onClose }) {
  const [term, setTerm] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchedTerm, setSearchedTerm] = useState("");
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const q = term.trim();
  const canSearch = q.length >= MIN_CHARS;

  // با هر بار باز شدن: پاک کردن جستجوی قبلی و فوکوس روی ورودی
  useEffect(() => {
    if (!open) return undefined;
    setTerm("");
    setResults([]);
    setSearchedTerm("");
    setLoading(false);
    inputRef.current?.focus({ preventScroll: true });
    return undefined;
  }, [open]);

  // گرفتن پیشنهادها با تاخیر کوتاه (debounce) تا با هر حرف درخواست نرود
  useEffect(() => {
    if (!open || !canSearch) {
      setResults([]);
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(() => {
      axios
        .get("/api/products", { params: { keyword: q, pageSize: MAX_SUGGESTIONS, page: 1 } })
        .then(({ data }) => {
          if (cancelled) return;
          setResults(data.products || []);
          setSearchedTerm(q);
        })
        .catch(() => {
          if (cancelled) return;
          setResults([]);
          setSearchedTerm(q);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, q, canSearch]);

  const submitHandler = (e) => {
    e.preventDefault();
    if (!q) return;
    navigate(`/products?keyword=${encodeURIComponent(q)}`);
    onClose();
  };

  const noResults = canSearch && searchedTerm === q && !loading && results.length === 0;

  return (
    <div className={`mobile-search-layer ${open ? "open" : ""}`}>
      <div className="mobile-search-backdrop" onClick={onClose} />
      <div className="mobile-search-panel" role="dialog" aria-modal="true" aria-label="جستجوی محصول">
        <form className="mobile-search-form" onSubmit={submitHandler} role="search">
          <SearchIcon className="mobile-search-icon" />
          <input
            ref={inputRef}
            type="search"
            className="neu-input"
            placeholder="جستجوی موبایل، کنسول، لوازم جانبی..."
            aria-label="جستجوی محصول"
            autoComplete="off"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
          <button type="button" className="neu-btn icon-btn" onClick={onClose} aria-label="بستن جستجو">
            <CloseIcon />
          </button>
        </form>

        <div className="mobile-search-results" aria-live="polite">
          {!canSearch ? (
            <p className="mobile-search-hint">حداقل ۴ حرف از نام محصول را بنویس تا پیشنهادها نمایش داده شوند.</p>
          ) : (
            <>
              {loading && results.length === 0 && <p className="mobile-search-hint">در حال جستجو…</p>}

              {results.length > 0 && (
                <>
                  <ul className="suggest-list">
                    {results.map((p) => (
                      <li key={p._id}>
                        <Link to={`/product/${p._id}`} className="suggest-item" onClick={onClose}>
                          <img src={p.image} alt="" />
                          <span className="suggest-info">
                            <span className="suggest-name">{p.name}</span>
                            <PriceTag price={p.price} finalPrice={p.finalPrice} discount={p.discount} />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link to={`/products?keyword=${encodeURIComponent(q)}`} className="suggest-all" onClick={onClose}>
                    مشاهده همه نتایج برای «{q}»
                  </Link>
                </>
              )}

              {noResults && <p className="mobile-search-hint">نتیجه‌ای برای «{q}» پیدا نشد.</p>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default MobileSearch;
