import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full rounded-[var(--r-sm)] border border-input bg-card px-4 py-3 text-base leading-relaxed transition-[border-color,box-shadow] duration-[140ms] outline-none placeholder:text-muted-foreground/70 hover:border-foreground/25 focus-visible:border-[var(--marca-500)] focus-visible:shadow-[inset_0_0_0_1px_var(--marca-500)] disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive)]",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
