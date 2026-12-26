import { Link } from "react-router-dom";
import { useLanguage } from "../language.jsx";
import { mediaUrl } from "../mediaUrl.js";
export default function Card({ n, small, big }) {
  const { language } = useLanguage();
  return (
    <Link
      to={`/news/${n.slug}`}
      className={`group border-b pb-3 hover:text-brand ${small ? "flex gap-3" : "block"}`}
    >
      <div
        className={
          small
            ? "w-20 h-16 shrink-0 overflow-hidden"
            : "w-full aspect-video overflow-hidden"
        }
      >
        {n.featuredImage ? (
          <img
            src={mediaUrl(n.featuredImage)}
            alt={n.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gray-100 text-sm text-gray-500">
            CT News
          </div>
        )}
      </div>
      <div>
        <h3
          className={`font-semibold leading-snug ${big ? "text-3xl" : small ? "" : "text-xl"}`}
        >
          {n.title}
        </h3>
        {big && <p>{n.summary}</p>}
        <p className="text-sm text-gray-500">
          {n.category},{" "}
          {new Date(n.publishedAt).toLocaleDateString(
            language === "hi" ? "hi-IN" : "en-IN",
          )}
          {!small && `, ${n.author}`}
        </p>
      </div>
    </Link>
  );
}
