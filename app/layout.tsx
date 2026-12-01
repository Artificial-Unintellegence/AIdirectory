import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Nav } from "@/components/nav"
import { Footer } from "@/components/footer"

const inter = Inter({ subsets: ["latin"] })

// Browsers restore the previous scroll position on reload. On a reload we
// switch restoration off and jump to the top instead.
const scrollToTopOnReload = `
(function () {
  try {
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (nav && nav.type === 'reload') {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      window.addEventListener('load', function () {
        var root = document.documentElement;
        var prev = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        window.scrollTo(0, 0);
        root.style.scrollBehavior = prev;
      });
    }
  } catch (e) {}
})();
`

export const metadata: Metadata = {
  title: "OpenModelHub — Free AI Models, Tokens & GPU Credits",
  description:
    "Discover free open-source AI models, free API tokens, GPU compute credits and hosted free models. Auto-discovered daily by our crawler.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <script dangerouslySetInnerHTML={{ __html: scrollToTopOnReload }} />
      </head>
      <body className={inter.className}>
        <Nav />
        <main className="min-h-screen pt-28">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
