import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Crown Court Sentencing Calculator",
  description: "Prototype sentencing calculator for Crown Court judges",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="govuk-template">
      <body>
        {/* Skip link for keyboard accessibility */}
        <a
          href="#main-content"
          className="absolute left-[-9999px] top-0 z-50 bg-govuk-yellow text-govuk-black p-[15px] text-[16px] font-bold no-underline focus:left-0 focus:static focus:block"
        >
          Skip to main content
        </a>

        {/* GOV.UK header — blue background (June 2025 brand refresh) */}
        <header className="bg-govuk-blue" role="banner">
          <div className="max-w-[1020px] mx-auto px-[15px] sm:px-[30px]">
            <div className="flex items-center h-[60px]">
              <Link
                href="/"
                className="flex items-center text-govuk-white no-underline hover:no-underline focus:text-govuk-black focus:bg-govuk-yellow"
              >
                <span className="text-[24px] font-bold tracking-tight">
                  HMCTS
                </span>
              </Link>
            </div>
          </div>
        </header>

        {/* Service navigation */}
        <div className="border-b border-govuk-grey-2 bg-govuk-grey-3">
          <div className="max-w-[1020px] mx-auto px-[15px] sm:px-[30px]">
            <nav aria-label="Service" className="py-[10px]">
              <span className="text-[19px] font-bold text-govuk-black">
                Crown Court Sentencing Calculator
              </span>
            </nav>
          </div>
        </div>

        {/* Main content */}
        <main
          id="main-content"
          className="max-w-[1020px] mx-auto px-[15px] sm:px-[30px] py-[20px] sm:py-[40px]"
        >
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-govuk-grey-3 border-t border-govuk-grey-2 mt-[20px] sm:mt-[40px]">
          <div className="max-w-[1020px] mx-auto px-[15px] sm:px-[30px] py-[25px] sm:py-[40px]">
            <p className="text-[16px] text-govuk-grey-1">
              Prototype — not for operational use
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
