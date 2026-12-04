import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";
import AdminNav from "../../components/AdminNav";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { showToast } from "../../slices/uiSlice";
import { getErrorMessage } from "../../utils/format";

// مشخصات فنی در یک textarea نوشته می‌شود: هر خط به شکل «کلید: مقدار»
const specsToText = (specs) => specs.map((s) => `${s.key}: ${s.value}`).join("\n");
const textToSpecs = (text) =>
  text
    .split("\n")
    .map((line) => {
      const i = line.indexOf(":");
      return i === -1 ? null : { key: line.slice(0, i).trim(), value: line.slice(i + 1).trim() };
    })
    .filter((s) => s && s.key && s.value);

function ProductEditScreen() {
  const { id } = useParams();
  const isNew = id === "new";
  useDocumentTitle(isNew ? "محصول جدید" : "ویرایش محصول");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [form, setForm] = useState({
    name: "",
    brand: "",
    category: "",
    price: "",
    discount: "0",
    countInStock: "",
    image: "",
    description: "",
    specsText: "",
    isFeatured: false,
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    axios
      .get("/api/products/filters")
      .then(({ data }) => setCategories(data.categories.map((c) => c.name)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isNew) return undefined;
    let ignore = false;
    axios
      .get(`/api/products/${id}`)
      .then(({ data }) => {
        if (ignore) return;
        setForm({
          name: data.name,
          brand: data.brand,
          category: data.category,
          price: String(data.price),
          discount: String(data.discount || 0),
          countInStock: String(data.countInStock),
          image: data.image,
          description: data.description,
          specsText: specsToText(data.specs || []),
          isFeatured: data.isFeatured,
        });
      })
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [id, isNew]);

  const uploadHandler = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    setUploading(true);
    setError("");
    try {
      const { data } = await axios.post("/api/upload", formData);
      update("image", data.image);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.image) {
      setError("لطفاً تصویر محصول را آپلود کنید یا آدرس تصویر را وارد کنید");
      return;
    }

    const payload = {
      name: form.name,
      brand: form.brand,
      category: form.category,
      price: Number(form.price),
      discount: Number(form.discount) || 0,
      countInStock: Number(form.countInStock),
      image: form.image,
      description: form.description,
      specs: textToSpecs(form.specsText),
      isFeatured: form.isFeatured,
    };

    setSaving(true);
    try {
      if (isNew) await axios.post("/api/products", payload);
      else await axios.put(`/api/products/${id}`, payload);
      dispatch(showToast({ type: "success", message: isNew ? "محصول ساخته شد" : "تغییرات ذخیره شد" }));
      navigate("/admin/products");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <h1 className="h3 mb-3">{isNew ? "محصول جدید" : "ویرایش محصول"}</h1>
      <AdminNav />

      {loading ? (
        <Loader />
      ) : (
        <form onSubmit={submitHandler} className="detail-section neu-raised mt-0">
          {error && (
            <div className="mb-3">
              <Message variant="danger">{error}</Message>
            </div>
          )}

          <div className="row">
            <div className="col-md-8 form-group">
              <label htmlFor="name" className="neu-label">
                نام محصول
              </label>
              <input id="name" className="neu-input" required value={form.name} onChange={(e) => update("name", e.target.value)} />
            </div>
            <div className="col-md-4 form-group">
              <label htmlFor="brand" className="neu-label">
                برند
              </label>
              <input id="brand" className="neu-input" required value={form.brand} onChange={(e) => update("brand", e.target.value)} />
            </div>
            <div className="col-md-4 form-group">
              <label htmlFor="category" className="neu-label">
                دسته‌بندی
              </label>
              <input
                id="category"
                className="neu-input"
                list="category-list"
                required
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
              />
              <datalist id="category-list">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <div className="col-md-4 form-group">
              <label htmlFor="price" className="neu-label">
                قیمت (تومان)
              </label>
              <input
                id="price"
                type="number"
                min="0"
                className="neu-input"
                required
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
              />
            </div>
            <div className="col-md-2 form-group">
              <label htmlFor="discount" className="neu-label">
                تخفیف ٪
              </label>
              <input
                id="discount"
                type="number"
                min="0"
                max="90"
                className="neu-input"
                value={form.discount}
                onChange={(e) => update("discount", e.target.value)}
              />
            </div>
            <div className="col-md-2 form-group">
              <label htmlFor="stock" className="neu-label">
                موجودی
              </label>
              <input
                id="stock"
                type="number"
                min="0"
                className="neu-input"
                required
                value={form.countInStock}
                onChange={(e) => update("countInStock", e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="image" className="neu-label">
              تصویر محصول
            </label>
            <div className="image-edit">
              {form.image && <img src={form.image} alt="پیش‌نمایش" className="thumb large" />}
              <div className="flex-grow-1">
                <input id="image" dir="ltr" className="neu-input mb-2" placeholder="/uploads/... یا /images/..." value={form.image} onChange={(e) => update("image", e.target.value)} />
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadHandler} aria-label="آپلود تصویر" />
                {uploading && <small className="d-block muted-text">در حال آپلود...</small>}
                <small className="d-block muted-text">JPG، PNG یا WEBP، حداکثر ۳ مگابایت</small>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description" className="neu-label">
              توضیحات
            </label>
            <textarea
              id="description"
              rows="4"
              className="neu-input"
              required
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="specs" className="neu-label">
              مشخصات فنی (هر خط: «عنوان: مقدار»)
            </label>
            <textarea
              id="specs"
              rows="5"
              className="neu-input"
              placeholder={"حافظه داخلی: ۲۵۶ گیگابایت\nرم: ۸ گیگابایت"}
              value={form.specsText}
              onChange={(e) => update("specsText", e.target.value)}
            />
          </div>

          <label className="neu-check mb-4">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => update("isFeatured", e.target.checked)} />
            نمایش در محصولات منتخب صفحه اصلی
          </label>

          <div className="d-flex gap-2">
            <button type="submit" className="neu-btn neu-btn-primary" disabled={saving || uploading}>
              {saving ? "در حال ذخیره..." : "ذخیره"}
            </button>
            <Link to="/admin/products" className="neu-btn">
              انصراف
            </Link>
          </div>
        </form>
      )}
    </>
  );
}

export default ProductEditScreen;
