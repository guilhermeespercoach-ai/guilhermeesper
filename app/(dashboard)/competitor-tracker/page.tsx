"use client";

import { useState, useMemo } from "react";
import {
  Users, Plus, Trash2, ArrowUpDown, ArrowUp, ArrowDown,
  Instagram, Youtube, Twitter, TrendingUp, TrendingDown,
  Minus, ExternalLink, Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type Platform = "instagram" | "youtube" | "twitter";
type SortKey = "handle" | "followers" | "engagementRate" | "postsPerWeek" | "followerGrowth" | "platform";
type SortDir = "asc" | "desc";

interface Competitor {
  id: string;
  handle: string;
  name: string;
  platform: Platform;
  followers: number;
  following: number;
  postsPerWeek: number;
  engagementRate: number;
  followerGrowth: number; // % last 30 days
  avgLikes: number;
  avgComments: number;
  recentPosts: { date: string; type: string; likes: number; comments: number }[];
  addedAt: string;
}

const PLATFORM_CONFIG: Record<Platform, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  instagram: { label: "Instagram", icon: Instagram, color: "text-pink-400", bg: "bg-pink-400/10" },
  youtube: { label: "YouTube", icon: Youtube, color: "text-red-400", bg: "bg-red-400/10" },
  twitter: { label: "Twitter / X", icon: Twitter, color: "text-sky-400", bg: "bg-sky-400/10" },
};

const INITIAL_COMPETITORS: Competitor[] = [
  {
    id: "1", handle: "@techcrunch", name: "TechCrunch", platform: "twitter",
    followers: 12400000, following: 2400, postsPerWeek: 42, engagementRate: 1.2,
    followerGrowth: 0.8, avgLikes: 340, avgComments: 89, addedAt: "2026-03-01",
    recentPosts: [
      { date: "Mar 18", type: "Tweet", likes: 420, comments: 102 },
      { date: "Mar 17", type: "Tweet", likes: 280, comments: 67 },
      { date: "Mar 16", type: "Thread", likes: 890, comments: 234 },
    ],
  },
  {
    id: "2", handle: "@mkbhd", name: "MKBHD", platform: "youtube",
    followers: 18900000, following: 210, postsPerWeek: 2, engagementRate: 4.7,
    followerGrowth: 1.4, avgLikes: 145000, avgComments: 3400, addedAt: "2026-03-05",
    recentPosts: [
      { date: "Mar 15", type: "Video", likes: 156000, comments: 4200 },
      { date: "Mar 8", type: "Short", likes: 98000, comments: 1800 },
      { date: "Mar 1", type: "Video", likes: 201000, comments: 5100 },
    ],
  },
  {
    id: "3", handle: "@garyvee", name: "Gary Vaynerchuk", platform: "instagram",
    followers: 10200000, following: 3100, postsPerWeek: 14, engagementRate: 2.3,
    followerGrowth: -0.2, avgLikes: 23400, avgComments: 650, addedAt: "2026-03-08",
    recentPosts: [
      { date: "Mar 18", type: "Reel", likes: 34200, comments: 890 },
      { date: "Mar 17", type: "Post", likes: 18700, comments: 420 },
      { date: "Mar 16", type: "Story", likes: 0, comments: 0 },
    ],
  },
  {
    id: "4", handle: "@hubspot", name: "HubSpot", platform: "instagram",
    followers: 890000, following: 1200, postsPerWeek: 7, engagementRate: 1.8,
    followerGrowth: 2.1, avgLikes: 1620, avgComments: 48, addedAt: "2026-03-10",
    recentPosts: [
      { date: "Mar 18", type: "Carousel", likes: 2100, comments: 67 },
      { date: "Mar 15", type: "Reel", likes: 3400, comments: 89 },
      { date: "Mar 12", type: "Post", likes: 1200, comments: 34 },
    ],
  },
  {
    id: "5", handle: "@aiexplained", name: "AI Explained", platform: "youtube",
    followers: 1340000, following: 98, postsPerWeek: 1, engagementRate: 6.8,
    followerGrowth: 8.4, avgLikes: 52000, avgComments: 2100, addedAt: "2026-03-12",
    recentPosts: [
      { date: "Mar 14", type: "Video", likes: 67000, comments: 3200 },
      { date: "Mar 7", type: "Video", likes: 43000, comments: 1800 },
      { date: "Feb 28", type: "Short", likes: 28000, comments: 900 },
    ],
  },
];

function formatNumber(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

function GrowthBadge({ value }: { value: number }) {
  const color = value > 0 ? "text-green-400" : value < 0 ? "text-red-400" : "text-zinc-400";
  const Icon = value > 0 ? TrendingUp : value < 0 ? TrendingDown : Minus;
  return (
    <span className={cn("flex items-center gap-1 text-xs font-medium", color)}>
      <Icon className="h-3.5 w-3.5" />
      {value > 0 ? "+" : ""}{value.toFixed(1)}%
    </span>
  );
}

function SortButton({ sortKey, current, dir, onClick }: { sortKey: SortKey; current: SortKey; dir: SortDir; onClick: () => void }) {
  const active = sortKey === current;
  return (
    <button onClick={onClick} className="flex items-center gap-1 hover:text-foreground transition-colors">
      {active ? (dir === "asc" ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />) : <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />}
    </button>
  );
}

function AddCompetitorForm({ onAdd, onClose }: { onAdd: (c: Competitor) => void; onClose: () => void }) {
  const [handle, setHandle] = useState("");
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState<Platform>("instagram");

  const handleAdd = () => {
    if (!handle.trim() || !name.trim()) return;
    const newComp: Competitor = {
      id: Date.now().toString(),
      handle: handle.startsWith("@") ? handle : `@${handle}`,
      name,
      platform,
      followers: Math.floor(50000 + Math.random() * 500000),
      following: Math.floor(100 + Math.random() * 2000),
      postsPerWeek: Math.floor(2 + Math.random() * 14),
      engagementRate: parseFloat((1 + Math.random() * 6).toFixed(1)),
      followerGrowth: parseFloat((-1 + Math.random() * 5).toFixed(1)),
      avgLikes: Math.floor(500 + Math.random() * 5000),
      avgComments: Math.floor(20 + Math.random() * 300),
      addedAt: new Date().toISOString().split("T")[0],
      recentPosts: [
        { date: "Mar 18", type: "Post", likes: Math.floor(500 + Math.random() * 3000), comments: Math.floor(20 + Math.random() * 200) },
        { date: "Mar 15", type: "Reel", likes: Math.floor(800 + Math.random() * 5000), comments: Math.floor(30 + Math.random() * 300) },
        { date: "Mar 12", type: "Post", likes: Math.floor(400 + Math.random() * 2000), comments: Math.floor(15 + Math.random() * 150) },
      ],
    };
    onAdd(newComp);
    onClose();
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Platform</label>
        <Select value={platform} onValueChange={v => setPlatform(v as Platform)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="instagram">Instagram</SelectItem>
            <SelectItem value="youtube">YouTube</SelectItem>
            <SelectItem value="twitter">Twitter / X</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Display Name</label>
        <Input placeholder="e.g. HubSpot" value={name} onChange={e => setName(e.target.value)} />
      </div>
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Handle</label>
        <Input placeholder="@handle or channel name" value={handle} onChange={e => setHandle(e.target.value)} />
      </div>
      <p className="text-xs text-muted-foreground bg-muted/50 rounded-lg p-3">
        Public metrics (followers, engagement, posting frequency) will be fetched from available public data.
        Simulated data is shown until API integration is configured.
      </p>
      <div className="flex gap-3 pt-1">
        <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
        <Button onClick={handleAdd} className="flex-1 bg-primary hover:bg-primary/90" disabled={!handle.trim() || !name.trim()}>
          Add Competitor
        </Button>
      </div>
    </div>
  );
}

export default function CompetitorTrackerPage() {
  const [competitors, setCompetitors] = useState<Competitor[]>(INITIAL_COMPETITORS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("followers");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [filterPlatform, setFilterPlatform] = useState<Platform | "all">("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(INITIAL_COMPETITORS[0].id);

  const handleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("desc"); }
  };

  const filtered = useMemo(() => {
    let list = competitors;
    if (filterPlatform !== "all") list = list.filter(c => c.platform === filterPlatform);
    if (search) list = list.filter(c =>
      c.handle.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase())
    );
    return [...list].sort((a, b) => {
      let va = a[sortKey as keyof Competitor];
      let vb = b[sortKey as keyof Competitor];
      if (typeof va === "string") va = va.toLowerCase();
      if (typeof vb === "string") vb = vb.toLowerCase();
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [competitors, filterPlatform, search, sortKey, sortDir]);

  const selected = competitors.find(c => c.id === selectedId);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-border px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
            <Users className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Competitor Tracker</h1>
            <p className="text-xs text-muted-foreground">{competitors.length} competitors tracked</p>
          </div>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 gap-2"><Plus className="h-4 w-4" /> Add Competitor</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Competitor</DialogTitle></DialogHeader>
            <AddCompetitorForm onAdd={c => setCompetitors(prev => [...prev, c])} onClose={() => setDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main table */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Filters */}
          <div className="flex items-center gap-3 px-8 py-4 border-b border-border">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input placeholder="Search competitors..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={filterPlatform} onValueChange={v => setFilterPlatform(v as Platform | "all")}>
              <SelectTrigger className="w-40"><SelectValue placeholder="All Platforms" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                <SelectItem value="instagram">Instagram</SelectItem>
                <SelectItem value="youtube">YouTube</SelectItem>
                <SelectItem value="twitter">Twitter / X</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-background border-b border-border">
                <tr>
                  {[
                    { key: "handle" as SortKey, label: "Account" },
                    { key: "platform" as SortKey, label: "Platform" },
                    { key: "followers" as SortKey, label: "Followers" },
                    { key: "engagementRate" as SortKey, label: "Eng. Rate" },
                    { key: "postsPerWeek" as SortKey, label: "Posts/wk" },
                    { key: "followerGrowth" as SortKey, label: "30d Growth" },
                  ].map(col => (
                    <th key={col.key} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground first:pl-8">
                      <button onClick={() => handleSort(col.key)} className="flex items-center gap-1.5 hover:text-foreground transition-colors">
                        {col.label}
                        <SortButton sortKey={col.key} current={sortKey} dir={sortDir} onClick={() => handleSort(col.key)} />
                      </button>
                    </th>
                  ))}
                  <th className="px-4 py-3 pr-8 text-xs font-medium text-muted-foreground text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(comp => {
                  const pc = PLATFORM_CONFIG[comp.platform];
                  const PIcon = pc.icon;
                  const isSelected = comp.id === selectedId;
                  return (
                    <tr
                      key={comp.id}
                      onClick={() => setSelectedId(isSelected ? null : comp.id)}
                      className={cn("cursor-pointer transition-colors hover:bg-muted/30", isSelected && "bg-primary/5")}
                    >
                      <td className="px-4 py-3 pl-8">
                        <div>
                          <p className="font-medium text-foreground">{comp.name}</p>
                          <p className="text-xs text-muted-foreground">{comp.handle}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn("flex items-center gap-1.5 text-xs font-medium w-fit rounded-full px-2 py-1", pc.bg, pc.color)}>
                          <PIcon className="h-3 w-3" />{pc.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium">{formatNumber(comp.followers)}</td>
                      <td className="px-4 py-3">
                        <span className={cn("font-medium", comp.engagementRate >= 3 ? "text-green-400" : comp.engagementRate >= 1.5 ? "text-yellow-400" : "text-red-400")}>
                          {comp.engagementRate}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{comp.postsPerWeek}×</td>
                      <td className="px-4 py-3"><GrowthBadge value={comp.followerGrowth} /></td>
                      <td className="px-4 py-3 pr-8 text-right">
                        <button
                          onClick={e => { e.stopPropagation(); setCompetitors(prev => prev.filter(c => c.id !== comp.id)); if (selectedId === comp.id) setSelectedId(null); }}
                          className="text-muted-foreground hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                <Users className="h-10 w-10 mb-3 opacity-20" />
                <p className="text-sm">No competitors found</p>
              </div>
            )}
          </div>
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="w-72 border-l border-border bg-card flex flex-col overflow-y-auto shrink-0">
            <div className="p-5 border-b border-border">
              <div className="flex items-center gap-3 mb-1">
                <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", PLATFORM_CONFIG[selected.platform].bg)}>
                  {(() => { const I = PLATFORM_CONFIG[selected.platform].icon; return <I className={cn("h-4 w-4", PLATFORM_CONFIG[selected.platform].color)} />; })()}
                </div>
                <div>
                  <p className="font-semibold text-sm">{selected.name}</p>
                  <p className="text-xs text-muted-foreground">{selected.handle}</p>
                </div>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Followers", value: formatNumber(selected.followers) },
                  { label: "Following", value: formatNumber(selected.following) },
                  { label: "Eng. Rate", value: `${selected.engagementRate}%` },
                  { label: "Posts/wk", value: `${selected.postsPerWeek}×` },
                  { label: "Avg Likes", value: formatNumber(selected.avgLikes) },
                  { label: "Avg Comments", value: formatNumber(selected.avgComments) },
                ].map(item => (
                  <div key={item.label} className="rounded-lg bg-muted/50 p-3">
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                    <p className="text-sm font-semibold mt-0.5">{item.value}</p>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">30-day Growth</p>
                <GrowthBadge value={selected.followerGrowth} />
              </div>

              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Recent Posts</p>
                <div className="space-y-2">
                  {selected.recentPosts.map((post, i) => (
                    <div key={i} className="rounded-lg bg-muted/50 p-3 text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-muted-foreground">{post.date}</span>
                        <span className="text-primary font-medium">{post.type}</span>
                      </div>
                      <div className="flex gap-3 text-muted-foreground">
                        <span>♥ {formatNumber(post.likes)}</span>
                        <span>💬 {formatNumber(post.comments)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button variant="outline" size="sm" className="w-full gap-2 text-xs">
                <ExternalLink className="h-3.5 w-3.5" /> View Profile
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
