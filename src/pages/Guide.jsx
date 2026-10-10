import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, RotateCcw } from "lucide-react";
import ChartAnatomy from "@/components/guide/ChartAnatomy";
import ConfigExplorer from "@/components/guide/ConfigExplorer";
import DepthExplorer from "@/components/guide/DepthExplorer";
import FieldExplorer from "@/components/guide/FieldExplorer";
import GuideCta from "@/components/guide/GuideCta";
import GuideFaq from "@/components/guide/GuideFaq";
import GuideNav from "@/components/guide/GuideNav";
import GuideSection from "@/components/guide/GuideSection";
import LabelExplorer from "@/components/guide/LabelExplorer";
import PipelineExplorer from "@/components/guide/PipelineExplorer";
import QuestionCoach from "@/components/guide/QuestionCoach";
import ReportExplorer from "@/components/guide/ReportExplorer";
import StartSection from "@/components/guide/StartSection";
import { useGuide } from "@/lib/guideContent";
import { openOnboarding } from "@/lib/onboarding";
import { useI18n } from "@/lib/i18n";

export default function Guide() {
  const { t } = useI18n();
  const guide = useGuide();
  const label = (id) => guide.nav.find((item) => item.id === id).label;

  return (
    <div className="bg-background">
      <main className="mx-auto max-w-6xl px-5 pb-12 pt-8">
        <header className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-8">
          <div className="lab-grid absolute inset-0 opacity-30" />
          <div className="relative">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{guide.hero.eyebrow}</p>
            <h1 className="mt-2.5 font-display text-2xl tracking-tight sm:text-3xl">{guide.hero.title}</h1>
            <p className="mt-3 max-w-3xl text-[13.5px] leading-relaxed text-muted-foreground">{guide.hero.body}</p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link
                to="/configure"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                {guide.hero.start}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={openOnboarding}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-[13px] font-medium transition-colors hover:border-primary/30"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {guide.hero.replay}
              </button>
              <a href="#report" className="px-2 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground">
                {guide.hero.jump}
              </a>
              <Link
                to="/guide/simple"
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-3.5 py-1.5 text-[12px] font-medium text-primary transition-colors hover:bg-primary/10"
              >
                {t("guide.simpleLink")}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <ul className="mt-5 flex flex-wrap gap-2">
              {guide.hero.meta.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-border bg-background px-2.5 py-1 text-[11.5px] text-muted-foreground"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </header>

        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-12">
          <div>
            <GuideNav items={guide.nav} />
          </div>

          <div className="min-w-0 space-y-12">
            <GuideSection id="start" eyebrow={label("start")} title={guide.start.title} body={guide.start.body}>
              <StartSection />
            </GuideSection>

            <GuideSection id="how" eyebrow={label("how")} title={guide.how.title} body={guide.how.body}>
              <PipelineExplorer />
              <p className="mt-4 rounded-2xl bg-surface/60 p-3.5 text-[12.5px] leading-relaxed text-muted-foreground">
                {guide.how.note}
              </p>
            </GuideSection>

            <GuideSection id="setup" eyebrow={label("setup")} title={guide.setup.title} body={guide.setup.body}>
              <ConfigExplorer />
              <div className="mt-6">
                <h3 className="text-[15px] font-medium tracking-tight">{guide.setup.fieldsTitle}</h3>
                <div className="mt-3">
                  <FieldExplorer />
                </div>
              </div>
              <div className="mt-6">
                <h3 className="text-[15px] font-medium tracking-tight">{guide.setup.depthTitle}</h3>
                <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
                  {guide.setup.depthBody}
                </p>
                <div className="mt-3">
                  <DepthExplorer />
                </div>
              </div>
            </GuideSection>

            <GuideSection id="report" eyebrow={label("report")} title={guide.report.title} body={guide.report.body}>
              <ReportExplorer />
            </GuideSection>

            <GuideSection id="labels" eyebrow={label("labels")} title={guide.labels.title} body={guide.labels.body}>
              <LabelExplorer />
            </GuideSection>

            <GuideSection id="charts" eyebrow={label("charts")} title={guide.charts.title} body={guide.charts.body}>
              <ChartAnatomy />
            </GuideSection>

            <GuideSection id="craft" eyebrow={label("craft")} title={guide.craft.title} body={guide.craft.body}>
              <QuestionCoach />
            </GuideSection>

            <GuideSection id="faq" eyebrow={label("faq")} title={guide.faq.title} body={guide.faq.body}>
              <GuideFaq />
            </GuideSection>
          </div>
        </div>

        <div className="mt-12">
          <GuideCta />
        </div>

        <p className="mt-6 text-center text-[11.5px] text-muted-foreground">
          {t("guide.footnote")}
        </p>
      </main>
    </div>
  );
}