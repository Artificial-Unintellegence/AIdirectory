import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Nav } from "@/components/nav"
import { Footer } from "@/components/footer"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "FreeAI Directory — Open-Source Models & Free Tokens",
  description:
    "Discover free open-source AI models and providers giving free API tokens. Auto-discovered daily by our crawler.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <Nav />
        <main className="min-h-screen pt-28">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
