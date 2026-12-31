import type { Metadata } from "next";
import type { ReactNode } from "react";
import SiteLayout, { siteMetadata } from "@/app/SiteLayout";
import { LANGUAGES } from "@/lib/languages";

type Params = { params: Promise<{ lang: string }> };

/** One set of pages per language is built ahead of time. Any other address is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return LANGUAGES.map(({ code }) => ({ lang: code }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return siteMetadata((await params).lang);
}

export default async function LanguageLayout({
  children,
  params,
}: Params & { children: ReactNode }) {
  return <SiteLayout langCode={(await params).lang}>{children}</SiteLayout>;
}
