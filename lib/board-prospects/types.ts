export const prospectPriorities = {
  opening: "افتتاح أو توسّع معلن",
  fit: "ملاءمة تشغيلية",
  verify: "فرصة تحتاج تأهيلًا",
} as const;

export type ProspectPriority = keyof typeof prospectPriorities;

export type ProspectContact = {
  label: string;
  href: string;
};

export type Prospect = {
  rank: number;
  name: string;
  cities: readonly string[];
  segment: string;
  priority: ProspectPriority;
  reason: string;
  nextStep: string;
  source: string;
  contacts: readonly ProspectContact[];
};

export const prospectsReviewedOn = "2026-12-02";
