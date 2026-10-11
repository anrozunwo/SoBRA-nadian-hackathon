import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Sparkles, PenTool, X } from "lucide-react";
import FormSection from "@/components/configure/FormSection";
import AreaGallery from "@/components/configure/AreaGallery";
import OptionCardGrid from "@/components/configure/OptionCardGrid";
import RangeField from "@/components/configure/RangeField";
import OptionChips from "@/components/OptionChips";
import {
  ANY_SUBTOPIC, METRIC_IDS, RESEARCH_TYPE_IDS, OPEN_ACCESS_IDS,
  TEMPERATURE_OPTIONS, DEPTH_IDS, EXAMPLE_QUESTIONS, areaById, defaultConfigFor,
  areaTitle, areaExamples, subtopicLabel, openAccessLabel, openAccessHint,
  depthMeta, exampleMeta, temperatureLabel, METRIC_ICONS, RESEARCH_TYPE_ICONS, OPEN_ACCESS_ICONS,
} from "@/lib/researchConfig";
import { readDraft, writeDraft } from "@/lib/researchDraft";
import { useI18n } from "@/lib/i18n";

const STEPS = ["focus", "scope", "depth"];

export default function Configure() {
  const navigate = useNavigate();
  const { t, c } = useI18n();
  const [config, setConfig] = useState(() => {
    const draft = readDraft();
    return draft && draft.research_area ? draft : defaultConfigFor("anode_materials");
  });
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");

  const area = areaById(config.research_area);
  const depth = depthMeta(config.depth, t);
  const examples = EXAMPLE_QUESTIONS.filter((item) => item.research_area === config.research_area).map((item) => exampleMeta(item, c));
  const selectedExample = examples.find(
    (item) => item.question.trim() === config.question.trim()
  );
  const hasQuestion = Boolean(config.question?.trim());

  const update = (patch) => setConfig((current) => ({ ...current, ...patch }));

  const applyRecommendedMetrics = () => update({ metrics: [...area.defaultMetrics] });
  const setTemperatureRange = ([min, max]) => update({ temperature: { preset: "custom", min, max } });
  const setYearRange = ([from, to]) => update({ publication_years: { from, to } });

  const TEMP_BOUNDS = [-40, 80];
  const temperaturePreset = config.temperature?.preset || "any";
  const temperatureValue = (() => {
    if (temperaturePreset === "custom") {
      return [config.temperature?.min ?? TEMP_BOUNDS[0], config.temperature?.max ?? TEMP_BOUNDS[1]];
    }
    const preset = TEMPERATURE_OPTIONS.find((option) => option.id === temperaturePreset);
    if (!preset || (preset.min === null && preset.max === null)) return [...TEMP_BOUNDS];
    return [preset.min ?? TEMP_BOUNDS[0], preset.max ?? TEMP_BOUNDS[1]];
  })();
  const years = config.publication_years || { from: 2018, to: 2026 };
  const yearSpan = Math.max(0, years.to - years.from + 1);

  const changeArea = (areaId) => {
    const next = defaultConfigFor(areaId);
    const isCuratedFromAnyArea = EXAMPLE_QUESTIONS.some((item) => {
      const meta = exampleMeta(item, c);
      return meta.question.trim() === config.question.trim();
    });
    const patch = {
      research_area: next.research_area,
      subtopic: next.subtopic,
      metrics: next.metrics,
    };
    if (isCuratedFromAnyArea) {
      patch.question = "";
    }
    update(patch);
    setError("");
  };

  const setTemperaturePreset = (presetId) => {
    const preset = TEMPERATURE_OPTIONS.find((option) => option.id === presetId) || TEMPERATURE_OPTIONS[0];
    update({ temperature: { preset: preset.id, min: preset.min, max: preset.max } });
  };

  const applyExample = (example) => {
    const base = defaultConfigFor(example.research_area);
    update({
      ...base,
      research_area: example.research_area,
      question: example.question,
      subtopic: example.subtopic || base.subtopic,
      metrics: example.metrics?.length ? example.metrics : base.metrics,
    });
    setError("");
  };

  const validate = () => {
    if (config.question.trim().length < 8) {
      setError(t("configure.question.error"));
      setStep(0);
      return false;
    }
    setError("");
    return true;
  };

  const goNext = () => {
    if (step === 0 && !validate()) return;
    setStep((current) => Math.min(STEPS.length - 1, current + 1));
  };

  const submit = () => {
    if (!validate()) return;
    writeDraft({ ...config, question: config.question.trim() });
    navigate("/review");
  };

  const optionGroups = {
    subtopic: [ANY_SUBTOPIC, ...area.subtopics].map((id) => ({
      id,
      label: subtopicLabel(config.research_area, id, c),
    })),
    metrics: METRIC_IDS.map((id) => ({ id, label: c.metrics[id], icon: METRIC_ICONS[id] })),
    temperature: TEMPERATURE_OPTIONS.map((item) => ({ id: item.id, label: c.temperatures[item.id] })),
    types: RESEARCH_TYPE_IDS.map((id) => ({ id, label: c.researchTypes[id], icon: RESEARCH_TYPE_ICONS[id] })),
    access: OPEN_ACCESS_IDS.map((id) => ({
      id,
      label: openAccessLabel(id, c),
      hint: openAccessHint(id, c),
      icon: OPEN_ACCESS_ICONS[id],
    })),
  };

  const metricCount = config.metrics.length;

  return (
    <div className="bg-background">
      <main className="mx-auto max-w-5xl px-5 pb-4 pt-8">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          {t("configure.eyebrow", { step: step + 1, total: STEPS.length })}
        </p>
        <h1 className="mt-2.5 font-display text-2xl tracking-tight sm:text-3xl">{t("configure.title")}</h1>
        <p className="mt-2.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{t("configure.body")}</p>

        <ol className="mt-6 flex flex-wrap items-center gap-2">
          {STEPS.map((key, index) => {
            const active = index === step;
            const done = index < step;
            return (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => index < step && setStep(index)}
                  disabled={index > step}
                  aria-current={active ? "step" : undefined}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[12.5px] transition-colors ${
                    active
                      ? "border-primary/40 bg-primary text-primary-foreground"
                      : done
                        ? "border-border bg-surface text-foreground/80 hover:border-primary/30"
                        : "border-border text-muted-foreground/70"
                  }`}
                >
                  <span className="num">{index + 1}</span>
                  {t(`configure.step.${key}`)}
                  {done && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                </button>
              </li>
            );
          })}
        </ol>

        {step === 0 && (
          <div className="mt-6 space-y-4">
            <FormSection title={t("configure.area.title")} hint={t("configure.area.hint")}>
              <AreaGallery value={config.research_area} onChange={changeArea} />
              <p className="mt-4 text-[12px] text-muted-foreground">
                {t("configure.area.examples", { list: areaExamples(config.research_area, c).join(" · ") })}
              </p>
            </FormSection>

            <FormSection title={t("configure.question.title")} hint={t("configure.question.hint")}>
              <div className="relative">
                <div className="mb-2 flex items-center justify-between text-[11.5px]">
                  <span className="font-medium text-muted-foreground flex items-center gap-1.5">
                    {selectedExample ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 font-medium text-primary">
                        <Sparkles className="h-3 w-3" />
                        {t("configure.question.curatedBadge")}: {selectedExample.label}
                      </span>
                    ) : config.question.trim().length > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 font-medium text-muted-foreground">
                        <PenTool className="h-3 w-3" />
                        {t("configure.question.customBadge")}
                      </span>
                    ) : (
                      <span>{t("configure.question.hint")}</span>
                    )}
                  </span>

                  {config.question && (
                    <button
                      type="button"
                      onClick={() => {
                        update({ question: "" });
                        setError("");
                      }}
                      className="inline-flex items-center gap-1 text-[11.5px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      title={t("configure.question.clear")}
                    >
                      <X className="h-3.5 w-3.5" />
                      {t("configure.question.clear")}
                    </button>
                  )}
                </div>

                <textarea
                  value={config.question}
                  onChange={(event) => {
                    update({ question: event.target.value });
                    setError("");
                  }}
                  rows={3}
                  placeholder={examples[0]?.question || t("configure.question.placeholder")}
                  className="w-full resize-y rounded-xl border border-input bg-background px-4 py-3 text-[13.5px] leading-relaxed outline-none transition-all placeholder:text-muted-foreground/60 focus:border-primary/60 focus:ring-2 focus:ring-ring/20 shadow-sm"
                />
              </div>

              {error && <p className="mt-2 text-[12.5px] leading-relaxed text-destructive">{error}</p>}

              {examples.length > 0 && (
                <div className="mt-5 rounded-2xl border border-border/80 bg-surface/40 p-4 backdrop-blur-sm sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                      <h3 className="text-[13px] font-semibold tracking-tight text-foreground">
                        {t("configure.question.curatedTitle", { area: areaTitle(config.research_area, c) })}
                      </h3>
                      <span className="rounded-full bg-surface border border-border px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                        {examples.length}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-muted-foreground hidden sm:block">
                      {t("configure.question.curatedHint")}
                    </p>
                  </div>

                  <div className="mt-3.5 grid gap-2.5 sm:grid-cols-1 md:grid-cols-3">
                    {examples.map((example) => {
                      const isSelected = config.question.trim() === example.question.trim();
                      return (
                        <button
                          key={example.id}
                          type="button"
                          onClick={() => applyExample(example)}
                          className={`group relative flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? "border-primary/60 bg-primary/[0.08] shadow-sm ring-1 ring-primary/30"
                              : "border-border/70 bg-card hover:border-primary/40 hover:bg-surface hover:shadow-sm"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-block rounded-md bg-secondary/80 px-2 py-0.5 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                                {example.label}
                              </span>
                              {isSelected && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground shadow-xs">
                                  <Check className="h-3 w-3 stroke-[3]" />
                                  {t("configure.question.selected")}
                                </span>
                              )}
                            </div>
                            <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/90 font-normal">
                              {example.question}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between pt-2 border-t border-border/40 text-[11px]">
                            <span className="text-muted-foreground text-[10.5px]">
                              {subtopicLabel(example.research_area, example.subtopic, c)}
                            </span>
                            <span className={`inline-flex items-center gap-1 font-medium transition-colors ${
                              isSelected ? "text-primary" : "text-muted-foreground group-hover:text-primary"
                            }`}>
                              {isSelected ? (
                                <span>{t("configure.question.selected")}</span>
                              ) : (
                                <>
                                  <span>{t("configure.question.useThis")}</span>
                                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                                </>
                              )}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </FormSection>
          </div>
        )}

        {step === 1 && (
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <FormSection title={t("configure.subtopic.title")} hint={t("configure.subtopic.hint")}>
              <OptionChips
                options={optionGroups.subtopic}
                value={config.subtopic}
                onChange={(value) => update({ subtopic: value })}
              />
            </FormSection>

            <FormSection
              title={t("configure.metrics.title")}
              hint={t("configure.metrics.hint")}
              action={
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] text-muted-foreground num">
                    {t("configure.metrics.selected", { count: metricCount })}
                  </span>
                  <button
                    type="button"
                    onClick={applyRecommendedMetrics}
                    className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
                  >
                    {t("configure.metrics.recommended")}
                  </button>
                  <button
                    type="button"
                    onClick={() => update({ metrics: [] })}
                    className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
                  >
                    {t("configure.metrics.clear")}
                  </button>
                </div>
              }
            >
              <OptionCardGrid
                options={optionGroups.metrics}
                value={config.metrics}
                onChange={(value) => update({ metrics: value })}
                multiple
                columns={3}
              />
            </FormSection>

            <FormSection title={t("configure.temperature.title")} hint={t("configure.temperature.hint")}>
              <OptionChips
                options={optionGroups.temperature}
                value={temperaturePreset}
                onChange={setTemperaturePreset}
              />
              <div className="mt-4">
                <RangeField
                  min={TEMP_BOUNDS[0]}
                  max={TEMP_BOUNDS[1]}
                  step={5}
                  value={temperatureValue}
                  onChange={setTemperatureRange}
                  leftLabel={`${TEMP_BOUNDS[0]} °C`}
                  rightLabel={`${TEMP_BOUNDS[1]} °C`}
                  minThumbLabel={t("configure.temperature.min")}
                  maxThumbLabel={t("configure.temperature.max")}
                />
                <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
                  {t("configure.temperature.drag")} {temperatureLabel(config.temperature, c)}
                </p>
              </div>
            </FormSection>

            <FormSection title={t("configure.years.title")} hint={t("configure.years.hint")}>
              <RangeField
                min={1990}
                max={2035}
                step={1}
                value={[years.from, years.to]}
                onChange={setYearRange}
                leftLabel="1990"
                rightLabel="2035"
                minThumbLabel={t("configure.years.from")}
                maxThumbLabel={t("configure.years.to")}
              />
              <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground num">
                {t("configure.years.span", { count: yearSpan })}
              </p>
            </FormSection>

            <FormSection title={t("configure.type.title")} hint={t("configure.type.hint")}>
              <OptionCardGrid
                options={optionGroups.types}
                value={config.research_types}
                onChange={(value) => update({ research_types: value })}
                multiple
                columns={2}
              />
            </FormSection>

            <FormSection title={t("configure.access.title")} hint={t("configure.access.hint")}>
              <OptionCardGrid
                options={optionGroups.access}
                value={config.open_access}
                onChange={(value) => update({ open_access: value })}
                columns={1}
              />
            </FormSection>
          </div>
        )}

        {step === 2 && (
          <div className="mt-6">
            <FormSection title={t("configure.depth.title")} hint={t("configure.depth.hint")}>
              <div className="grid gap-3 sm:grid-cols-3">
                {DEPTH_IDS.map((id) => {
                  const option = depthMeta(id, t);
                  const selected = config.depth === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => update({ depth: id })}
                      className={`flex h-full flex-col rounded-2xl border p-4 text-left transition-all duration-300 ${
                        selected ? "border-primary/50 bg-surface shadow-sm" : "border-border hover:border-primary/25"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-semibold tracking-tight">{option.title}</span>
                        {selected && <Check className="h-4 w-4 text-primary" strokeWidth={2.5} />}
                      </span>
                      <span className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">
                        {option.tagline}
                      </span>
                      <span className="mt-3 text-[13px] font-medium text-foreground/85 num">{option.papers}</span>
                      <span className="mt-0.5 text-[11.5px] text-muted-foreground">{option.deep}</span>
                      <span className="mt-3 space-y-1.5">
                        {option.bullets.map((bullet) => (
                          <span key={bullet} className="flex items-start gap-2 text-[12px] leading-relaxed text-muted-foreground">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted-foreground/60" />
                            {bullet}
                          </span>
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
            </FormSection>
          </div>
        )}

        <div className="sticky bottom-0 z-20 mt-5 border-t border-border bg-background/90 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            <p className="text-[12px] text-muted-foreground">
              <span className="font-medium text-foreground">{areaTitle(config.research_area, c)}</span>
              {" · "}
              {depth.title}
              {" · "}
              {metricCount === 1
                ? t("configure.summary.metric", { count: metricCount, list: c.metrics[config.metrics[0]] || "" })
                : t("configure.summary.metrics", {
                    count: metricCount,
                    list: config.metrics.map((id) => c.metrics[id]).filter(Boolean).slice(0, 2).join(", "),
                  })}
              <span className="mt-0.5 block">{t("configure.summary.scope", { scope: depth.papers })}</span>
            </p>
            <div className="flex items-center gap-2">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep((current) => Math.max(0, current - 1))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2.5 text-[13px] font-medium transition-colors hover:border-primary/30"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {t("common.back")}
                </button>
              )}
              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={goNext}
                  disabled={!hasQuestion}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-[13px] font-medium text-primary-foreground transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {t("common.continue")}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submit}
                  disabled={!hasQuestion}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-[13px] font-medium text-primary-foreground transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {t("configure.review")}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}