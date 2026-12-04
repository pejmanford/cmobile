import { faNumber } from "../utils/format";

const steps = ["ورود", "آدرس تحویل", "روش پرداخت", "ثبت سفارش"];

// مراحل تسویه‌حساب؛ current شماره‌ی مرحله‌ی فعلی است (۱ تا ۴)
function CheckoutSteps({ current = 2 }) {
  return (
    <ol className="stepper checkout-steps neu-raised" aria-label="مراحل تسویه‌حساب">
      {steps.map((label, i) => {
        const n = i + 1;
        return (
          <li key={label} className={n < current ? "done" : n === current ? "active" : ""} aria-current={n === current ? "step" : undefined}>
            <span className="step-dot">{n < current ? "✓" : faNumber(n)}</span>
            <strong>{label}</strong>
          </li>
        );
      })}
    </ol>
  );
}

export default CheckoutSteps;
