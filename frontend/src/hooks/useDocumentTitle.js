import { useEffect } from "react";
import { APP_NAME, APP_TAGLINE } from "../constants";

// عنوان تب مرورگر را برای هر صفحه تنظیم می‌کند
function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${APP_NAME}` : `${APP_NAME} | ${APP_TAGLINE}`;
  }, [title]);
}

export default useDocumentTitle;
