// src/components/Navbar/Navbar.jsx
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../../assets/logo.png";

const links = [
  { to: "/", label: "صفحه اصلی" },
  { to: "/News", label: "اخبار" },
  { to: "/Contact", label: "ارتباط با ما" },
  { to: "/Aboutus", label: "درباره ما" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 1);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the drawer is open: lock page scroll, close on Escape or desktop width
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const desktop = window.matchMedia("(min-width: 1024px)");
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onResize = (e) => e.matches && setOpen(false);

    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);

  return (
    <>
      {/* Mobile top bar */}
      <div
        dir="rtl"
        className={`lg:hidden fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between px-4 text-white transition-colors duration-300 ${
          scrolled ? "bg-[#0b103c] border-b border-[#1a2378] shadow-lg" : ""
        }`}
      >
        <Link to="/">
          <img src={logo} alt="صفحه اصلی" className="h-11 w-auto" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="باز کردن منو"
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-[10px]"
        >
          <span className="h-0.5 w-6 rounded bg-current" />
          <span className="h-0.5 w-6 rounded bg-current" />
          <span className="h-0.5 w-6 rounded bg-current" />
        </button>
      </div>

      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={`lg:hidden fixed inset-0 z-60 bg-black/60 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Side drawer (slides in from the right) */}
      <aside
        id="mobile-menu"
        dir="rtl"
        className={`lg:hidden fixed inset-y-0 right-0 z-70 flex w-72 max-w-[85%] flex-col overflow-y-auto border-l-3 border-[#1a2378] bg-[#0b103c] p-5 text-white transition-[translate,visibility] duration-300 ease-out motion-reduce:transition-none ${
          open ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <img src={logo} alt="" className="h-12 w-auto" />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="بستن منو"
            className="h-11 w-11 text-3xl leading-none"
          >
            ×
          </button>
        </div>

        <nav className="mt-6 flex flex-col">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              aria-current={pathname === l.to ? "page" : undefined}
              className={`border-b border-[#1a2378] py-4 font-bold ${
                pathname === l.to ? "text-[#FFCC00]" : ""
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <Link
          to="/Login"
          onClick={() => setOpen(false)}
          className="mt-auto shrink-0 rounded-[10px] bg-[#EB5B00] p-3 text-center font-bold"
        >
          ورود
        </Link>
      </aside>

      {/* Desktop navbar 1: only at the very top */}
      <div
        className={`hidden lg:block fixed inset-x-0 top-0 z-40 transition-opacity duration-300 ${
          scrolled ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <div className="grid grid-cols-[10%_70%_20%] p-3 items-center h-20">
          <img src={logo} alt="" />
          <div className="flex flex-row justify-around w-[60%] m-auto">
            {links.map((l) => (
              <Link key={l.to} to={l.to}>
                {l.label}
              </Link>
            ))}
          </div>
          <Link
            to="/Login"
            className="bg-[#EB5B00] p-3 pb-4 w-40 text-center rounded-[10px] mr-auto"
          >
            ورود
          </Link>
        </div>
      </div>

      {/* Desktop navbar 2: slides down from the top on scroll */}
      <div
        className={`hidden lg:block fixed inset-x-0 ${scrolled ? "top-3" : "top-0"} rounded-2xl w-[95%] mr-auto 
        ml-auto h-25 z-50 bg-[#0b103c] border-3 border-[#1a2378] text-white shadow-lg transition-transform duration-300 ease-out ${
          scrolled ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="grid grid-cols-[15%_70%_15%] px-3 items-center h-full">
          <img src={logo} alt="" className="w-[60%] mr-3" />

          <div className="flex flex-row justify-around w-[70%] m-auto text-sm">
            {links.map((l) => (
              <Link className="font-bold text-[15px]" key={l.to} to={l.to}>
                {l.label}
              </Link>
            ))}
          </div>

          <div className="flex w-full justify-center">
            <Link
              to="/Login"
              className="bg-[#EB5B00] p-3 pb-4 w-40 text-center rounded-[10px]"
            >
              ورود
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
