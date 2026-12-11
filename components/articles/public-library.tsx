import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowUpLeft, BookOpen } from "lucide-react";
import { publicClient } from "@/lib/articles/server";
import { safeMedia } from "@/lib/articles/validation";
import { PublicArticleHeader } from "@/components/articles/public-header";
import { RefreshOnReturn } from "@/components/articles/refresh-on-return";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { type Publication } from "@/lib/articles/types";
import { buttonVariants } from "@/components/ui/button";
import { imageSrcSet, imageVariant } from "@/lib/articles/media";
import { PublicFooter } from "@/components/public/public-page";
import { publicationDate } from "@/lib/articles/dates";
import { absoluteUrl, structuredJson } from "@/lib/seo";
export async function PublicArticleLibrary({ page }: { page: number }) {
  const size = 12;
  const supabase = await publicClient();
  const { data, error, count } = await supabase
    .from("article_publications")
    .select(
      "id,title,slug,excerpt,cover_image_url,cover_image_alt,cover_image_width,cover_image_height,tags,author_name,published_at",
      { count: "exact" },
    )
    .order("published_at", { ascending: false })
    .range((page - 1) * size, page * size - 1);
  if (error) throw new Error("Article library unavailable");
  if (page > Math.max(1, Math.ceil((count ?? 0) / size)))
    redirect(`/articles?page=${Math.max(1, Math.ceil((count ?? 0) / size))}`);
  const articles = data as Publication[];
  const libraryUrl = absoluteUrl(page > 1 ? `/articles?page=${page}` : "/articles");
  // Describe this visible page, using the same published-only rows as the cards.
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": libraryUrl,
    url: libraryUrl,
    name: `مقالات إدارة المؤسسات الرياضية${page > 1 ? ` — صفحة ${page}` : ""}`,
    inLanguage: "ar-SA",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: article.title,
        url: absoluteUrl(`/articles/${encodeURIComponent(article.slug)}`),
      })),
    },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredJson(schema) }}
      />
      <PublicArticleHeader />
      <RefreshOnReturn />
      <main className="articles-public container">
        <header className="articles-public-intro">
          <span className="section-kicker">من فريق نرفد</span>
          <h1>
            معرفة تدعم
            <br />
            <span>خطوتك القادمة.</span>
          </h1>
          <p>
            عن التقنية، وإدارة المؤسسات الرياضية، وما يساعد فريقك على العمل
            بصورة أفضل.
          </p>
          {page === 1 && (
            <Link className="article-read-link" href="/tools/padel-court-occupancy">
              حاسبة نسبة إشغال ملاعب البادل <ArrowUpLeft aria-hidden="true" />
            </Link>
          )}
        </header>
        {articles.length ? (
          <div className="articles-public-grid">
            {articles.map((article) => (
              <Link
                href={`/articles/${encodeURIComponent(article.slug)}`}
                key={article.id}
                className="article-public-card"
              >
                {safeMedia(article.cover_image_url) ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={imageVariant(article.cover_image_url, 640)}
                    srcSet={imageSrcSet(article.cover_image_url)}
                    sizes="(max-width: 600px) calc(100vw - 40px), (max-width: 1000px) 45vw, 380px"
                    width={article.cover_image_width ?? undefined}
                    height={article.cover_image_height ?? undefined}
                    alt={article.cover_image_alt}
                    loading="lazy"
                  />
                ) : (
                  <div className="article-public-card-placeholder">
                    <BookOpen />
                  </div>
                )}
                <div>
                  <span>
                    {publicationDate(article.published_at)}
                  </span>
                  <h2>{article.title}</h2>
                  <p>{article.excerpt}</p>
                  <span className="article-read-link">
                    قراءة المقال <ArrowUpLeft />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <BookOpen />
              </EmptyMedia>
              <EmptyTitle>مقالاتنا في الطريق.</EmptyTitle>
              <EmptyDescription>
                سنشارك هنا خبراتنا وأفكارنا مع مجتمع المؤسسات الرياضية.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Link href="/">اكتشف نرفد</Link>
            </EmptyContent>
          </Empty>
        )}
        {(count ?? 0) > size && (
          <nav className="article-pagination" aria-label="صفحات المقالات">
            {page > 1 && (
              <Link
                href={page === 2 ? "/articles" : `/articles?page=${page - 1}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                السابق
              </Link>
            )}
            <span>صفحة {page}</span>
            {page * size < (count ?? 0) && (
              <Link
                href={`/articles?page=${page + 1}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                التالي
              </Link>
            )}
          </nav>
        )}
      </main>
      <PublicFooter />
    </>
  );
}
