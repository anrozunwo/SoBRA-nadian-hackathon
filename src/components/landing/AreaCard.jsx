import { useI18n } from "@/lib/i18n";
import { areaTitle, areaSummary, areaExamples } from "@/lib/researchConfig";
import { ArrowRight } from "lucide-react";

export default function AreaCard({ area, onSelect }) {
    const { t, c } = useI18n();
    const Icon = area.icon;

    return (
        <button
            type="button"
            onClick={() => onSelect(area.id)}
            className="group flex h-full flex-col rounded-2xl border border-border bg-card p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
        >
            <span className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="h-[17px] w-[17px]" strokeWidth={1.75} />
                </span>
                <span className="text-[14px] font-semibold leading-snug tracking-tight">{areaTitle(area.id, c)}</span>
            </span>
            <span className="mt-2.5 flex-1 text-[12.5px] leading-relaxed text-muted-foreground">
                {areaSummary(area.id, c)}
            </span>
            <span className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <span className="min-w-0 truncate text-[11px] text-muted-foreground/80">
                    {areaExamples(area.id, c).slice(0, 2).join(" · ")}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-medium text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    {t("area.configure")}
                    <ArrowRight className="h-3 w-3" />
                </span>
            </span>
        </button>
    );
}