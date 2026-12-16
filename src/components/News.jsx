import { useEffect, useState } from "react";
import Navbar from "./templates/Navbar";
import { getNews } from "./templates/api";
import NewsBlocks from "./templates/NewsBlocks";
import { wrap } from "./Ui";

export default function News() {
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
      <main dir="rtl" className={`${wrap} space-y-10 py-24`}>
        <h1 className="text-4xl font-bold">اخبار های روز</h1>

        {status === "loading" && <p>در حال بارگذاری...</p>}
        {status === "error" && (
          <p className="text-red-400">دریافت اخبار ممکن نشد.</p>
        )}
        {status === "ready" && news.length === 0 && (
          <p>هنوز خبری منتشر نشده است.</p>
        )}

        <NewsBlocks news={news} />
      </main>
    </div>
  );
}
