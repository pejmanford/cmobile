import { faNumber } from "../utils/format";

// صفحه‌بندی: ۱ ... ۴ ۵ ۶ ... ۱۰
function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;

  const numbers = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) numbers.push(i);
    else if (numbers[numbers.length - 1] !== "...") numbers.push("...");
  }

  return (
    <nav className="pagination-bar" aria-label="صفحه‌بندی">
      <button type="button" className="neu-btn" disabled={page === 1} onClick={() => onChange(page - 1)}>
        قبلی
      </button>
      {numbers.map((n, i) =>
        n === "..." ? (
          <span key={`dots-${i}`} className="pagination-dots">
            …
          </span>
        ) : (
          <button
            key={n}
            type="button"
            className={`neu-btn ${n === page ? "active" : ""}`}
            aria-current={n === page ? "page" : undefined}
            onClick={() => onChange(n)}
          >
            {faNumber(n)}
          </button>
        )
      )}
      <button type="button" className="neu-btn" disabled={page === pages} onClick={() => onChange(page + 1)}>
        بعدی
      </button>
    </nav>
  );
}

export default Pagination;
