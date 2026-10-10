import React from "react";

/** One numbered section of the guide, with an anchor target for the side nav. */
export default function GuideSection({ id, eyebrow, title, body, children, className = "" }) {
  return (
    <section id={id} className={`scroll-mt-24 md:scroll-mt-10 ${className}`}>
      {eyebrow && (
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{eyebrow}</p>
      )}
      <h2 className="mt-2.5 font-display text-xl tracking-tight sm:text-2xl">{title}</h2>
      {body && (
        <p className="mt-2.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{body}</p>
      )}
      <div className="mt-5">{children}</div>
    </section>
  );
}