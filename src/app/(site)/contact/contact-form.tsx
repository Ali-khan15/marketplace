"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { FormField } from "@/components/shared/form-field"
import { SimpleSelect } from "@/components/shared/simple-select"

const TOPICS = [
  { value: "listing", label: "A question about my listing" },
  { value: "investing", label: "A question about investing" },
  { value: "report", label: "Report a concern" },
  { value: "press", label: "Press and partnerships" },
  { value: "other", label: "Something else" },
]

export function ContactForm() {
  const [topic, setTopic] = useState("")
  const [sent, setSent] = useState(false)

  if (sent) {
    return (
      <div className="space-y-3 rounded-3xl border border-border bg-card p-10 text-center shadow-soft">
        <h2 className="font-display text-3xl text-ink">Thank you</h2>
        <p className="text-muted-foreground">We reply within two working days.</p>
      </div>
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!topic) return toast.error("Choose a topic.")
        setSent(true)
      }}
      className="space-y-5 rounded-3xl border border-border bg-card p-8 shadow-soft"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="c-name" label="Name"><Input id="c-name" required autoComplete="name" /></FormField>
        <FormField id="c-email" label="Email"><Input id="c-email" type="email" required autoComplete="email" /></FormField>
      </div>
      <FormField id="c-topic" label="Topic">
        <SimpleSelect id="c-topic" value={topic} onValueChange={setTopic} options={TOPICS} placeholder="Choose a topic" />
      </FormField>
      <FormField id="c-message" label="Message"><Textarea id="c-message" rows={5} required minLength={10} /></FormField>
      <Button type="submit" size="lg">Send message</Button>
    </form>
  )
}
