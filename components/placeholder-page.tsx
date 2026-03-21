import { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PlaceholderPageProps {
  title: string;
  description: string;
  icon: LucideIcon;
  features: string[];
  badgeLabel?: string;
}

export function PlaceholderPage({
  title,
  description,
  icon: Icon,
  features,
  badgeLabel = "Coming Soon",
}: PlaceholderPageProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-border px-8 py-6">
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-semibold text-foreground">{title}</h1>
              <Badge variant="secondary" className="text-xs">
                {badgeLabel}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-8">
        {/* Placeholder cards grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-8">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-border bg-card p-6 space-y-3"
            >
              <div className="h-3 w-24 rounded-full bg-muted animate-pulse" />
              <div className="h-8 w-16 rounded-lg bg-muted animate-pulse" />
              <div className="h-2 w-full rounded-full bg-muted animate-pulse" />
              <div className="h-2 w-3/4 rounded-full bg-muted animate-pulse" />
            </div>
          ))}
        </div>

        {/* Planned features */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-sm font-semibold text-foreground mb-4">Planned Features</h2>
          <ul className="space-y-2">
            {features.map((feature) => (
              <li key={feature} className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* Large empty state skeleton */}
        <div className="mt-4 rounded-xl border border-border bg-card p-6">
          <div className="h-3 w-32 rounded-full bg-muted animate-pulse mb-4" />
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-muted animate-pulse shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-muted animate-pulse" />
                  <div className="h-2 w-2/3 rounded-full bg-muted animate-pulse" />
                </div>
                <div className="h-2 w-16 rounded-full bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
