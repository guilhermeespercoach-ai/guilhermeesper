"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Instagram,
  BarChart3,
  CalendarDays,
  Users,
  Newspaper,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  {
    title: "Instagram Manager",
    href: "/instagram-manager",
    icon: Instagram,
    description: "Manage posts, stories & engagement",
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    description: "Track performance & insights",
  },
  {
    title: "Content Calendar",
    href: "/content-calendar",
    icon: CalendarDays,
    description: "Plan & schedule content",
  },
  {
    title: "Competitor Tracker",
    href: "/competitor-tracker",
    icon: Users,
    description: "Monitor competitor activity",
  },
  {
    title: "News Consolidator",
    href: "/news-consolidator",
    icon: Newspaper,
    description: "Curate relevant news & trends",
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-sidebar-border bg-sidebar">
      {/* Logo / Brand */}
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary">
          <LayoutDashboard className="h-4 w-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-sidebar-foreground">CMS Dashboard</p>
          <p className="text-xs text-muted-foreground">Content Manager</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive ? "text-sidebar-primary" : "text-muted-foreground group-hover:text-sidebar-foreground"
                )}
              />
              <span className="truncate font-medium">{item.title}</span>
              {isActive && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-sidebar-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-4">
        <p className="text-xs text-muted-foreground">v1.0.0</p>
      </div>
    </aside>
  );
}
