const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, BookOpen, ClipboardList, FlaskConical, HelpCircle,
  LineChart, Mail, MapPin, Scale, Search, Sparkles, Table2,
} from "lucide-react";
import { Image } from "@/components/ui/image";
import { useI18n } from "@/lib/i18n";

const HERO_IMG = "https://media.db.com/images/public/6ac6b644649b511b7dbb4b72/34fc182ff_generated_image.png";
const HOW_IMG = "https://media.db.com/images/public/6ac6b644649b511b7dbb4b72/dc47fdc06_generated_image.png";

/** A tiny scatter chart: each dot is one paper; the dashed line is the trend. */
function TinyChart({ t }) {
  const dots = [
    { x: 1000, y: 72 }, { x: 1100, y: 76 }, { x: 1200, y: 81 },
    { x: 1300, y: 85 }, { x: 1400, y: 88 }, { x: 1500, y: 91 }, { x: 1600, y: 94 },
  ];
  const w = 560, h = 260, pad = 46;
  const xs = dots.map((d) => d.x), ys = dots.map((d) => d.y);
  const xMin = Math.min(...xs) - 50, xMax = Math.max(...xs) + 50;
  const yMin = 60, yMax = 100;
  const sx = (x) => pad + ((x - xMin) / (xMax - xMin)) * (w - pad * 2);
  const sy = (y) => (h - pad) - ((y - yMin) / (yMax - yMin)) * (h - pad * 2);
  const yTicks = [60, 70, 80, 90, 100];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={t("simple.chartTitle")}>
      {yTicks.map((tk) => (
        <g key={tk}>
          <line x1={pad} y1={sy(tk)} x2={w - pad} y2={sy(tk)} stroke="hsl(var(--border))" strokeWidth={1} />
          <text x={pad - 8} y={sy(tk) + 3} textAnchor="end" fontSize={11} fill="hsl(var(--muted-foreground))">{tk}</text>
        </g>
      ))}
      <line x1={sx(1000)} y1={sy(74)} x2={sx(1600)} y2={sy(93)} stroke="hsl(var(--primary))" strokeWidth={2} strokeDasharray="5 5" opacity={0.7} />
      {dots.map((d, i) => (
        <circle key={i} cx={sx(d.x)} cy={sy(d.y)} r={6} fill="hsl(var(--primary))" stroke="hsl(var(--card))" strokeWidth={2} />
      ))}
      <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="hsl(var(--border))" strokeWidth={1} />
      <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="hsl(var(--border))" strokeWidth={1} />
      <text x={(w) / 2} y={h - 12} textAnchor="middle" fontSize={11} fill="hsl(var(--muted-foreground))">{t("simple.chartX")}</text>
      <text x={14} y={h / 2} textAnchor="middle" fontSize={11} fill="hsl(var(--muted-foreground))" transform={`rotate(-90 14 ${h / 2})`}>{t("simple.chartY")}</text>
    </svg>
  );
}

export default function SimpleGuide() {
  const { t } = useI18n();
  const navigate = useNavigate();

  const steps = [
    { icon: HelpCircle, title: t("simple.step1Title"), body: t("simple.step1Body") },
    { icon: Search, title: t("simple.step2Title"), body: t("simple.step2Body") },
    { icon: ClipboardList, title: t("simple.step3Title"), body: t("simple.step3Body") },
  ];
  const reportItems = [
    { icon: Sparkles, key: "summary" }, { icon: BookOpen, key: "literature" },
    { icon: Table2, key: "comparison" }, { icon: LineChart, key: "trends" },
    { icon: Scale, key: "contradictions" }, { icon: MapPin, key: "gaps" },
    { icon: FlaskConical, key: "opportunities" }, { icon: Mail, key: "evidence" },
  ];
  const labels = [
    { tag: "fact", chip: "bg-fact-soft text-fact", dot: "bg-fact" },
    { tag: "pattern", chip: "bg-inference-soft text-inference", dot: "bg-inference" },
    { tag: "idea", chip: "bg-hypothesis-soft text-hypothesis", dot: "bg-hypothesis" },
  ];

  const primaryBtn = "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-medium text-primary-foreground transition-opacity hover:opacity-90";
  const outlineBtn = "inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-[13px] font-medium transition-colors hover:border-primary/30 hover:bg-surface";

  return (
    <div className="bg-background">
      <main className="mx-auto max-w-3xl px-5 pb-14 pt-8">
        <header className="overflow-hidden rounded-3xl border border-border bg-card">
          <div className="aspect-[16/7] w-full bg-surface">
            <Image src={HERO_IMG} alt="" fittingType="fill" className="h-full w-full" />
          </div>
          <div className="p-6 sm:p-8">
            <p className="text-[11px] uppercase tracking-[0.16em] text-primary">{t("simple.eyebrow")}</p>
            <h1 className="mt-2 font-display text-2xl tracking-tight sm:text-3xl">{t("simple.title")}</h1>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{t("simple.intro")}</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button type="button" onClick={() => navigate("/configure")} className={primaryBtn}>
                {t("simple.start")} <ArrowRight className="h-4 w-4" />
              </button>
              <Link to="/guide" className={outlineBtn}>
                {t("simple.fullGuide")} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </header>

        <section className="mt-9">
          <h2 className="font-display text-xl tracking-tight sm:text-2xl">{t("simple.whatTitle")}</h2>
          <p className="mt-3 text-[14px] leading-relaxed text-foreground/85">{t("simple.whatBody")}</p>
        </section>

        <section className="mt-9">
          <h2 className="font-display text-xl tracking-tight sm:text-2xl">{t("simple.howTitle")}</h2>
          <p className="mt-1 text-[12.5px] text-muted-foreground">{t("simple.howHint")}</p>
          <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="aspect-[16/7] w-full">
              <Image src={HOW_IMG} alt="" fittingType="fill" className="h-full w-full" />
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {steps.map((s, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <s.icon className="h-5 w-5" />
                </div>
                <p className="mt-3 text-[10.5px] uppercase tracking-wider text-muted-foreground num">{i + 1}</p>
                <h3 className="mt-1 text-[14px] font-medium tracking-tight">{s.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-9">
          <h2 className="font-display text-xl tracking-tight sm:text-2xl">{t("simple.reportTitle")}</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t("simple.reportBody")}</p>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {reportItems.map((r) => (
              <div key={r.key} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-3.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <r.icon className="h-4 w-4" />
                </div>
                <p className="text-[12.5px] leading-relaxed text-foreground/85">{t(`simple.report.${r.key}`)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-9">
          <h2 className="font-display text-xl tracking-tight sm:text-2xl">{t("simple.labelsTitle")}</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t("simple.labelsBody")}</p>
          <div className="mt-4 space-y-3">
            {labels.map((l) => (
              <div key={l.tag} className="rounded-2xl border border-border bg-card p-4">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${l.chip}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${l.dot}`} />
                  {t(`simple.${l.tag}`)}
                </span>
                <p className="mt-2 text-[13px] leading-relaxed text-foreground/85">{t(`simple.${l.tag}Desc`)}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground italic">{t(`simple.${l.tag}Eg`)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-9 rounded-3xl border border-border bg-card p-5 sm:p-6">
          <h2 className="font-display text-xl tracking-tight sm:text-2xl">{t("simple.chartTitle")}</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t("simple.chartBody")}</p>
          <div className="mt-5">
            <TinyChart t={t} />
          </div>
          <p className="mt-4 rounded-2xl bg-fact-soft/60 p-3.5 text-[13px] leading-relaxed text-fact">
            {t("simple.chartTakeaway")}
          </p>
        </section>

        <section className="mt-10 rounded-3xl border border-primary/25 bg-primary/5 p-6 text-center">
          <h2 className="font-display text-xl tracking-tight sm:text-2xl">{t("simple.tryTitle")}</h2>
          <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">{t("simple.tryBody")}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button type="button" onClick={() => navigate("/configure")} className={primaryBtn}>
              {t("simple.start")} <ArrowRight className="h-4 w-4" />
            </button>
            <Link to="/guide" className={outlineBtn}>{t("simple.fullGuide")}</Link>
          </div>
        </section>
      </main>
    </div>
  );
}