// variant می‌تواند danger، success، warning یا خالی (اطلاع‌رسانی) باشد
function Message({ variant = "", children }) {
  return (
    <div className={`neu-message ${variant}`} role={variant === "danger" ? "alert" : "status"}>
      {children}
    </div>
  );
}

export default Message;
