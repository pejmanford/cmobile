import { faNumber } from "../utils/format";

// نمایش ستاره‌های امتیاز: لایه خاکستری + لایه طلایی که عرضش به نسبت امتیاز است
function Rating({ value = 0, text }) {
  const percent = Math.max(0, Math.min(100, (value / 5) * 100));

  return (
    <span className="rating">
      <span className="rating-stars" role="img" aria-label={`امتیاز ${faNumber(value)} از ۵`}>
        ★★★★★
        <span className="rating-fill" style={{ width: `${percent}%` }} aria-hidden="true">
          ★★★★★
        </span>
      </span>
      {text && <span>{text}</span>}
    </span>
  );
}

export default Rating;
