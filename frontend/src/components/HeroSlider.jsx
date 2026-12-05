import { Link } from "react-router-dom";
import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";
import useSlider from "../hooks/useSlider";

const slides = [
  {
    title: "دنیای پلی استیشن در Cmobile",
    text: "کنسول، دسته و بازی‌های اورجینال با ضمانت اصالت و ارسال سریع.",
    cta: "مشاهده کنسول‌ها",
    to: "/products?category=" + encodeURIComponent("کنسول بازی"),
    image: "/images/hero/playstation.jpg",
  },
  {
    title: "جدیدترین گوشی‌های موبایل",
    text: "از میان‌رده‌های اقتصادی تا پرچمدارها؛ با قیمت رقابتی و گارانتی معتبر.",
    cta: "مشاهده موبایل‌ها",
    to: "/products?category=" + encodeURIComponent("موبایل"),
    image: "/images/hero/phones.jpg",
  },
  {
    title: "تخفیف‌های ویژه لوازم جانبی",
    text: "هدست، شارژر، پاوربانک و تجهیزات گیمینگ با تخفیف.",
    cta: "مشاهده تخفیف‌ها",
    to: "/products?onSale=true",
    image: "/images/hero/accessories.jpg",
  },
];

// اسلایدر بنر صفحه اصلی؛ با نگه‌داشتن ماوس یا فوکوس متوقف می‌شود
function HeroSlider() {
  const { index, go, pauseHandlers } = useSlider(slides.length);
  const slide = slides[index];

  return (
    <section className="hero-slider neu-raised" aria-roledescription="carousel" aria-label="پیشنهادهای ویژه" {...pauseHandlers}>
      <div className="hero-slide" key={index} aria-live="polite">
        <div className="hero-text">
          <h1>{slide.title}</h1>
          <p>{slide.text}</p>
          <Link to={slide.to} className="neu-btn neu-btn-primary">
            {slide.cta}
          </Link>
        </div>
        <div className="hero-image neu-inset">
          <img src={slide.image} alt="" width={1000} height={750} />
        </div>
      </div>

      <div className="hero-controls">
        <button type="button" className="neu-btn icon-btn" onClick={() => go(index - 1)} aria-label="اسلاید قبلی">
          <ChevronRightIcon />
        </button>
        <div className="hero-dots">
          {slides.map((s, i) => (
            <button
              key={s.title}
              type="button"
              className={`hero-dot ${i === index ? "on" : ""}`}
              onClick={() => go(i)}
              aria-label={`اسلاید ${i + 1}`}
              aria-current={i === index}
            />
          ))}
        </div>
        <button type="button" className="neu-btn icon-btn" onClick={() => go(index + 1)} aria-label="اسلاید بعدی">
          <ChevronLeftIcon />
        </button>
      </div>
    </section>
  );
}

export default HeroSlider;
