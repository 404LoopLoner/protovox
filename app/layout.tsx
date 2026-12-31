import "./style.css";
import "@fontsource-variable/space-grotesk";
import Script from "next/script";
import { names, base } from "./routes";
export const metadata = {
  metadataBase: new URL(base),
  description:
    "Explore robotics kits, student projects, workshops and prototype development with ProtoVox in India.",
};
function Logo() {
  return (
    <a href="/" className="logo">
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden>
        <path fill="#258aff" d="M1 4h24l-4 7H13l9 16-4 7z" />
        <path fill="#174ada" d="M28 4h8L24 25l-4-7z" />
      </svg>
      PROTOVOX
    </a>
  );
}
const links = Object.keys(names).slice(0, -1);
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Script src="/pv-cursor.js" strategy="afterInteractive" />
        <header>
          <nav className="wrap">
            <Logo />
            {["kits", "advanced", "connect", "lab"].map(
              (k) => (
                <a className="desktop" key={k} href={"/" + k}>
                  {names[k]}
                </a>
              ),
            )}
            <details className="menu">
              <summary>Explore ⌄</summary>
              <div>
                {links.map((k) => (
                  <a key={k} href={"/" + k}>
                    {names[k]}
                  </a>
                ))}
              </div>
            </details>
            <a className="btn outline" href="/portal">
              Student Portal
            </a>
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <div className="wrap grid gap-8 sm:grid-cols-3">
            <div>
              <Logo />
              <p>From Idea to Prototype.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {links.map((k) => (
                <a key={k} href={"/" + k}>
                  {names[k]}
                </a>
              ))}
            </div>
            <div>
              <a href="mailto:protovox.tech@gmail.com">
                protovox.tech@gmail.com
              </a>
              <br />
              <a href="tel:+917025096158">+91 70250 96158</a>
              <p>© ProtoVox · India</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
