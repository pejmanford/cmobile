import { useState } from "react";

// انتخاب امتیاز ۱ تا ۵ با ستاره (برای ثبت نظر)
function RatingInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const active = hover || value;

  return (
    <div className="rating-input" role="radiogroup" aria-label="امتیاز شما">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} ستاره`}
          className={`star-btn ${n <= active ? "on" : ""}`}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default RatingInput;
