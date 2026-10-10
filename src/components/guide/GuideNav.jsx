import React, { useEffect, useState } from "react";

/** Section navigation: vertical rail on desktop, scrollable chips on mobile. */
export default function GuideNav({ items }) {
  const [active, setActive] = useState(items[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: [0, 1] }
    );
    items.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [items]);

  return (
    <>
      <nav className="sticky top-14 z-30 -mx-5 mb-6 flex gap-2 overflow-x-auto border-b border-border bg-background/90 px-5 py-2.5 backdrop-blur-md md:hidden">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${
              active === item.id
                ? "border-primary/30 bg-primary/10 font-medium text-primary"
                : "border-border text-muted-foreground"
            }`}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <nav className="sticky top-10 hidden md:block">
        <ul className="space-y-0.5 border-l border-border">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={`-ml-px block border-l-2 py-1.5 pl-3 text-[12.5px] leading-snug transition-colors ${
                  active === item.id
                    ? "border-primary font-medium text-primary"
                    : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                }`}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}