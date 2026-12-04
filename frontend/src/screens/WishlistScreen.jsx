import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import Product from "../components/Product";
import Loader from "../components/Loader";
import Message from "../components/Message";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { getErrorMessage } from "../utils/format";

function WishlistScreen() {
  useDocumentTitle("علاقه‌مندی‌ها");
  const { userInfo } = useSelector((state) => state.auth);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // لیست از سرور گرفته می‌شود؛ هنگام حذف یک مورد، از همین لیست هم محو می‌شود
  useEffect(() => {
    let ignore = false;
    axios
      .get("/api/users/wishlist")
      .then(({ data }) => !ignore && setProducts(data))
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, []);

  const visible = products.filter((p) => userInfo.wishlist.includes(p._id));

  return (
    <>
      <h1 className="h3 mb-4">علاقه‌مندی‌ها</h1>

      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : visible.length === 0 ? (
        <Message>
          لیست علاقه‌مندی‌های شما خالی است. با زدن روی قلب هر محصول آن را اینجا ذخیره کنید.{" "}
          <Link to="/products">مشاهده محصولات</Link>
        </Message>
      ) : (
        <div className="row g-4">
          {visible.map((p) => (
            <div key={p._id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
              <Product product={p} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default WishlistScreen;
