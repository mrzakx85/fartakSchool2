import { useState } from "react";
import { Link } from "react-router-dom";
import topBgImg from "../assets/designImg4.webp";
import bottomImg1 from "../assets/img1.webp";
import bottomImg2 from "../assets/img2.webp";
import bottomImg3 from "../assets/img3.webp";
import bottomImg4 from "../assets/Img4.webp";
import bottomImg5 from "../assets/img5.webp";
import img1 from "../assets/featureInfoImg1.webp";
import img2 from "../assets/featureInfoImg2.webp";
import img3 from "../assets/featureInfoImg3.webp";
import img4 from "../assets/featureInfoImg4.webp";
import Navbar from "./templates/Navbar";
import { wrap, h2, btn, panel } from "./Ui";


const info =
  "در فرتاک فرزندان شما می‌توانند از آموزش‌های متعددی برخوردار باشند از جمله کلاس‌های زبان. شما می‌توانید به انتخاب خود و یا فرزندتان یکی از زبان‌های انگلیسی، آلمانی، فرانسوی، روسی و ایتالیایی را برای فرزندتان انتخاب کنید تا در گروه‌های کلاسی زبان مورد نظر خود قرار بگیرد. روند به این صورت است که بعد از انتخاب زبان مورد نظر، برنامه کلاسی فرزند شما بر اساس انتخاب‌های شما تنظیم می‌شود تا هر دانش‌آموز بتواند در کلاس‌هایی که به آن علاقه دارد حضور داشته باشد.";
// TODO: write separate text for tabs 2–4
const topics = [
  ["زبان انگلیسی", "یادگیری زبان در کنار فرتاک", img1],
  ["برنامه نویسی", "یادگیری برنامه نویسی در کنار فرتاک", img2],
  ["هنر و موسیقی", "یادگیری هنر و موسیقی در کنار فرتاک", img3],
  ["دروس مدرسه", "یادگیری دروس در کنار فرتاک", img4],
];
const whyUs = [
  ["کیفیت آموزش", "از تکنولوژی‌های مدرن برای آموزش استفاده می‌کنیم"],
  [
    "اساتید برتر",
    "اساتیدی داریم که برای رفتار مناسب با فرزند شما تعلیم دیده‌اند",
  ],
  [
    "سیستم آموزشی قوی",
    "سیستم آموزشی ما طوری طراحی شده که فرزند شما به راحت‌ترین شکل یاد بگیرد",
  ],
  ["پشتیبانی هر روز", "تیم ما هر روز آماده پاسخ به سؤالات شماست."],
];

const fartakArea = [
  { src: bottomImg1, style: "lg:col-start-1 lg:row-start-1" },
  { src: bottomImg2, style: "lg:col-start-4 lg:row-start-1" },
  { src: bottomImg3, style: "md:col-start-1 md:row-start-2" },
  { src: bottomImg4, style: "md:col-start-2 md:row-start-2 lg:col-start-4" },
  {
    src: bottomImg5,
    style:
      "md:col-span-2 md:row-span-2 md:col-start-3 md:row-start-1 lg:col-start-2",
  },
];

export default function Aboutus() {
  const [active, setActive] = useState(0);
  const [, title, picture] = topics[active];
  return (
    <div>
      <Navbar />
      <main dir="rtl">
        {/* Hero: on small screens the arched photo comes first */}
        <section
          className={`${wrap} grid items-center gap-8 pt-20 lg:min-h-screen lg:grid-cols-[3fr_2fr] lg:gap-16 lg:pt-24`}
        >
          <div className="space-y-5 text-center lg:space-y-6 lg:text-start">
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold leading-[1.6]!">
              زندگی فقط یک درس نیست، یک تجربه ماندگار است
            </h1>
            <p className="text-base leading-8 md:text-lg md:leading-10">
              سیستم ما با بهره‌گیری از روش‌های نوین، بازی‌های جذاب و فناوری‌های
              روز، محیطی شاد و پویا برای یادگیری فراهم کرده است
            </p>
            <ul className="space-y-2 border-r-4 border-[#EB5B00] pr-5 text-start font-bold text-[#FFCC00] lg:flex lg:flex-wrap lg:gap-3 lg:space-y-0 lg:border-r-0 lg:pr-0 lg:*:rounded-full lg:*:bg-[#192167] lg:*:px-5 lg:*:py-2">
              <li>تضمین موفقیت فرزندان شما</li>
              <li>تامین مکان مناسب برای پیشرفت</li>
              <li>استفاده از تکنولوژی‌های مدرن</li>
            </ul>
          </div>
          <img
            src={topBgImg}
            alt=""
            className="mx-auto aspect-4/5 w-full max-w-md rounded-t-full rounded-b-3xl object-cover max-lg:order-first md:aspect-square lg:aspect-auto lg:h-[75vh] lg:max-w-none"
          />
        </section>

        {/* Why us: 2×2 tiles on phones, rows from md up */}
        <section
          className={`${wrap} mt-16 grid gap-6 md:mt-5 md:grid-cols-[1fr_2fr] md:gap-10 lg:mt-24 lg:grid-cols-1`}
        >
          <h2 className="m-auto font-bold text-5xl md:text-8xl lg:text-6xl">
            چرا ما؟
          </h2>
          <dl className="grid grid-cols-2 gap-3 md:block lg:grid lg:grid-cols-4 lg:gap-4 lg:pb-10">
            {whyUs.map(([t, text]) => (
              <div
                key={t}
                className="flex flex-col gap-2 rounded-2xl bg-[#192167] p-4 md:grid md:grid-cols-[12rem_1fr] md:rounded-none md:border-t md:border-[#384197] md:bg-transparent md:px-0 md:py-6 lg:flex lg:min-h-52 lg:rounded-3xl lg:border-t-4 lg:border-[#FFCC00] lg:bg-[#192167] lg:p-6 lg:even:translate-y-10"
              >
                <dt className="text-base font-bold text-[#FFCC00] md:text-xl">
                  {t}
                </dt>
                <dd className="text-sm leading-7 md:text-base md:leading-8">
                  {text}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Topics: 2×2 buttons on phones, tabs from md up */}
        <section
          className={`${wrap} mt-16 md:mt-20 lg:grid lg:grid-cols-[14rem_1fr] lg:gap-4`}
        >
          <div className="mb-3 grid grid-cols-2 gap-2 md:mb-0 md:flex md:flex-wrap lg:flex-col lg:flex-nowrap">
            {topics.map(([name], i) => (
              <button
                key={name}
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className={`cursor-pointer rounded-xl px-3 py-3 font-bold md:rounded-b-none md:rounded-t-2xl md:px-6 lg:flex-1 lg:rounded-2xl lg:text-lg ${i === active ? "bg-[#FFCC00] text-[#0c134f]" : "bg-[#192167]"}`}
              >
                {name}
              </button>
            ))}
          </div>
          <div
            className={`${panel} md:rounded-tr-none! lg:rounded-tr-2xl! grid items-center gap-5 p-5 md:grid-cols-[3fr_2fr] md:gap-8 md:p-8`}
          >
            <div className="space-y-4 md:space-y-6">
              <h2 className="text-xl font-bold text-[#FFCC00] md:text-2xl">
                {title}
              </h2>
              <p className="leading-8 md:leading-10">{info}</p>
            </div>
            <img
              src={picture}
              alt=""
              className="mx-auto w-full max-w-60 max-md:order-first md:max-w-none"
            />
          </div>
        </section>

        {/* Gallery: swipeable on phones, grid from md up */}
        <section
          className={`${wrap} my-16 space-y-6 text-center md:my-28 md:space-y-8`}
        >
          <h2 className={h2}>آشنایی بهتر با محیط فرتاک</h2>
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 md:grid md:grid-cols-4 md:grid-rows-2 md:gap-4 lg:grid-rows-[14rem_14rem] md:overflow-visible md:pb-0">
            {fartakArea.map((i) => (
              <img
                key={i.src}
                src={i.src}
                alt=""
                className={`h-64 w-[80%] shrink-0 snap-center rounded-2xl object-cover md:h-full md:w-full md:shrink ${i.style}`}
              />
            ))}
          </div>
          <Link to="/News" className={btn}>
            مشاهده بیشتر
          </Link>
        </section>
      </main>
    </div>
  );
}
