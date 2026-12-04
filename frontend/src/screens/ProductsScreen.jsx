import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import Product from "../components/Product";
import Loader from "../components/Loader";
import Message from "../components/Message";
import Pagination from "../components/Pagination";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { faNumber, formatPrice, getErrorMessage } from "../utils/format";

const sortOptions = [
  { value: "newest", label: "جدیدترین" },
  { value: "price-asc", label: "ارزان‌ترین" },
  { value: "price-desc", label: "گران‌ترین" },
  { value: "rating", label: "بیشترین امتیاز" },
  { value: "popular", label: "پرنظرترین" },
  { value: "discount", label: "بیشترین تخفیف" },
];

function ProductsScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState({ products: [], page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ categories: [], brands: [], maxPrice: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const keyword = searchParams.get("keyword") || "";
  useDocumentTitle(keyword ? `جستجوی «${keyword}»` : "فروشگاه");
  const category = searchParams.get("category") || "";
  const brand = searchParams.get("brand") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const inStock = searchParams.get("inStock") === "true";
  const onSale = searchParams.get("onSale") === "true";
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page")) || 1;

  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);

  useEffect(() => {
    setMinInput(minPrice);
    setMaxInput(maxPrice);
  }, [minPrice, maxPrice]);

  // لیست دسته‌ها و برندها (یک بار)
  useEffect(() => {
    axios
      .get("/api/products/filters")
      .then(({ data }) => setFilters(data))
      .catch(() => {});
  }, []);

  // دریافت محصولات هر بار که آدرس (فیلترها) عوض شود
  const queryString = searchParams.toString();
  useEffect(() => {
    let ignore = false;

    const fetchProducts = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await axios.get(`/api/products?${queryString}`);
        if (!ignore) setResult(data);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      ignore = true;
    };
  }, [queryString]);

  // تغییر یک یا چند پارامتر آدرس؛ با هر تغییر فیلتر، صفحه به ۱ برمی‌گردد
  const setParams = (changes) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === "" || value === null || value === false || value === undefined) next.delete(key);
      else next.set(key, String(value));
    });
    if (!("page" in changes)) next.delete("page");
    setSearchParams(next);
  };

  const applyPrice = (e) => {
    e.preventDefault();
    setParams({ minPrice: minInput, maxPrice: maxInput });
  };

  const activeFilters = [
    keyword && { key: "keyword", label: `جستجو: ${keyword}` },
    category && { key: "category", label: category },
    brand && { key: "brand", label: brand },
    minPrice && { key: "minPrice", label: `از ${formatPrice(minPrice)}` },
    maxPrice && { key: "maxPrice", label: `تا ${formatPrice(maxPrice)}` },
    inStock && { key: "inStock", label: "فقط موجودها" },
    onSale && { key: "onSale", label: "فقط تخفیف‌دارها" },
  ].filter(Boolean);

  return (
    <div className="row g-4">
      <div className="col-lg-3">
        <button
          type="button"
          className="neu-btn w-100 d-lg-none mb-3"
          aria-expanded={showFilters}
          onClick={() => setShowFilters((v) => !v)}
        >
          {showFilters ? "بستن فیلترها" : "فیلترها"}
        </button>

        <aside className={`filter-panel neu-raised ${showFilters ? "open" : ""}`} aria-label="فیلتر محصولات">
          <h2 className="h6">دسته‌بندی</h2>
          <div className="filter-list">
            <button
              type="button"
              className={`filter-item ${category === "" ? "on" : ""}`}
              onClick={() => setParams({ category: "" })}
            >
              همه
            </button>
            {filters.categories.map((c) => (
              <button
                key={c.name}
                type="button"
                className={`filter-item ${category === c.name ? "on" : ""}`}
                onClick={() => setParams({ category: c.name })}
              >
                {c.name} <small>({faNumber(c.count)})</small>
              </button>
            ))}
          </div>

          <h2 className="h6 mt-4">برند</h2>
          <select className="neu-select" aria-label="برند" value={brand} onChange={(e) => setParams({ brand: e.target.value })}>
            <option value="">همه برندها</option>
            {filters.brands.map((b) => (
              <option key={b.name} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>

          <h2 className="h6 mt-4">محدوده قیمت (تومان)</h2>
          <form onSubmit={applyPrice} className="price-filter">
            <input
              type="number"
              min="0"
              className="neu-input"
              placeholder="از"
              aria-label="حداقل قیمت"
              value={minInput}
              onChange={(e) => setMinInput(e.target.value)}
            />
            <input
              type="number"
              min="0"
              className="neu-input"
              placeholder="تا"
              aria-label="حداکثر قیمت"
              value={maxInput}
              onChange={(e) => setMaxInput(e.target.value)}
            />
            <button type="submit" className="neu-btn w-100">
              اعمال قیمت
            </button>
          </form>

          <div className="check-list mt-4">
            <label className="neu-check">
              <input type="checkbox" checked={inStock} onChange={(e) => setParams({ inStock: e.target.checked })} />
              فقط کالاهای موجود
            </label>
            <label className="neu-check">
              <input type="checkbox" checked={onSale} onChange={(e) => setParams({ onSale: e.target.checked })} />
              فقط کالاهای تخفیف‌دار
            </label>
          </div>
        </aside>
      </div>

      <div className="col-lg-9">
        <div className="results-bar neu-inset">
          <span>
            {loading ? "در حال جستجو..." : `${faNumber(result.total)} محصول پیدا شد`}
          </span>
          <label className="sort-box">
            مرتب‌سازی:
            <select className="neu-select" value={sort} onChange={(e) => setParams({ sort: e.target.value })}>
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {activeFilters.length > 0 && (
          <div className="chips">
            {activeFilters.map((f) => (
              <button key={f.key} type="button" className="chip neu-raised" onClick={() => setParams({ [f.key]: "" })}>
                {f.label} ✕
              </button>
            ))}
            <button type="button" className="chip clear" onClick={() => setSearchParams({})}>
              پاک کردن همه
            </button>
          </div>
        )}

        {loading ? (
          <Loader />
        ) : error ? (
          <Message variant="danger">{error}</Message>
        ) : result.products.length === 0 ? (
          <Message>محصولی با این فیلترها پیدا نشد. فیلترها را تغییر دهید.</Message>
        ) : (
          <>
            <div className="row g-4">
              {result.products.map((p) => (
                <div key={p._id} className="col-12 col-sm-6 col-xl-4">
                  <Product product={p} />
                </div>
              ))}
            </div>
            <Pagination
              page={result.page}
              pages={result.pages}
              onChange={(n) => {
                setParams({ page: n });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default ProductsScreen;
