import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useGuide } from "@/lib/guideContent";

export default function GuideFaq() {
  const guide = useGuide();

  return (
    <Accordion type="single" collapsible className="rounded-2xl border border-border bg-card px-5">
      {guide.faq.items.map((item, index) => (
        <AccordionItem key={item.q} value={`item-${index}`} className="last:border-b-0">
          <AccordionTrigger className="text-left text-[13.5px] font-medium tracking-tight hover:no-underline">
            {item.q}
          </AccordionTrigger>
          <AccordionContent className="text-[12.5px] leading-relaxed text-muted-foreground">
            {item.a}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}