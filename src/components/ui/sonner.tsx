"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = (props: ToasterProps) => (
  <Sonner
    theme="light"
    position="bottom-right"
    className="toaster group"
    toastOptions={{
      classNames: {
        toast: "!rounded-xl !border-border !bg-card !text-ink !shadow-lift !font-sans",
        description: "!text-muted-foreground",
      },
    }}
    {...props}
  />
)

export { Toaster }
