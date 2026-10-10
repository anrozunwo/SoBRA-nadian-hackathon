import React, { useState } from "react";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import BrandBlock from "@/components/shell/BrandBlock";
import RailNav from "@/components/shell/RailNav";
import RailControls from "@/components/shell/RailControls";
import UserMenu from "@/components/shell/UserMenu";
import { useI18n } from "@/lib/i18n";

/** Small screens: the rail becomes a slide-in sheet behind this bar. */
export default function MobileTopBar() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-md md:hidden">
      <BrandBlock size={30} />

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button
            type="button"
            aria-label={t("nav.menu")}
            title={t("nav.menu")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground"
          >
            <Menu className="h-4 w-4" />
          </button>
        </SheetTrigger>

        <SheetContent side="left" className="flex w-[276px] flex-col p-0">
          <SheetTitle className="border-b border-border py-4 pl-4 pr-10 text-left text-[13px] font-medium">
            {t("nav.menu")}
          </SheetTitle>
          <div className="flex-1 overflow-y-auto px-3 py-4">
            <RailNav onNavigate={close} />
          </div>
          <div className="border-t border-border p-3">
            <div className="mb-3">
              <RailControls onNavigate={close} />
            </div>
            <UserMenu onNavigate={close} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}