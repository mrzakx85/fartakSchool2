import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faInstagram,
  faTelegram,
  faWhatsapp,
} from "@fortawesome/free-brands-svg-icons";
import { faEnvelope, faHeadphones } from "@fortawesome/free-solid-svg-icons";
import Navbar from "./templates/Navbar";

const contacts = [
  { icon: faInstagram, color: "text-pink-500", text: "Fartak_School" },
  { icon: faTelegram, color: "text-blue-400", text: "FartakSchool" },
  { icon: faWhatsapp, color: "text-green-400", text: "09123456789" },
  {
    icon: faEnvelope,
    color: "text-white",
    text: "fartakschool@gmial.com",
    highlight: true,
  },
  {
    icon: faHeadphones,
    color: "text-white",
    text: "09123456789",
    highlight: true,
  },
  {
    icon: faHeadphones,
    color: "text-white",
    text: "09123456789",
    highlight: true,
  },
];

export default function Contact() {
  return (
    <div>
      <Navbar />
      <main dir="rtl" className="px-4 pb-10">
        <div className="mx-auto mt-24 flex max-w-2xl flex-col items-center gap-4 text-center lg:mt-30">
          <h1 className="text-3xl font-bold md:text-[45px]">ارتباط با ما</h1>
          <p className="text-base leading-8 md:text-[19px] md:leading-10">
            سؤال یا مشکلی دارید؟ پیام خود را بنویسید. تیم پشتیبانی ما هر روز
            آماده پاسخ به شماست.
          </p>
        </div>

        <ul className="mx-auto mt-10 grid w-full gap-6 rounded-3xl bg-[#192167] p-5 sm:grid-cols-2 md:w-[90%] lg:grid-cols-3 lg:gap-10">
          {contacts.map((c, i) => (
            <li
              key={i}
              className={`flex min-w-0 items-center gap-3 text-base md:text-lg xl:text-[20px] lg:justify-center ${
                c.highlight ? "text-[#FFCC00]" : ""
              }`}
            >
              <FontAwesomeIcon
                className={`w-8 shrink-0 text-3xl ${c.color}`}
                icon={c.icon}
              />
              <span dir="ltr" className="min-w-0 wrap-anywhere">
                {c.text}
              </span>
            </li>
          ))}
        </ul>

        <div className="mx-auto mt-10 w-[60%] rounded-3xl bg-[#192167] p-0.5" />

        <div className="mx-auto mt-10 grid w-full gap-4 rounded-3xl bg-[#EB5B00] p-5 text-center font-bold leading-8 text-[#0c134f] md:w-[90%] md:grid-cols-2 md:gap-10">
          <p>موقعیت مکانی : تبریز ، خیابان باغشمال ، یاغچیان ، باشگاه تختی</p>
          <p>ساعات کاری : همه روزه ، ۹ صبح تا ۹ شب</p>
        </div>
      </main>
    </div>
  );
}
