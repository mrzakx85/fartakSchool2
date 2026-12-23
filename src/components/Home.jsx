import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import bottomBoxImg from "../assets/bottomBoxImg.webp";
import cardImg from "../assets/designImg3.webp";
import Navbar from "./templates/Navbar";
import { getNews } from "./templates/api";
import NewsBlocks from "./templates/NewsBlocks";
import { wrap, h2, btn, ghost, panel } from "./Ui";

const cards = [
  [
    "⚡",
    "عملکرد سریع",
    "صفحات در کمتر از یک ثانیه بارگذاری می‌شوند تا بازدیدکنندگان منتظر نمانند.",
  ],
  [
    "📱",
    "سازگار با موبایل",
    "روی گوشی، تبلت و رایانه به‌خوبی نمایش داده می‌شود و کار می‌کند.",
  ],
  [
    "🔒",
    "امنیت پیش‌فرض",
    "اطلاعات شما با رمزنگاری مدرن و بهترین روش‌ها محافظت می‌شود.",
  ],
  ["🎨", "طراحی اختصاصی", "ظاهری هماهنگ با برند شما، نه یک قالب تکراری."],
  [
    "🛠️",
    "نگهداری آسان",
    "با ابزارهای ساده و مرتب، به‌روزرسانی‌ها چند دقیقه طول می‌کشد، نه چند روز.",
  ],
  [
    "💬",
    "پشتیبانی واقعی",
    "هر زمان به کمک نیاز داشتید، با یک انسان واقعی صحبت کنید.",
  ],
];
const grades = ["اول", "دوم", "سوم", "چهارم", "پنجم", "ششم"];
const heights = ["h-16", "h-24", "h-32", "h-40", "h-48", "h-56"];
const values = [
  "توجه به تفاوت‌های فردی هر دانش‌آموز",
  "یادگیری مهارت‌های زندگی",
  "ارتباط شفاف و مستمر با خانواده‌ها",
];

export default function Home() {
  const [news, setNews] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    getNews()
      .then((data) => {
        setNews(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  return (
    <div>
      <Navbar />
      <main dir="rtl">
        <section className="relative isolate pt-24">
          <div className={`${wrap} grid items-end gap-12 lg:grid-cols-2`}>
            <div className="space-y-7 pb-8">
              <h1 className="text-4xl md:text-6xl font-bold leading-normal!">
                با فرتاک آینده در دست فرزندان شماست
              </h1>
              <p className="text-lg leading-9">
                در «فرتاک»، هر روز یک قدم تا فردا؛ جایی که کودک شما از کلاس اول
                تا ششم، با شادی یاد می‌گیرد، با اعتمادبه‌نفس رشد می‌کند و با
                پایه‌های محکم علم و اخلاق، برای ساختن آینده‌ای روشن آماده
                می‌شود. فرتاک، همراه مطمئن شما در مسیر بزرگ شدن فرزندتان.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/PreRegister" className={btn}>
                  پیش ثبت نام
                </Link>
                <Link to="/Aboutus" className={ghost}>
                  جزئیات بیشتر
                </Link>
              </div>
              <p className="font-bold text-[#FFCC00]">جزو 10 مدرسه برتر</p>
            </div>
            <ol
              className="flex items-end gap-2"
              aria-label="پایه‌های اول تا ششم"
            >
              {grades.map((g, i) => (
                <li
                  key={g}
                  className={`${heights[i]} flex-1 rounded-t-2xl pt-3 text-center font-bold ${i === 5 ? "bg-[#FFCC00] text-[#0c134f]" : "bg-[#EB5B00]"}`}
                >
                  {g}
                </li>
              ))}
            </ol>
          </div>
          <div className="bg-[#192167] border-t-4 border-[#FFCC00]">
            <ul
              className={`${wrap} grid gap-4 py-6 text-center md:grid-cols-3`}
            >
              {values.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${wrap} mt-28 grid gap-10 lg:grid-cols-[1fr_2fr]`}>
          <div className="space-y-6">
            <h2 className={h2}>ویژگی های فرتاک</h2>
            <img src={cardImg} alt="" className="w-full rounded-3xl" />
          </div>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {cards.map(([icon, title, text]) => (
              <li key={title} className="border-b border-[#384197] py-6">
                <h3 className="text-xl font-bold text-[#FFCC00]">
                  {icon} {title}
                </h3>
                <p className="mt-2 leading-7">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${wrap} mt-20 space-y-8`}>
          <h2 className={h2}>اخبار فرتاک</h2>
          {status === "loading" && <p>در حال بارگذاری...</p>}
          {status === "error" && (
            <p className="text-red-400">دریافت اخبار ممکن نشد.</p>
          )}
          {status === "ready" && news.length === 0 && (
            <p>هنوز خبری منتشر نشده است.</p>
          )}
          <NewsBlocks news={news} home />
          <Link to="/News" className={ghost}>
            همه اخبار
          </Link>
        </section>

        <section className={`${wrap} my-28`}>
          <div className={`${panel} grid overflow-hidden md:grid-cols-2`}>
            <div className="space-y-6 p-8 md:p-12">
              <h2 className={`${h2} text-[#FFCC00]`}>پیش ثبت نام</h2>
              <p className="leading-9">
                در صورتی که پیش ثبت نام را انجام دهید اسم شما به لیست اضافه
                می‌شود و بعد از شروع ثبت نام همکاران ما با شما تماس خواهند گرفت.
                اگر هنوز اطلاعات کافی درباره ما ندارید، می‌توانید از قسمت درباره
                ما بیشتر با ما آشنا شوید.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/PreRegister" className={btn}>
                  پیش ثبت نام
                </Link>
                <Link to="/Aboutus" className={ghost}>
                  درباره ما
                </Link>
              </div>
            </div>
            <img
              src={bottomBoxImg}
              alt=""
              className="hidden md:block h-full min-h-64 w-full object-cover"
            />
          </div>
        </section>
      </main>
    </div>
  );
}
