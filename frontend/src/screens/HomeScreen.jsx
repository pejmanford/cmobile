import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import HeroSlider from "../components/HeroSlider";
import ProductCarousel from "../components/ProductCarousel";
import Product from "../components/Product";
import Loader from "../components/Loader";
import Message from "../components/Message";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { CATEGORY_IMAGES, getErrorMessage } from "../utils/format";

const perks = [
  { title: "ارسال سریع", text: "ارسال رایگان بالای ۵ میلیون تومان" },
  { title: "ضمانت اصالت", text: "تمام کالاها اورجینال و گارانتی‌دار" },
  { title: "پرداخت امن", text: "پرداخت آنلاین یا در محل" },
  { title: "پشتیبانی", text: "پاسخگویی به سوالات خرید شما" },
];

function Section({ title, to, products }) {
  if (!products || products.length === 0) return null;
  return (
    <section className="home-section">
      <div className="section-head">
        <h2 className="h4 m-0">{title}</h2>
        {to && (
          <Link to={to} className="neu-btn">
            مشاهده همه
          </Link>
        )}
      </div>
      <div className="row g-4">
        {products.map((p) => (
          <div key={p._id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
            <Product product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

function HomeScreen() {
  useDocumentTitle("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const [featured, newest, sale, top, filters] = await Promise.all([
          axios.get("/api/products", { params: { featured: true, pageSize: 4 } }),
          axios.get("/api/products", { params: { sort: "newest", pageSize: 4 } }),
          axios.get("/api/products", { params: { onSale: true, sort: "discount", pageSize: 4 } }),
          axios.get("/api/products/top"),
          axios.get("/api/products/filters"),
        ]);
        if (!ignore) {
          setData({
            featured: featured.data.products,
            newest: newest.data.products,
            sale: sale.data.products,
            top: top.data,
            categories: filters.data.categories,
          });
        }
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <HeroSlider />

      <div className="perks">
        {perks.map((p) => (
          <div key={p.title} className="perk neu-inset">
            <strong>{p.title}</strong>
            <span>{p.text}</span>
          </div>
        ))}
      </div>

      {error ? (
        <Message variant="danger">{error}</Message>
      ) : !data ? (
        <Loader />
      ) : (
        <>
          <section className="home-section">
            <h2 className="h4 mb-3">دسته‌بندی محصولات</h2>
            <div className="category-tiles">
              {data.categories.map((c) => (
                <Link
                  key={c.name}
                  to={`/products?category=${encodeURIComponent(c.name)}`}
                  className="category-tile neu-raised"
                >
                  <img src={CATEGORY_IMAGES[c.name] || "/images/accessory.svg"} alt="" />
                  <strong>{c.name}</strong>
                </Link>
              ))}
            </div>
          </section>

          <Section title="تخفیف‌های ویژه" to="/products?onSale=true&sort=discount" products={data.sale} />
          <Section title="محصولات منتخب" to="/products" products={data.featured} />
          <Section title="جدیدترین محصولات" to="/products?sort=newest" products={data.newest} />

          {/* کاروسل محصولات پربامتیاز */}
          <section className="home-section">
            <div className="section-head">
              <h2 className="h4 m-0">بهترین‌ها از نگاه کاربران</h2>
              <Link to="/products?sort=rating" className="neu-btn">
                مشاهده همه
              </Link>
            </div>
            <ProductCarousel products={data.top} />
          </section>
        </>
      )}
    </>
  );
}

export default HomeScreen;
