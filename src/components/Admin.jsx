import { useEffect, useState } from "react";
import {
  getNews,
  addNews,
  updateNews,
  deleteNews,
  getRegistrations,
  updateRegistration,
  deleteRegistration,
  uploadMedia,
  logout,
} from "./templates/api";
import { Media, isVideo } from "./templates/NewsBlocks";
import { btn, ghost, panel } from "./Ui";

const statuses = {
  new: "جدید",
  called: "تماس گرفته شد",
  enrolled: "ثبت نام شد",
};
const tones = {
  new: "border-[#FFCC00] text-[#FFCC00]",
  called: "border-sky-400 text-sky-300",
  enrolled: "border-emerald-400 text-emerald-300",
};
const bars = {
  new: "bg-[#FFCC00]",
  called: "bg-sky-400",
  enrolled: "bg-emerald-400",
};
const types = { story: "استوری", featured: "خبر ویژه", card: "کارت" };
// Most items allowed per type (keep in sync with LIMITS in server/routes/news.js)
const MAX = { story: 10, featured: 5, card: 5 };
const tabs = { overview: "پیشخوان", regs: "پیش ثبت نام‌ها", news: "اخبار" };
const empty = { type: "story", title: "", body: "", image: "" };
const field =
  "w-full rounded-xl border-2 border-[#384197] bg-[#0c134f] p-3 outline-0 focus:border-[#FFCC00]";
const fa = (n) => n.toLocaleString("fa-IR");

function StatusSelect({ reg, disabled, onChange }) {
  return (
    <select
      aria-label={`وضعیت ${reg.name}`}
      value={reg.status}
      disabled={disabled}
      onChange={(e) => onChange(reg, e.target.value)}
      className={`cursor-pointer rounded-full border-2 bg-[#0c134f] px-3 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-white ${tones[reg.status] || "border-[#384197]"}`}
    >
      {Object.entries(statuses).map(([k, v]) => (
        <option key={k} value={k} className="text-white">
          {v}
        </option>
      ))}
    </select>
  );
}

// Only shown once the request has been followed up
function DeleteButton({ reg, disabled, onDelete }) {
  if (reg.status !== "called" && reg.status !== "enrolled") return null;
  return (
    <button
      onClick={() => onDelete(reg)}
      disabled={disabled}
      aria-label={`حذف درخواست ${reg.name}`}
      className="cursor-pointer rounded-xl border-2 border-red-400 px-4 py-2 text-sm font-bold text-red-400 disabled:opacity-50"
    >
      حذف
    </button>
  );
}

function Phone({ number }) {
  return (
    <a
      href={`tel:${number}`}
      dir="ltr"
      className="inline-block underline underline-offset-4"
    >
      {number}
    </a>
  );
}

export default function Admin() {
  const [tab, setTab] = useState("overview");
  const [regs, setRegs] = useState([]);
  const [news, setNews] = useState([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [draft, setDraft] = useState(empty);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const fail = () => setError("ارتباط با سرور ممکن نشد.");

  useEffect(() => {
    getRegistrations().then(setRegs).catch(fail);
    getNews().then(setNews).catch(fail);
  }, []);

  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      if (e.status === 409)
        setError("ظرفیت این بخش پر است. ابتدا یکی از موارد قبلی را حذف کنید.");
      else fail();
    } finally {
      setBusy(false);
    }
  };

  const setStatus = (reg, status) =>
    run(async () => {
      const saved = await updateRegistration({ ...reg, status });
      setRegs((list) => list.map((r) => (r.id === saved.id ? saved : r)));
    });

  const removeReg = (reg) => {
    if (!window.confirm(`درخواست ${reg.name} حذف شود؟`)) return;
    run(async () => {
      await deleteRegistration(reg.id);
      setRegs((list) => list.filter((r) => r.id !== reg.id));
    });
  };

  const newsCount = (type) => news.filter((n) => n.type === type).length;
  const editingType = news.find((n) => n.id === draft.id)?.type;
  const blocked =
    newsCount(draft.type) >= MAX[draft.type] && editingType !== draft.type;

  const save = (e) => {
    e.preventDefault();
    if (blocked) return;
    if (draft.type === "card" && isVideo(draft.image)) {
      setError("برای کارت فقط عکس انتخاب کنید.");
      return;
    }
    // Keep only the fields this type uses
    const item = {
      ...draft,
      body: draft.type === "card" ? draft.body : "",
      image: draft.type === "featured" ? "" : draft.image,
    };
    run(async () => {
      if (item.id) {
        const saved = await updateNews(item);
        setNews((list) => list.map((n) => (n.id === saved.id ? saved : n)));
      } else {
        const saved = await addNews(item);
        setNews((list) => [saved, ...list]);
      }
      setDraft(empty);
    });
  };

  const upload = async (e) => {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    await run(async () => {
      const { url } = await uploadMedia(file);
      setDraft((current) => ({ ...current, image: url }));
    });
    input.value = "";
  };

  const signOut = () =>
    run(async () => {
      await logout();
      window.location.assign("/Login");
    });

  const edit = (item) => {
    setDraft(item);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = (id) => {
    if (!window.confirm("این خبر حذف شود؟")) return;
    run(async () => {
      await deleteNews(id);
      setNews((list) => list.filter((n) => n.id !== id));
      if (draft.id === id) setDraft(empty);
    });
  };

  const count = (key) => regs.filter((r) => r.status === key).length;
  const openRegs = (key) => {
    setFilter(key);
    setQuery("");
    setTab("regs");
  };
  const waiting = regs.filter((r) => r.status === "new");
  const shown = regs.filter(
    (r) =>
      (filter === "all" || r.status === filter) &&
      `${r.name} ${r.number} ${r.nationalCode}`.includes(query.trim()),
  );

  return (
    <div dir="rtl" className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Bottom bar on phones, sidebar on laptops */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-1 border-t border-[#384197] bg-[#192167] p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:gap-2 lg:border-t-0 lg:border-l lg:p-4">
        <p className="hidden p-3 pb-6 text-2xl font-bold text-[#FFCC00] lg:block">
          مدیریت فرتاک
        </p>
        {Object.entries(tabs).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            aria-current={tab === key ? "page" : undefined}
            className={`cursor-pointer rounded-xl px-2 py-3 text-sm font-bold lg:px-4 lg:text-right lg:text-base ${tab === key ? "bg-[#EB5B00]" : "hover:bg-[#0c134f]"}`}
          >
            {label}
          </button>
        ))}
      </nav>

      <main className="min-w-0 space-y-6 p-4 pb-28 lg:p-10">
        <header className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#FFCC00] lg:hidden">
              مدیریت فرتاک
            </p>
            <h1 className="text-2xl font-bold lg:text-4xl">{tabs[tab]}</h1>
          </div>
          <button
            onClick={signOut}
            className="cursor-pointer rounded-xl border-2 border-[#384197] px-4 py-2 font-bold"
          >
            خروج
          </button>
        </header>
        {error && (
          <p
            role="alert"
            className="rounded-xl border-2 border-red-400 p-3 text-red-300"
          >
            {error}
          </p>
        )}

        {tab === "overview" && (
          <>
            <section className={`${panel} space-y-5 p-5 lg:p-8`}>
              <p className="flex items-baseline gap-3">
                <span className="text-5xl font-bold lg:text-7xl">
                  {fa(regs.length)}
                </span>
                <span>پیش ثبت نام</span>
              </p>
              <div
                aria-hidden="true"
                className="flex h-3 overflow-hidden rounded-full bg-[#0c134f]"
              >
                {Object.keys(statuses).map((key) => (
                  <div
                    key={key}
                    className={bars[key]}
                    style={{ flexGrow: count(key) }}
                  />
                ))}
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {Object.entries(statuses).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => openRegs(key)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border-2 p-4 font-bold ${tones[key]}`}
                  >
                    <span>{label}</span>
                    <span className="text-2xl">{fa(count(key))}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className={`${panel} p-5 lg:p-8`}>
              <h2 className="text-xl font-bold">منتظر تماس</h2>
              <ul>
                {waiting.slice(0, 5).map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-3 border-b border-[#384197] py-4 last:border-0"
                  >
                    <div>
                      <p className="font-bold">{r.name}</p>
                      <Phone number={r.number} />
                    </div>
                    <StatusSelect
                      reg={r}
                      disabled={busy}
                      onChange={setStatus}
                    />
                  </li>
                ))}
              </ul>
              {!waiting.length && <p className="pt-4">کسی منتظر تماس نیست.</p>}
              {waiting.length > 5 && (
                <button
                  onClick={() => openRegs("new")}
                  className="mt-3 cursor-pointer font-bold text-[#FFCC00]"
                >
                  نمایش همه
                </button>
              )}
            </section>
          </>
        )}

        {tab === "regs" && (
          <>
            <div className="space-y-3 lg:flex lg:items-center lg:justify-between lg:gap-4 lg:space-y-0">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجو با نام، تلفن یا کد ملی"
                className={`${field} lg:max-w-sm`}
              />
              <div className="flex gap-2 overflow-x-auto pb-1">
                {Object.entries({ all: "همه", ...statuses }).map(([k, v]) => (
                  <button
                    key={k}
                    onClick={() => setFilter(k)}
                    aria-pressed={filter === k}
                    className={`shrink-0 cursor-pointer rounded-full border-2 px-4 py-2 text-sm font-bold ${filter === k ? "border-[#FFCC00] bg-[#FFCC00] text-[#0c134f]" : "border-[#384197]"}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Phones: cards */}
            <ul className="space-y-3 lg:hidden">
              {shown.map((r) => (
                <li key={r.id} className={`${panel} space-y-3 p-4`}>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-lg font-bold">{r.name}</p>
                    <StatusSelect
                      reg={r}
                      disabled={busy}
                      onChange={setStatus}
                    />
                  </div>
                  <Phone number={r.number} />
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                    <dt className="text-[#FFCC00]">مقطع</dt>
                    <dd>{r.level}</dd>
                    <dt className="text-[#FFCC00]">کد ملی</dt>
                    <dd>{r.nationalCode}</dd>
                    <dt className="text-[#FFCC00]">آدرس</dt>
                    <dd className="wrap-anywhere">{r.address}</dd>
                  </dl>
                  <DeleteButton reg={r} disabled={busy} onDelete={removeReg} />
                </li>
              ))}
            </ul>

            {/* Laptops: table */}
            <div className={`${panel} hidden overflow-x-auto p-4 lg:block`}>
              <table className="w-full text-right">
                <thead className="text-sm text-[#FFCC00]">
                  <tr>
                    {[
                      "نام",
                      "تلفن",
                      "مقطع",
                      "کد ملی",
                      "آدرس",
                      "وضعیت",
                      "عملیات",
                    ].map((h) => (
                      <th key={h} className="p-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r) => (
                    <tr
                      key={r.id}
                      className="border-t border-[#384197] hover:bg-[#0c134f]"
                    >
                      <td className="p-3 font-bold">{r.name}</td>
                      <td className="p-3">
                        <Phone number={r.number} />
                      </td>
                      <td className="p-3">{r.level}</td>
                      <td className="p-3">{r.nationalCode}</td>
                      <td className="p-3 wrap-anywhere">{r.address}</td>
                      <td className="p-3">
                        <StatusSelect
                          reg={r}
                          disabled={busy}
                          onChange={setStatus}
                        />
                      </td>
                      <td className="p-3">
                        <DeleteButton
                          reg={r}
                          disabled={busy}
                          onDelete={removeReg}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!shown.length && (
              <p className="p-6 text-center">موردی پیدا نشد.</p>
            )}
          </>
        )}

        {tab === "news" && (
          <div className="grid items-start gap-6 lg:grid-cols-[22rem_1fr]">
            <form
              onSubmit={save}
              className={`${panel} space-y-4 p-5 lg:sticky lg:top-6`}
            >
              <h2 className="text-xl font-bold">
                {draft.id ? "ویرایش خبر" : "خبر جدید"}
              </h2>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(types).map(([k, v]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={draft.type === k}
                    onClick={() => setDraft({ ...draft, type: k })}
                    className={`cursor-pointer rounded-xl border-2 py-2 text-sm font-bold ${draft.type === k ? "border-[#FFCC00] bg-[#FFCC00] text-[#0c134f]" : "border-[#384197]"}`}
                  >
                    {v} {fa(newsCount(k))}/{fa(MAX[k])}
                  </button>
                ))}
              </div>
              {blocked && (
                <p
                  role="alert"
                  className="rounded-xl border-2 border-[#FFCC00] p-3 text-sm text-[#FFCC00]"
                >
                  ظرفیت «{types[draft.type]}» پر است ({fa(MAX[draft.type])}{" "}
                  مورد). برای افزودن مورد جدید، ابتدا یکی را حذف کنید.
                </p>
              )}
              <input
                required={draft.type !== "story"}
                aria-label="عنوان"
                placeholder={
                  draft.type === "story"
                    ? "زیرنویس (اختیاری)"
                    : draft.type === "featured"
                      ? "متن خبر ویژه"
                      : "عنوان"
                }
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className={field}
              />
              {draft.type === "card" && (
                <textarea
                  required
                  rows="6"
                  aria-label="توضیحات کامل"
                  placeholder="توضیحات کامل"
                  value={draft.body}
                  onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                  className={field}
                />
              )}
              {draft.type !== "featured" && (
                <>
                  <label className="block space-y-2 text-sm font-bold">
                    <span>
                      {draft.type === "story"
                        ? "انتخاب عکس یا ویدیو"
                        : "انتخاب عکس"}
                    </span>
                    <input
                      type="file"
                      accept={
                        draft.type === "story"
                          ? "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/ogg,video/quicktime"
                          : "image/jpeg,image/png,image/webp,image/gif"
                      }
                      disabled={busy}
                      onChange={upload}
                      className={field}
                    />
                  </label>
                  <input
                    required
                    type="text"
                    dir="ltr"
                    aria-label="media link"
                    placeholder="یا لینک فایل را وارد کنید"
                    value={draft.image || ""}
                    onChange={(e) =>
                      setDraft({ ...draft, image: e.target.value })
                    }
                    className={field}
                  />
                  {draft.image && (
                    <Media
                      src={draft.image}
                      className="h-40 w-full rounded-xl object-cover"
                    />
                  )}
                </>
              )}
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={busy || blocked}
                  className={`${btn} disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  {draft.id ? "ذخیره" : "انتشار"}
                </button>
                {draft.id && (
                  <button
                    type="button"
                    onClick={() => setDraft(empty)}
                    className={ghost}
                  >
                    انصراف
                  </button>
                )}
              </div>
            </form>

            <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
              {news.map((n) => (
                <li
                  key={n.id}
                  className={`${panel} flex flex-col overflow-hidden`}
                >
                  {n.image && (
                    <Media src={n.image} className="h-36 w-full object-cover" />
                  )}
                  <div className="flex-1 space-y-1 p-4">
                    <p className="text-sm text-[#FFCC00]">{types[n.type]}</p>
                    <p className="font-bold">{n.title || "بدون عنوان"}</p>
                  </div>
                  <div className="grid grid-cols-2 border-t border-[#384197]">
                    <button
                      onClick={() => edit(n)}
                      className="cursor-pointer py-3 hover:bg-[#0c134f]"
                    >
                      ویرایش
                    </button>
                    <button
                      onClick={() => remove(n.id)}
                      disabled={busy}
                      className="cursor-pointer border-r border-[#384197] py-3 text-red-400 hover:bg-[#0c134f]"
                    >
                      حذف
                    </button>
                  </div>
                </li>
              ))}
              {!news.length && <li>هنوز خبری منتشر نشده است.</li>}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}
