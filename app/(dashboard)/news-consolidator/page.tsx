"use client";

import { useState, useMemo } from "react";
import {
  Newspaper, ExternalLink, Clock, Search, RefreshCw, Rss,
  Tag, BookmarkPlus, Share2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Topic = "tools" | "research" | "business" | "product" | "community";

interface Article {
  id: string;
  title: string;
  source: string;
  sourceUrl: string;
  publishedAt: string;
  summary: string;
  topic: Topic;
  readTime: number;
  imageColor: string;
  saved: boolean;
}

const TOPIC_CONFIG: Record<Topic, { label: string; color: string; bg: string; border: string }> = {
  tools: { label: "Tools", color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/20" },
  research: { label: "Research", color: "text-purple-400", bg: "bg-purple-400/10", border: "border-purple-400/20" },
  business: { label: "Business", color: "text-green-400", bg: "bg-green-400/10", border: "border-green-400/20" },
  product: { label: "Product", color: "text-yellow-400", bg: "bg-yellow-400/10", border: "border-yellow-400/20" },
  community: { label: "Community", color: "text-pink-400", bg: "bg-pink-400/10", border: "border-pink-400/20" },
};

const RSS_SOURCES = [
  { name: "TechCrunch", url: "https://techcrunch.com/feed/", active: true },
  { name: "The Verge", url: "https://www.theverge.com/rss/index.xml", active: true },
  { name: "Product Hunt", url: "https://www.producthunt.com/feed", active: true },
  { name: "HackerNews", url: "https://hnrss.org/frontpage", active: false },
  { name: "Marketing Week", url: "https://www.marketingweek.com/feed/", active: true },
];

const SAMPLE_ARTICLES: Article[] = [
  {
    id: "1", topic: "tools", source: "TechCrunch", sourceUrl: "#",
    title: "Anthropic releases Claude 3.7 with extended thinking — the most capable model yet",
    summary: "Anthropic's latest flagship model introduces a hybrid reasoning mode that lets it switch between rapid responses and deep multi-step thinking, outperforming competitors on coding, math, and instruction-following benchmarks.",
    publishedAt: "2026-03-19T08:30:00Z", readTime: 4, imageColor: "#7c3aed", saved: false,
  },
  {
    id: "2", topic: "research", source: "The Verge", sourceUrl: "#",
    title: "Study: AI-generated content now accounts for 12% of all published online articles",
    summary: "A new Stanford study tracking 2 million articles across 500 news outlets found that AI-generated or AI-assisted content has grown 340% year over year, raising questions about transparency and authenticity in digital media.",
    publishedAt: "2026-03-19T07:00:00Z", readTime: 6, imageColor: "#2563eb", saved: true,
  },
  {
    id: "3", topic: "business", source: "Marketing Week", sourceUrl: "#",
    title: "Instagram Reels drive 3× more brand discovery than static posts in 2026 survey",
    summary: "A survey of 10,000 consumers aged 18-34 found that Reels are the #1 format for discovering new brands on Instagram, with short-form video content outperforming carousels and single images by a factor of three.",
    publishedAt: "2026-03-18T14:00:00Z", readTime: 5, imageColor: "#059669", saved: false,
  },
  {
    id: "4", topic: "tools", source: "Product Hunt", sourceUrl: "#",
    title: "Canva launches AI video generation — directly inside its design editor",
    summary: "Canva's new Dream Lab feature allows creators to generate B-roll footage, animated graphics, and short video clips using text prompts, without leaving the design canvas. Available to Pro users starting today.",
    publishedAt: "2026-03-18T11:00:00Z", readTime: 3, imageColor: "#d97706", saved: false,
  },
  {
    id: "5", topic: "research", source: "HackerNews", sourceUrl: "#",
    title: "GPT-5 technical report: what the architecture changes mean for content creators",
    summary: "OpenAI's GPT-5 technical report reveals significant improvements in instruction-following and long-context reasoning. We break down the implications for marketers, social media managers, and content teams.",
    publishedAt: "2026-03-18T09:30:00Z", readTime: 8, imageColor: "#7c3aed", saved: false,
  },
  {
    id: "6", topic: "business", source: "TechCrunch", sourceUrl: "#",
    title: "Meta's new algorithm update reportedly favors original content over reposts",
    summary: "Instagram and Facebook accounts that consistently post original content will now receive a significant ranking boost in the feed, according to sources familiar with Meta's latest algorithm changes rolling out this quarter.",
    publishedAt: "2026-03-17T16:00:00Z", readTime: 4, imageColor: "#059669", saved: true,
  },
  {
    id: "7", topic: "product", source: "The Verge", sourceUrl: "#",
    title: "Notion AI 2.0 brings automated content pipelines for social media teams",
    summary: "Notion's major update introduces AI-powered pipelines that can auto-draft, review, schedule, and analyze social media content — all within its project management interface. Teams can set triggers based on events, deadlines, or analytics thresholds.",
    publishedAt: "2026-03-17T12:00:00Z", readTime: 5, imageColor: "#d97706", saved: false,
  },
  {
    id: "8", topic: "community", source: "Marketing Week", sourceUrl: "#",
    title: "Creator economy crosses $500B as brand partnership rates surge 40%",
    summary: "New industry data shows the creator economy hit a $500B valuation milestone, driven by the explosion of micro-influencer campaigns and the growing preference brands have for authentic partnerships over traditional advertising.",
    publishedAt: "2026-03-16T10:00:00Z", readTime: 6, imageColor: "#ec4899", saved: false,
  },
  {
    id: "9", topic: "tools", source: "Product Hunt", sourceUrl: "#",
    title: "Descript v5 adds real-time multi-speaker AI voice cloning for podcast editors",
    summary: "Descript's latest release lets podcast teams clone and edit individual speaker voices in a multi-track project, enabling post-production corrections without re-recording sessions.",
    publishedAt: "2026-03-15T15:00:00Z", readTime: 3, imageColor: "#2563eb", saved: false,
  },
];

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const ALL_TOPICS: (Topic | "all")[] = ["all", "tools", "research", "business", "product", "community"];

export default function NewsConsolidatorPage() {
  const [articles, setArticles] = useState<Article[]>(SAMPLE_ARTICLES);
  const [activeTopic, setActiveTopic] = useState<Topic | "all">("all");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    let list = articles;
    if (activeTopic !== "all") list = list.filter(a => a.topic === activeTopic);
    if (search) list = list.filter(a =>
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.summary.toLowerCase().includes(search.toLowerCase()) ||
      a.source.toLowerCase().includes(search.toLowerCase())
    );
    return list;
  }, [articles, activeTopic, search]);

  const toggleSave = (id: string) => setArticles(prev => prev.map(a => a.id === id ? { ...a, saved: !a.saved } : a));

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-border px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
            <Newspaper className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">News Consolidator</h1>
            <p className="text-xs text-muted-foreground">{RSS_SOURCES.filter(s => s.active).length} active RSS feeds · {articles.length} articles</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2 text-xs" onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
            {refreshing ? "Refreshing..." : "Refresh Feeds"}
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main feed */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Filters bar */}
          <div className="flex items-center gap-3 px-8 py-4 border-b border-border">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input placeholder="Search articles..." className="pl-9 h-8 text-xs" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="flex items-center gap-1.5">
              {ALL_TOPICS.map(topic => {
                const isAll = topic === "all";
                const cfg = isAll ? null : TOPIC_CONFIG[topic];
                const active = activeTopic === topic;
                return (
                  <button
                    key={topic}
                    onClick={() => setActiveTopic(topic)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      active
                        ? isAll
                          ? "bg-foreground text-background border-foreground"
                          : cn(cfg?.bg, cfg?.color, cfg?.border)
                        : "border-border text-muted-foreground hover:border-zinc-600 hover:text-foreground"
                    )}
                  >
                    {!isAll && <Tag className="h-3 w-3" />}
                    {isAll ? "All" : cfg?.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Articles */}
          <div className="flex-1 overflow-y-auto px-8 py-6 space-y-4">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                <Newspaper className="h-10 w-10 mb-3 opacity-20" />
                <p className="text-sm">No articles found</p>
              </div>
            ) : filtered.map(article => {
              const topicCfg = TOPIC_CONFIG[article.topic];
              return (
                <div key={article.id} className="group rounded-xl border border-border bg-card hover:border-zinc-600 transition-colors overflow-hidden">
                  <div className="flex gap-0">
                    {/* Color band */}
                    <div className="w-1 shrink-0" style={{ background: article.imageColor }} />

                    <div className="flex-1 p-5">
                      {/* Meta */}
                      <div className="flex items-center gap-3 mb-2.5">
                        <span className={cn("flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border", topicCfg.bg, topicCfg.color, topicCfg.border)}>
                          <Tag className="h-2.5 w-2.5" />{topicCfg.label}
                        </span>
                        <span className="text-xs font-semibold text-foreground">{article.source}</span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />{timeAgo(article.publishedAt)}
                        </span>
                        <span className="text-xs text-muted-foreground">{article.readTime} min read</span>
                      </div>

                      {/* Title */}
                      <h3 className="text-sm font-semibold text-foreground mb-2 leading-snug group-hover:text-primary transition-colors">
                        {article.title}
                      </h3>

                      {/* Summary */}
                      <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">
                        {article.summary}
                      </p>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" className="h-7 px-2.5 text-xs gap-1.5 text-muted-foreground hover:text-foreground">
                          <ExternalLink className="h-3 w-3" /> Read more
                        </Button>
                        <Button
                          variant="ghost" size="sm"
                          onClick={() => toggleSave(article.id)}
                          className={cn("h-7 px-2.5 text-xs gap-1.5 transition-colors", article.saved ? "text-primary" : "text-muted-foreground hover:text-foreground")}
                        >
                          <BookmarkPlus className="h-3 w-3" />
                          {article.saved ? "Saved" : "Save"}
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 px-2.5 text-xs gap-1.5 text-muted-foreground hover:text-foreground">
                          <Share2 className="h-3 w-3" /> Share
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RSS Sources sidebar */}
        <div className="w-56 border-l border-border bg-card flex flex-col shrink-0">
          <div className="px-4 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Rss className="h-3.5 w-3.5 text-primary" />
              <p className="text-xs font-semibold">RSS Sources</p>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {RSS_SOURCES.map(source => (
              <div key={source.name} className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-muted/50 transition-colors">
                <span className="text-xs text-foreground">{source.name}</span>
                <span className={cn("h-1.5 w-1.5 rounded-full", source.active ? "bg-green-400" : "bg-zinc-600")} />
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              Configure RSS endpoints in <code className="text-primary bg-primary/10 rounded px-1">.env</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
