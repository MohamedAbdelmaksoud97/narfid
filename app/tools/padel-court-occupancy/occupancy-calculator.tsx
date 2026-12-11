"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const periods = [
  { key: "peak", label: "الذروة" },
  { key: "offPeak", label: "خارج الذروة" },
] as const;
const fields = [
  { key: "scheduled", label: "ساعات التشغيل المجدولة" },
  { key: "closed", label: "ساعات الإغلاق (اختياري)" },
  { key: "booked", label: "ساعات الحجوزات المؤكدة" },
] as const;
type Period = (typeof periods)[number]["key"];
type HourField = (typeof fields)[number]["key"];
type Hours = Record<HourField, string>;

const emptyHours: Hours = { scheduled: "", closed: "", booked: "" };
const numberFormat = new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 2 });
const percentFormat = new Intl.NumberFormat("ar-SA", { style: "percent", maximumFractionDigits: 1 });

// Keep comparisons and subtraction exact for decimal hour inputs.
function hundredths(raw: string) {
  const value = raw.trim().replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16))
    .replace("٫", ".");
  return /^\d{1,5}(\.\d{1,2})?$/.test(value) ? Math.round(Number(value) * 100) : null;
}

function calculate(hours: Hours) {
  const scheduled = hundredths(hours.scheduled);
  const closed = hours.closed.trim() ? hundredths(hours.closed) : 0;
  const booked = hundredths(hours.booked);
  const errors: Partial<Record<HourField, string>> = {};
  for (const { key } of fields) {
    if (hours[key].trim() && hundredths(hours[key]) === null) {
      errors[key] = "أدخل من صفر إلى ٩٩٩٩٩٫٩٩ ساعة، بمنزلتين عشريتين كحد أقصى.";
    }
  }
  if (scheduled === null || closed === null || booked === null) return { errors };

  const available = scheduled - closed;
  if (available < 0) errors.closed = "ساعات الإغلاق تتجاوز ساعات التشغيل المجدولة.";
  else if (booked > available) errors.booked = "ساعات الحجوزات تتجاوز الساعات المتاحة بعد خصم الإغلاق.";

  return { errors, result: available >= booked ? { available, booked } : undefined };
}

export function OccupancyCalculator() {
  const [hours, setHours] = useState<Record<Period, Hours>>({ peak: emptyHours, offPeak: emptyHours });
  const peak = calculate(hours.peak);
  const offPeak = calculate(hours.offPeak);
  const total = peak.result && offPeak.result && {
    available: peak.result.available + offPeak.result.available,
    booked: peak.result.booked + offPeak.result.booked,
  };
  const results = { peak, offPeak };

  return (
    <Card className="max-w-4xl">
      <CardHeader>
        <CardTitle>ساعات الملعب</CardTitle>
        <CardDescription>
          استخدم الساعات العشرية، مثل ١٫٥ لساعة ونصف. اترك الإغلاق فارغًا إذا لم توجد صيانة أو فترات توقف.
          يمكنك إدخال صفر للفترة التي لا يعمل فيها الملعب. تتم الحسابات على جهازك.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <FieldGroup className="sm:grid sm:grid-cols-2 sm:gap-6">
          {periods.map(({ key, label }) => (
            <FieldSet key={key}>
              <FieldLegend>{label}</FieldLegend>
              <FieldGroup>
                {fields.map(({ key: field, label: fieldLabel }) => {
                  const id = `${key}-${field}`;
                  const error = results[key].errors[field];
                  return (
                    <Field key={field} data-invalid={Boolean(error)}>
                      <FieldLabel htmlFor={id}>{fieldLabel}</FieldLabel>
                      <Input
                        id={id}
                        inputMode="decimal"
                        autoComplete="off"
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? `${id}-error` : undefined}
                        value={hours[key][field]}
                        onChange={({ target: { value } }) => setHours((previous) => ({
                          ...previous,
                          [key]: { ...previous[key], [field]: value },
                        }))}
                      />
                      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
                    </Field>
                  );
                })}
              </FieldGroup>
            </FieldSet>
          ))}
        </FieldGroup>
        <section aria-labelledby="occupancy-results">
          <h2 id="occupancy-results">نسب الإشغال</h2>
          <dl aria-live="polite" className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "الذروة", result: peak.result },
              { label: "خارج الذروة", result: offPeak.result },
              { label: "الإجمالي", result: total },
            ].map(({ label, result }) => (
              <div key={label} className="flex flex-col gap-1">
                <dt className="font-medium">{label}</dt>
                <dd>
                  {result ? (
                    result.available > 0 ? (
                      <>
                        <strong className="block text-2xl tabular-nums">{percentFormat.format(result.booked / result.available)}</strong>
                        <span className="text-sm text-muted-foreground">
                          {numberFormat.format((result.available - result.booked) / 100)} ساعة بلا حجز من {numberFormat.format(result.available / 100)} متاحة
                        </span>
                      </>
                    ) : "لا توجد ساعات متاحة"
                  ) : "أكمل الساعات لحساب النسبة"}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </CardContent>
    </Card>
  );
}
