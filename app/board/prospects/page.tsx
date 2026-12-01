import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ProspectsList } from "@/components/board/prospects-list";
import { buttonVariants } from "@/components/ui/button";
import { getBoardProspects } from "@/lib/board-prospects/data";
import { prospectsReviewedOn } from "@/lib/board-prospects/types";

export const metadata: Metadata = {
  title: "استهداف العملاء | إدارة نرفد",
  robots: { index: false, follow: false },
};

async function ProspectsWorkspace() {
  const prospects = await getBoardProspects();

  return (
    <main className="container mx-auto flex min-w-0 max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex max-w-2xl flex-col gap-2">
          <h1 className="text-2xl font-semibold">استهداف العملاء</h1>
          <p className="text-sm text-muted-foreground">
            ابدأ بالافتتاحات المعلنة. راجع حالة الافتتاح وطريقة التشغيل مع المنشأة
            قبل تسجيلها في مسار البيع. قنوات الأعمال منشورة، ويُراعى الإذن
            المناسب قبل أي متابعة تسويقية.
          </p>
          <p className="text-sm text-muted-foreground">
            آخر مراجعة للمصادر <time dateTime={prospectsReviewedOn}>٢ ديسمبر ٢٠٢٦</time>
          </p>
        </div>
        <Link
          href="/board/leads"
          className={buttonVariants({ variant: "outline" })}
        >
          العملاء المحتملون في CRM
        </Link>
      </header>
      <ProspectsList prospects={prospects} />
    </main>
  );
}

export default function BoardProspectsPage() {
  return (
    <Suspense fallback={<p role="status" className="p-6">جارٍ فتح قائمة الاستهداف…</p>}>
      <ProspectsWorkspace />
    </Suspense>
  );
}
