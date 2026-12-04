import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";
import AdminNav from "../../components/AdminNav";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import Pagination from "../../components/Pagination";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { showToast } from "../../slices/uiSlice";
import { faNumber, formatPrice, getErrorMessage } from "../../utils/format";

function ProductListScreen() {
  useDocumentTitle("مدیریت محصولات");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [result, setResult] = useState({ products: [], page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    axios
      .get("/api/products", { params: { page, keyword: search, pageSize: 10 } })
      .then(({ data }) => !ignore && setResult(data))
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [page, search, reload]);

  const deleteHandler = async (product) => {
    if (!window.confirm(`محصول «${product.name}» حذف شود؟`)) return;
    try {
      await axios.delete(`/api/products/${product._id}`);
      dispatch(showToast({ type: "info", message: "محصول حذف شد" }));
      setReload((n) => n + 1);
    } catch (err) {
      dispatch(showToast({ type: "danger", message: getErrorMessage(err) }));
    }
  };

  return (
    <>
      <h1 className="h3 mb-3">مدیریت محصولات</h1>
      <AdminNav />

      <div className="admin-toolbar">
        <form
          className="search-form"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setSearch(keyword.trim());
          }}
        >
          <input
            className="neu-input"
            placeholder="جستجوی نام محصول"
            aria-label="جستجوی محصول"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <button type="submit" className="neu-btn">
            جستجو
          </button>
        </form>
        <button type="button" className="neu-btn neu-btn-primary" onClick={() => navigate("/admin/product/new/edit")}>
          + محصول جدید
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : result.products.length === 0 ? (
        <Message>محصولی پیدا نشد.</Message>
      ) : (
        <>
          <div className="table-wrap neu-raised">
            <table className="data-table">
              <thead>
                <tr>
                  <th>تصویر</th>
                  <th>نام</th>
                  <th>دسته</th>
                  <th>قیمت نهایی</th>
                  <th>تخفیف</th>
                  <th>موجودی</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {result.products.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <img src={p.image} alt="" className="thumb" />
                    </td>
                    <td data-label="نام">
                      <Link to={`/product/${p._id}`}>{p.name}</Link>
                      {p.isFeatured && <span className="status-badge info ms-2">منتخب</span>}
                    </td>
                    <td data-label="دسته">{p.category}</td>
                    <td data-label="قیمت نهایی">{formatPrice(p.finalPrice)}</td>
                    <td data-label="تخفیف">{p.discount ? `${faNumber(p.discount)}٪` : "-"}</td>
                    <td data-label="موجودی">{faNumber(p.countInStock)}</td>
                    <td className="row-actions">
                      <Link to={`/admin/product/${p._id}/edit`} className="neu-btn">
                        ویرایش
                      </Link>
                      <button type="button" className="neu-btn danger-text" onClick={() => deleteHandler(p)}>
                        حذف
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={result.page} pages={result.pages} onChange={setPage} />
        </>
      )}
    </>
  );
}

export default ProductListScreen;
