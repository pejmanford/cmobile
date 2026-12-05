// لوگوی سایت: حالت پیش‌فرض افقی است (نشان و نوشته کنار هم)؛ با stacked نشان بالای نوشته می‌رود
function Logo({ stacked = false, className = "" }) {
  if (stacked) {
    return <img className={`logo-stacked ${className}`} src="/images/logo.png" alt="Cmobile" width={170} height={120} />;
  }

  return (
    <span className={`logo ${className}`} dir="ltr">
      <img src="/images/logo-emblem.png" alt="" width={68} height={44} />
      <img src="/images/logo-wordmark.png" alt="Cmobile" width={86} height={18} />
    </span>
  );
}

export default Logo;
