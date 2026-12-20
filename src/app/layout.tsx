import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource-variable/instrument-sans/wght.css";
import { ButtonLink } from "@/components/button";
import "@/styles/theme.scss";
import styles from "@/styles/ui.module.scss";

export const metadata: Metadata = {
  title: { default: "Open roles — Fieldwork Studio", template: "%s — Fieldwork Studio" },
  description: "Explore open roles at Fieldwork Studio, an independent UK digital agency.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB">
      <body>
        <a className={styles.skipLink} href="#main-content">
          Skip to content
        </a>
        <header className={styles.header}>
          <div className={styles.headerInner}>
            <Link className={styles.wordmark} href="/">
              <Image src="/fieldwork-logo.png" alt="" width={28} height={28} unoptimized />
              <span>Fieldwork Studio</span>
            </Link>
            <ButtonLink href="/jobs/new">Add job</ButtonLink>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
