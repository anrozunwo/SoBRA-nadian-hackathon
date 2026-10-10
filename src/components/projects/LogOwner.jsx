import React from "react";
import { format } from "date-fns";

/** Date a research log entry was started. Runs are unattributed, so no author is shown. */
export default function LogOwner({ date }) {
    let when = "";
    if (date) {
        try {
            when = format(new Date(date), "yyyy-MM-dd");
        } catch (error) {
            when = "";
        }
    }
    if (!when) return null;
    return <span className="text-[11.5px] text-muted-foreground num">{when}</span>;
}