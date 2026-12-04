import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";
import AdminNav from "../../components/AdminNav";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { showToast } from "../../slices/uiSlice";
import { formatDate, getErrorMessage } from "../../utils/format";

function UserListScreen() {
  useDocumentTitle("مدیریت کاربران");
  const dispatch = useDispatch();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let ignore = false;
    axios
      .get("/api/users")
      .then(({ data }) => !ignore && setUsers(data))
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [reload]);

  const deleteUser = async (user) => {
    if (!window.confirm(`کاربر «${user.firstName} ${user.lastName}» حذف شود؟`)) return;
    try {
      await axios.delete(`/api/users/${user._id}`);
      dispatch(showToast({ type: "info", message: "کاربر حذف شد" }));
      setReload((n) => n + 1);
    } catch (err) {
      dispatch(showToast({ type: "danger", message: getErrorMessage(err) }));
    }
  };

  return (
    <>
      <h1 className="h3 mb-3">مدیریت کاربران</h1>
      <AdminNav />

      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : (
        <div className="table-wrap neu-raised">
          <table className="data-table">
            <thead>
              <tr>
                <th>نام</th>
                <th>ایمیل</th>
                <th>تلفن</th>
                <th>عضویت</th>
                <th>نقش</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td data-label="نام">
                    {u.firstName} {u.lastName}
                  </td>
                  <td data-label="ایمیل" dir="ltr">
                    {u.email}
                  </td>
                  <td data-label="تلفن">{u.phone}</td>
                  <td data-label="عضویت">{formatDate(u.createdAt)}</td>
                  <td data-label="نقش">
                    <span className={`status-badge ${u.isAdmin ? "info" : ""}`}>{u.isAdmin ? "مدیر" : "کاربر"}</span>
                  </td>
                  <td className="row-actions">
                    <Link to={`/admin/user/${u._id}/edit`} className="neu-btn">
                      ویرایش
                    </Link>
                    <button type="button" className="neu-btn danger-text" disabled={u.isAdmin} onClick={() => deleteUser(u)}>
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default UserListScreen;
