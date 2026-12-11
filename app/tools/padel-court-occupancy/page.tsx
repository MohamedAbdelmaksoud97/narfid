import Link from "next/link";
import { ContactCta, PublicPage } from "@/components/public/public-page";
import { absoluteUrl, pageMetadata, structuredJson } from "@/lib/seo";
import { OccupancyCalculator } from "./occupancy-calculator";

const path = "/tools/padel-court-occupancy";
const title = "حاسبة نسبة إشغال ملاعب البادل";
const description =
  "احسب إشغال ملعب البادل في الذروة وخارجها. أدخل ساعات التشغيل والإغلاق والحجوزات لتحصل على النسب والساعات المتبقية دون تسجيل.";

export const metadata = pageMetadata(title, description, path);

export default function PadelCourtOccupancyPage() {
  return (
    <PublicPage title={title} description={description} path={path} kicker="أدوات نرفد">
      <p className="public-lead">
        نسبة الإشغال هي ساعات الحجوزات المؤكدة مقسومة على ساعات التشغيل بعد
        خصم الإغلاق. احسب الذروة وخارجها لملعب واحد خلال المدة نفسها، مثل أسبوع.
      </p>
      <OccupancyCalculator />
      <section className="public-checklist">
        <h2>كيف تقرأ النتيجة؟</h2>
        <p>
          مثلًا، إذا كان جدول الذروة يتضمن ٢٠ ساعة وأُغلق الملعب ساعتين للصيانة،
          تتبقى ١٨ ساعة للحجز. إذا تأكد حجز ١٥ ساعة منها، يكون إشغال الذروة ٨٣٫٣٪
          وتتبقى ٣ ساعات بلا حجز. استبعد الحجوزات الملغاة واحسب كل ساعة مرة واحدة.
        </p>
        <p>
          إجمالي الإشغال يقسم مجموع ساعات الحجوزات على مجموع الساعات المتاحة.
          إذا ارتفعت نسبة الذروة وظلّت ساعات كثيرة متاحة خارجها، راجع مواعيد
          الحجز قبل تمديد ساعات التشغيل. يساعدك{" "}
          <Link href="/articles/padel-court-occupancy-report">
            دليل متابعة إشغال ملاعب البادل
          </Link>{" "}
          في إعداد تقرير أسبوعي لكل ملعب.
        </p>
        <p>
          راجع <Link href="/solutions/bookings">إدارة حجوزات الملاعب في نرفد</Link>{" "}
          إذا كنت تقيّم نظامًا يجمع جدول الملعب ومتابعة الحجوزات.
        </p>
      </section>
      <ContactCta title="تريد مراجعة دورة الحجز مع فريقك؟" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: structuredJson({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: title,
            url: absoluteUrl(path),
            description,
            inLanguage: "ar-SA",
            isAccessibleForFree: true,
          }),
        }}
      />
    </PublicPage>
  );
}
