import { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import useGet from "../useGet.js";
import { useLanguage } from "../language.jsx";
import Footer from "./Footer.jsx";
const nav = [
  ["home", "/"],
  ["Breaking News", "/Breaking-News"],
  ["liveTv", "/live-tv"],
  ["shorts", "/shorts"],
  ["videos", "/videos"],
  ["images", "/images"],
  ["india", "/india"],
  ["world", "/world"],
  ["uttarPradesh", "/uttar-pradesh"],
  ["about", "/about"],
  ["contact", "/contact"],
  ["महाराजगंज", "/uttar-pradesh/maharajganj"],
  ...[
    "Politics",
    "Crime",
    "Business",
    "Sports",
    "Entertainment",
    "Technology",
  ].map((c) => [c, `/category/${c}`]),
];
export default function Layout({ children }) {
  const [open, setOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const { pathname } = useLocation();
  const { data = [] } = useGet("/api/news/breaking");
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 bg-white">
        <div className="px-4 py-2 flex items-center justify-between">
          <Link to="/" className="text-3xl font-extrabold text-navy">
            CT <span className="text-brand">News</span>
            <span className="block text-xs">
              CT NEWS: भारत की नज़र, दुनिया की खबर।
            </span>
          </Link>
          <div className="hidden sm:flex items-center gap-3">
            <span className="text-sm">
              {new Date().toLocaleDateString(
                language === "hi" ? "hi-IN" : "en-IN",
                { dateStyle: "full" },
              )}
            </span>
            <div className="rounded border p-1 text-sm">
              <button
                onClick={() => setLanguage("hi")}
                className={`px-2 ${language === "hi" ? "bg-navy text-white" : ""}`}
              >
                हिंदी
              </button>
              <button
                onClick={() => setLanguage("en")}
                className={`px-2 ${language === "en" ? "bg-navy text-white" : ""}`}
              >
                EN
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setLanguage(language === "hi" ? "en" : "hi")}
              className="rounded border px-2 py-1 text-xs font-bold"
            >
              {language === "hi" ? "EN" : "हिंदी"}
            </button>
            <button
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <Menu />
            </button>
          </div>
        </div>
        <nav
          className={`bg-navy text-white ${open ? "block" : "hidden"} md:flex flex-wrap justify-center`}
        >
          {nav.map(([label, to]) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `block px-3 py-2 font-semibold transition-all duration-200 hover:scale-105 hover:bg-brand hover:text-white focus-visible:bg-brand focus-visible:outline-none ${isActive ? "bg-brand" : ""}`
              }
            >
              {t(label)}
            </NavLink>
          ))}
        </nav>
        {data.length > 0 && (
          <div className="flex border-b-2 border-brand">
            <strong className="bg-brand text-white px-3 py-1 shrink-0 z-10">
              {t("breaking").replace(/\s*\((DEMO|डेमो)\)/, "")}
            </strong>
            <div className="wrap overflow-hidden flex-1">
              <div className="ticker py-1">
                {[...data, ...data].map((n, i) => (
                  <Link
                    key={i}
                    to={`/news/${n.slug}`}
                    className="px-8 whitespace-nowrap"
                  >
                    {n.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>
      {t("demo") && (
        <p className="text-center text-sm bg-amber-100 py-1">{t("demo")}</p>
      )}
      <main className="mx-auto w-full max-w-7xl flex-1 p-4">{children}</main>
      <Footer />
    </div>
  );
}
