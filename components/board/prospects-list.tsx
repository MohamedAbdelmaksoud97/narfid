"use client";

import { useState } from "react";
import { ArrowUpLeft, Download, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { csvCell } from "@/lib/crm/validation";
import {
  prospectPriorities,
  prospectsReviewedOn,
  type Prospect,
} from "@/lib/board-prospects/types";

const countFormat = new Intl.NumberFormat("ar-SA");

function normalizeSearch(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/\p{M}|ـ/gu, "").trim();
}

function downloadProspects(prospects: readonly Prospect[]) {
  const rows = [
    ["الترتيب", "المنشأة", "المدينة", "النشاط", "الأولوية", "سبب الاختيار",
      "مدخل العرض", "قنوات التواصل", "المصدر", "تاريخ المراجعة"],
    ...prospects.map((prospect) => [
      prospect.rank,
      prospect.name,
      prospect.cities.join("، "),
      prospect.segment,
      prospectPriorities[prospect.priority],
      prospect.reason,
      prospect.nextStep,
      prospect.contacts.map(({ label, href }) => label + " " + href).join(" | "),
      prospect.source,
      prospectsReviewedOn,
    ]),
  ];
  const csv = "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "narfid-prospects-" + prospectsReviewedOn + ".csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ProspectsList({ prospects }: { prospects: readonly Prospect[] }) {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [priority, setPriority] = useState("");
  const cities = [...new Set(prospects.flatMap((prospect) => prospect.cities))]
    .sort((a, b) => a.localeCompare(b, "ar"));
  const term = normalizeSearch(query);
  const filtered = prospects.filter((prospect) =>
    (!city || prospect.cities.includes(city)) &&
    (!priority || prospect.priority === priority) &&
    normalizeSearch([prospect.name, ...prospect.cities, prospect.segment].join(" ")).includes(term)
  );

  return (
    <section aria-label="قائمة منشآت مرشحة للبيع" className="flex min-w-0 flex-col gap-4">
      <FieldGroup className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <Field>
          <FieldLabel htmlFor="prospect-query">ابحث عن منشأة</FieldLabel>
          <Input id="prospect-query" type="search" value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="اسم المنشأة أو النشاط" />
        </Field>
        <Field>
          <FieldLabel htmlFor="prospect-city">المدينة</FieldLabel>
          <NativeSelect id="prospect-city" className="w-full" value={city}
            onChange={(event) => setCity(event.target.value)}>
            <NativeSelectOption value="">كل المدن</NativeSelectOption>
            {cities.map((option) => <NativeSelectOption key={option}>{option}</NativeSelectOption>)}
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor="prospect-priority">الأولوية</FieldLabel>
          <NativeSelect id="prospect-priority" className="w-full" value={priority}
            onChange={(event) => setPriority(event.target.value)}>
            <NativeSelectOption value="">كل الأولويات</NativeSelectOption>
            {Object.entries(prospectPriorities).map(([key, label]) =>
              <NativeSelectOption key={key} value={key}>{label}</NativeSelectOption>
            )}
          </NativeSelect>
        </Field>
      </FieldGroup>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-sm text-muted-foreground">
          {countFormat.format(filtered.length)} من {countFormat.format(prospects.length)} منشأة
        </p>
        <Button type="button" variant="outline" disabled={!filtered.length} onClick={() => downloadProspects(filtered)}>
          <Download data-icon="inline-start" />
          تنزيل النتائج CSV
        </Button>
      </div>

      {filtered.length ? (
        <ol className="grid min-w-0 gap-4 md:grid-cols-2">
          {filtered.map((prospect) => (
            <li key={prospect.rank} value={prospect.rank} className="min-w-0">
              <Card className="h-full">
                <CardHeader>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="text-sm text-muted-foreground" aria-label={"الترتيب " + countFormat.format(prospect.rank)}>
                      {countFormat.format(prospect.rank)}
                    </span>
                    <Badge variant={prospect.priority === "opening" ? "default" : "secondary"}>
                      {prospectPriorities[prospect.priority]}
                    </Badge>
                  </div>
                  <CardTitle as="h2" dir="auto" className="text-right">{prospect.name}</CardTitle>
                  <CardDescription>{prospect.cities.join("، ")} · {prospect.segment}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-2">
                  <p>{prospect.reason}</p>
                  <p className="text-muted-foreground">{prospect.nextStep}</p>
                </CardContent>
                <CardFooter className="flex flex-wrap gap-2">
                  {prospect.contacts.map(({ label, href }) => (
                    <a key={href} href={href}
                      target={href.startsWith("https:") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className={buttonVariants({ variant: "outline", size: "sm" })}>
                      {label}
                    </a>
                  ))}
                  <a href={prospect.source} target="_blank" rel="noopener noreferrer"
                    className={buttonVariants({ variant: "ghost", size: "sm" })}>
                    المصدر <ArrowUpLeft data-icon="inline-end" />
                  </a>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ol>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon"><Search aria-hidden="true" /></EmptyMedia>
            <EmptyTitle>لا توجد منشآت مطابقة</EmptyTitle>
            <EmptyDescription>جرّب اسمًا أقصر أو غيّر عوامل التصفية.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </section>
  );
}
