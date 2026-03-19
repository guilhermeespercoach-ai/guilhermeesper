"use client";

import { useState, useMemo } from "react";
import {
  CalendarDays, ChevronLeft, ChevronRight,
  Instagram, Youtube, Twitter, Globe,
} from "lucide-react";
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameMonth, isSameDay, isToday, addMonths, subMonths,
} from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Platform = "instagram" | "youtube" | "twitter" | "all";
type ContentStatus = "scheduled" | "published";

interface CalendarPost {
  id: string;
  title: string;
  platform: Platform;
  type: string;
  status: ContentStatus;
  date: string; // YYYY-MM-DD
  time?: string;
}

const PLATFORM_CONFIG: Record<Exclude<Platform, "all">, { label: string; icon: React.ElementType; chip: string; dot: string }> = {
  instagram: { label: "Instagram", icon: Instagram, chip: "bg-pink-500/20 text-pink-300 border-pink-500/30", dot: "bg-pink-400" },
  youtube: { label: "YouTube", icon: Youtube, chip: "bg-red-500/20 text-red-300 border-red-500/30", dot: "bg-red-400" },
  twitter: { label: "Twitter/X", icon: Twitter, chip: "bg-sky-500/20 text-sky-300 border-sky-500/30", dot: "bg-sky-400" },
};

// Seed posts across the current month
function generatePosts(): CalendarPost[] {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = (n: number) => `${y}-${m}-${String(n).padStart(2, "0")}`;

  return [
    { id: "1", title: "Morning routine reel ✨", platform: "instagram", type: "Reel", status: "published", date: d(1), time: "09:00" },
    { id: "2", title: "Weekly vlog", platform: "youtube", type: "Video", status: "published", date: d(3), time: "18:00" },
    { id: "3", title: "Industry news thread", platform: "twitter", type: "Thread", status: "published", date: d(3), time: "10:00" },
    { id: "4", title: "Behind the scenes carousel", platform: "instagram", type: "Carousel", status: "published", date: d(5), time: "12:00" },
    { id: "5", title: "Product review #shorts", platform: "youtube", type: "Short", status: "published", date: d(7), time: "16:00" },
    { id: "6", title: "Tips & tricks post", platform: "instagram", type: "Post", status: "published", date: d(8), time: "11:00" },
    { id: "7", title: "Community Q&A", platform: "twitter", type: "Tweet", status: "published", date: d(10), time: "15:00" },
    { id: "8", title: "Transformation reel", platform: "instagram", type: "Reel", status: "published", date: d(12), time: "08:00" },
    { id: "9", title: "Tutorial deep dive", platform: "youtube", type: "Video", status: "published", date: d(14), time: "19:00" },
    { id: "10", title: "Story series — Day 1", platform: "instagram", type: "Story", status: "published", date: d(15), time: "13:00" },
    { id: "11", title: "Story series — Day 2", platform: "instagram", type: "Story", status: "published", date: d(16), time: "13:00" },
    { id: "12", title: "Hot take tweet", platform: "twitter", type: "Tweet", status: "published", date: d(17), time: "09:30" },
    { id: "13", title: "New feature announcement", platform: "instagram", type: "Carousel", status: "published", date: d(18), time: "11:00" },
    { id: "14", title: "Giveaway post 🎁", platform: "instagram", type: "Post", status: "scheduled", date: d(20), time: "12:00" },
    { id: "15", title: "Weekly vlog ep. 2", platform: "youtube", type: "Video", status: "scheduled", date: d(21), time: "18:00" },
    { id: "16", title: "Motivational reel", platform: "instagram", type: "Reel", status: "scheduled", date: d(22), time: "08:00" },
    { id: "17", title: "Industry news thread", platform: "twitter", type: "Thread", status: "scheduled", date: d(22), time: "10:00" },
    { id: "18", title: "Collaboration teaser", platform: "instagram", type: "Story", status: "scheduled", date: d(24), time: "15:00" },
    { id: "19", title: "Product launch reel", platform: "instagram", type: "Reel", status: "scheduled", date: d(25), time: "09:00" },
    { id: "20", title: "Launch day YouTube video", platform: "youtube", type: "Video", status: "scheduled", date: d(25), time: "12:00" },
    { id: "21", title: "Community shoutout", platform: "twitter", type: "Tweet", status: "scheduled", date: d(26), time: "11:00" },
    { id: "22", title: "Month recap carousel", platform: "instagram", type: "Carousel", status: "scheduled", date: d(28), time: "14:00" },
    { id: "23", title: "Shorts compilation", platform: "youtube", type: "Short", status: "scheduled", date: d(29), time: "17:00" },
  ];
}

const POSTS = generatePosts();

const PLATFORMS: { value: Platform; label: string }[] = [
  { value: "all", label: "All Platforms" },
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "twitter", label: "Twitter/X" },
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function PostChip({ post }: { post: CalendarPost }) {
  const cfg = PLATFORM_CONFIG[post.platform as Exclude<Platform, "all">];
  return (
    <div className={cn("flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium border truncate cursor-default", cfg.chip)}>
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", cfg.dot, post.status === "scheduled" && "opacity-60")} />
      <span className="truncate">{post.title}</span>
    </div>
  );
}

function DayCell({
  day, posts, currentMonth, selected, onClick,
}: {
  day: Date;
  posts: CalendarPost[];
  currentMonth: Date;
  selected: boolean;
  onClick: () => void;
}) {
  const inMonth = isSameMonth(day, currentMonth);
  const today = isToday(day);
  const MAX_VISIBLE = 3;

  return (
    <div
      onClick={onClick}
      className={cn(
        "relative min-h-[110px] p-2 border-r border-b border-border cursor-pointer transition-colors",
        inMonth ? "bg-background hover:bg-muted/20" : "bg-muted/10",
        selected && "ring-1 ring-inset ring-primary/50 bg-primary/5"
      )}
    >
      <div className={cn(
        "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium mb-1.5",
        today ? "bg-primary text-white" : inMonth ? "text-foreground" : "text-muted-foreground/40"
      )}>
        {format(day, "d")}
      </div>

      <div className="space-y-0.5">
        {posts.slice(0, MAX_VISIBLE).map(p => <PostChip key={p.id} post={p} />)}
        {posts.length > MAX_VISIBLE && (
          <div className="text-[10px] text-muted-foreground pl-1">+{posts.length - MAX_VISIBLE} more</div>
        )}
      </div>
    </div>
  );
}

export default function ContentCalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [filterPlatform, setFilterPlatform] = useState<Platform>("all");
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const filteredPosts = useMemo(() => {
    if (filterPlatform === "all") return POSTS;
    return POSTS.filter(p => p.platform === filterPlatform);
  }, [filterPlatform]);

  const postsByDate = useMemo(() => {
    const map = new Map<string, CalendarPost[]>();
    filteredPosts.forEach(post => {
      const list = map.get(post.date) ?? [];
      list.push(post);
      map.set(post.date, list);
    });
    return map;
  }, [filteredPosts]);

  const selectedDayPosts = selectedDay
    ? (postsByDate.get(format(selectedDay, "yyyy-MM-dd")) ?? [])
    : [];

  const stats = useMemo(() => {
    const all = filteredPosts;
    return {
      total: all.length,
      scheduled: all.filter(p => p.status === "scheduled").length,
      published: all.filter(p => p.status === "published").length,
    };
  }, [filteredPosts]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-border px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
            <CalendarDays className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Content Calendar</h1>
            <p className="text-xs text-muted-foreground">
              {stats.published} published · {stats.scheduled} scheduled
            </p>
          </div>
        </div>

        {/* Platform filters */}
        <div className="flex items-center gap-2">
          {PLATFORMS.map(p => {
            const active = filterPlatform === p.value;
            const cfg = p.value !== "all" ? PLATFORM_CONFIG[p.value] : null;
            const Icon = cfg?.icon ?? Globe;
            return (
              <button
                key={p.value}
                onClick={() => setFilterPlatform(p.value)}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? p.value === "all"
                      ? "bg-foreground text-background border-foreground"
                      : cn(cfg?.chip)
                    : "border-border text-muted-foreground hover:border-zinc-600 hover:text-foreground"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Calendar */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Month nav */}
          <div className="flex items-center justify-between px-6 py-3 border-b border-border">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCurrentMonth(m => subMonths(m, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-sm font-semibold">{format(currentMonth, "MMMM yyyy")}</h2>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCurrentMonth(m => addMonths(m, 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Day-of-week headers */}
          <div className="grid grid-cols-7 border-b border-border">
            {WEEKDAYS.map(d => (
              <div key={d} className="px-2 py-2 text-xs font-medium text-muted-foreground border-r border-border last:border-r-0">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-7">
              {calendarDays.map(day => {
                const key = format(day, "yyyy-MM-dd");
                const dayPosts = postsByDate.get(key) ?? [];
                const isSelected = selectedDay ? isSameDay(day, selectedDay) : false;
                return (
                  <DayCell
                    key={key}
                    day={day}
                    posts={dayPosts}
                    currentMonth={currentMonth}
                    selected={isSelected}
                    onClick={() => setSelectedDay(isSelected ? null : day)}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Day detail panel */}
        <div className="w-64 border-l border-border bg-card flex flex-col shrink-0">
          {selectedDay ? (
            <>
              <div className="px-5 py-4 border-b border-border">
                <p className="text-sm font-semibold">{format(selectedDay, "EEEE, MMM d")}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{selectedDayPosts.length} posts</p>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {selectedDayPosts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                    <CalendarDays className="h-8 w-8 mb-2 opacity-20" />
                    <p className="text-xs">Nothing scheduled</p>
                  </div>
                ) : selectedDayPosts.map(post => {
                  const cfg = PLATFORM_CONFIG[post.platform as Exclude<Platform, "all">];
                  const Icon = cfg.icon;
                  return (
                    <div key={post.id} className={cn("rounded-lg border p-3", cfg.chip)}>
                      <div className="flex items-center gap-2 mb-1.5">
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="text-xs font-medium truncate flex-1">{post.type}</span>
                        <span className={cn(
                          "text-[10px] px-1.5 py-0.5 rounded-full",
                          post.status === "published" ? "bg-green-400/20 text-green-300" : "bg-yellow-400/20 text-yellow-300"
                        )}>
                          {post.status === "published" ? "Live" : "Sched."}
                        </span>
                      </div>
                      <p className="text-xs leading-snug mb-1">{post.title}</p>
                      {post.time && <p className="text-[10px] opacity-60">{post.time}</p>}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6 text-center">
              <CalendarDays className="h-10 w-10 mb-3 opacity-20" />
              <p className="text-xs">Click a day to see scheduled posts</p>
            </div>
          )}

          {/* Legend */}
          <div className="border-t border-border p-4 space-y-2">
            <p className="text-xs font-medium text-muted-foreground mb-2">Platforms</p>
            {Object.entries(PLATFORM_CONFIG).map(([key, cfg]) => {
              const Icon = cfg.icon;
              return (
                <div key={key} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className={cn("h-2 w-2 rounded-full", cfg.dot)} />
                  <Icon className="h-3 w-3" />
                  {cfg.label}
                </div>
              );
            })}
            <div className="pt-2 flex gap-4">
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400" />Published
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 opacity-60" />Scheduled
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
