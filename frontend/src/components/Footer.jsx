import { Link } from "react-router-dom";
import useGet from "../useGet.js";

export default function Footer() {
  const year = new Date().getFullYear();
  const { data: settings } = useGet("/api/site");
  const social = settings?.social || {
    instagram: "https://www.instagram.com/ctnews",
    facebook: "https://www.facebook.com/ctnews",
    youtube: "https://www.youtube.com/@ctnews",
    x: "https://x.com/ctnews",
  };
  const links = [
    ["Instagram", social.instagram],
    ["Facebook", social.facebook],
    ["YouTube", social.youtube],
    ["X", social.x],
  ].filter(([, url]) => url);
  return (
    <footer className="mt-12 border-t bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-6 p-6 md:grid-cols-3">
        <div>
          <p className="text-xl font-extrabold">
            CT <span className="text-brand">News</span>
          </p>
          <p className="mt-2 max-w-md text-sm text-gray-300">
            Clear, factual, and responsible news from India and around the
            world.
          </p>
        </div>
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-start gap-x-5 gap-y-2"
        >
          <Link className="underline hover:text-brand" to="/about">
            About Us
          </Link>
          <Link className="underline hover:text-brand" to="/contact">
            Contact Us
          </Link>
          <Link className="underline hover:text-brand" to="/wp-admin/login">
            Admin Login
          </Link>
        </nav>
        <div>
          <p className="font-bold">Follow CT News</p>
          <div className="mt-2 flex flex-wrap gap-3">
            {links.map(([label, url]) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="rounded border border-white/40 px-3 py-1 text-sm hover:border-brand hover:text-brand"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/20 py-3 text-center text-sm text-gray-300">
        © {year} CT News. All rights reserved.
      </div>
    </footer>
  );
}
