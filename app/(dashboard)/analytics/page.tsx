"use client";

import { useState } from "react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { format, subDays } from "date-fns";
import {
  BarChart3, TrendingUp, Users, Eye, Heart, Calendar,
  ArrowUpRight, ArrowDownRight, ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// ── Mock data (replace with Metricool API responses) ──────────────────────────
function generateDailyData(days: number) {
  const data = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(new Date(), i);
    data.push({
      date: format(date, "MMM d"),
      impressions: Math.floor(3000 + Math.random() * 8000),
      reach: Math.floor(2000 + Math.random() * 5000),
      engagement: parseFloat((1.8 + Math.random() * 4).toFixed(2)),
      followers: Math.floor(100 + Math.random() * 300),
    });
  }
  return data;
}

function generateWeeklyImpressions() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return days.map(day => ({
    day,
    posts: Math.floor(5000 + Math.random() * 15000),
    reels: Math.floor(8000 + Math.random() * 25000),
    stories: Math.floor(2000 + Math.random() * 8000),
  }));
}

const TOP_POSTS = [
  { id: "1", type: "Reel", caption: "Morning routine that changed my life ✨", impressions: 48200, engagement: 8.4, likes: 3240, comments: 187, date: "Mar 15" },
  { id: "2", type: "Carousel", caption: "Behind the scenes of our latest shoot 📸", impressions: 31500, engagement: 6.1, likes: 1920, comments: 94, date: "Mar 12" },
  { id: "3", type: "Post", caption: "Thank you for 10k followers! 🙏", impressions: 29800, engagement: 9.2, likes: 2740, comments: 318, date: "Mar 10" },
  { id: "4", type: "Reel", caption: "Our most requested tutorial is finally here!", impressions: 22100, engagement: 5.8, likes: 1280, comments: 76, date: "Mar 8" },
  { id: "5", type: "Story", caption: "Day in my life: NYC edition 🗽", impressions: 18600, engagement: 4.3, likes: 800, comments: 42, date: "Mar 5" },
];

const RANGE_OPTIONS = [
  { value: "7", label: "Last 7 days" },
  { value: "14", label: "Last 14 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
];

const METRICOOL_API_URL = "https://app.metricool.com/api/v1";

interface StatCardProps {
  label: string;
  value: string;
  change: number;
  icon: React.ElementType;
  iconColor: string;
  suffix?: string;
}

function StatCard({ label, value, change, icon: Icon, iconColor, suffix }: StatCardProps) {
  const positive = change >= 0;
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between mb-4">
        <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", iconColor)}>
          <Icon className="h-4.5 w-4.5" />
        </div>
        <span className={cn("flex items-center gap-1 text-xs font-medium", positive ? "text-green-400" : "text-red-400")}>
          {positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
          {Math.abs(change)}%
        </span>
      </div>
      <p className="text-2xl font-bold text-foreground">{value}{suffix}</p>
      <p className="text-xs text-muted-foreground mt-1">{label}</p>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-xl text-xs">
      <p className="font-medium text-foreground mb-1">{label}</p>
      {payload.map((entry: any) => (
        <p key={entry.name} style={{ color: entry.color }} className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: entry.color }} />
          {entry.name}: <span className="font-semibold">{entry.value.toLocaleString()}</span>
        </p>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const [range, setRange] = useState("30");
  const dailyData = generateDailyData(Number(range));
  const weeklyData = generateWeeklyImpressions();

  const totalImpressions = dailyData.reduce((s, d) => s + d.impressions, 0);
  const avgEngagement = (dailyData.reduce((s, d) => s + d.engagement, 0) / dailyData.length).toFixed(2);
  const totalFollowers = dailyData.reduce((s, d) => s + d.followers, 0);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-border px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
            <BarChart3 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Analytics</h1>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              Powered by Metricool
              <ExternalLink className="h-3 w-3" />
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger className="w-36">
              <Calendar className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RANGE_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="gap-2 text-xs" onClick={() => window.open(METRICOOL_API_URL, "_blank")}>
            <ExternalLink className="h-3.5 w-3.5" /> Open Metricool
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-8 space-y-6">
        {/* Metricool notice */}
        <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-xs text-muted-foreground flex items-center gap-2">
          <ExternalLink className="h-3.5 w-3.5 text-primary shrink-0" />
          Connect your Metricool account to replace mock data with real metrics.
          Configure <code className="text-primary bg-primary/10 rounded px-1 py-0.5">METRICOOL_TOKEN</code> in your environment variables.
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total Impressions" value={totalImpressions.toLocaleString()} change={12.4} icon={Eye} iconColor="bg-blue-500/10 text-blue-400" />
          <StatCard label="Avg Engagement Rate" value={avgEngagement} suffix="%" change={-2.1} icon={Heart} iconColor="bg-pink-500/10 text-pink-400" />
          <StatCard label="New Followers" value={totalFollowers.toLocaleString()} change={8.7} icon={Users} iconColor="bg-green-500/10 text-green-400" />
          <StatCard label="Total Reach" value={(Math.round(totalImpressions * 0.65)).toLocaleString()} change={5.3} icon={TrendingUp} iconColor="bg-purple-500/10 text-purple-400" />
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Impressions over time */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold mb-1">Impressions & Reach</h2>
            <p className="text-xs text-muted-foreground mb-4">Daily performance over the selected period</p>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={dailyData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#71717a" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10, fill: "#71717a" }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                <Line type="monotone" dataKey="impressions" stroke="#a855f7" strokeWidth={2} dot={false} name="Impressions" />
                <Line type="monotone" dataKey="reach" stroke="#3b82f6" strokeWidth={2} dot={false} name="Reach" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Engagement rate */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold mb-1">Engagement Rate</h2>
            <p className="text-xs text-muted-foreground mb-4">Daily engagement % over the selected period</p>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={dailyData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#71717a" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10, fill: "#71717a" }} tickLine={false} axisLine={false} unit="%" />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="engagement" stroke="#f472b6" strokeWidth={2} dot={false} name="Engagement %" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Content by type impressions */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold mb-1">Impressions by Content Type</h2>
            <p className="text-xs text-muted-foreground mb-4">Average weekly breakdown: Posts, Reels & Stories</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weeklyData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#71717a" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#71717a" }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                <Bar dataKey="posts" fill="#3b82f6" radius={[3, 3, 0, 0]} name="Posts" />
                <Bar dataKey="reels" fill="#a855f7" radius={[3, 3, 0, 0]} name="Reels" />
                <Bar dataKey="stories" fill="#f472b6" radius={[3, 3, 0, 0]} name="Stories" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Follower growth */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold mb-1">Follower Growth</h2>
            <p className="text-xs text-muted-foreground mb-4">New followers per day over the selected period</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={dailyData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#71717a" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10, fill: "#71717a" }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="followers" fill="#4ade80" radius={[3, 3, 0, 0]} name="New Followers" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top performing posts */}
        <div className="rounded-xl border border-border bg-card">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold">Top Performing Posts</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Ranked by impressions in the selected period</p>
          </div>
          <div className="divide-y divide-border">
            {TOP_POSTS.map((post, i) => (
              <div key={post.id} className="flex items-center gap-4 px-5 py-3 hover:bg-muted/30 transition-colors">
                <span className="text-xs font-bold text-muted-foreground w-4 shrink-0">#{i + 1}</span>
                <div className="h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{post.caption}</p>
                  <p className="text-xs text-muted-foreground">{post.type} · {post.date}</p>
                </div>
                <div className="flex gap-6 text-xs shrink-0">
                  <div className="text-center">
                    <p className="font-semibold text-foreground">{post.impressions.toLocaleString()}</p>
                    <p className="text-muted-foreground">Impressions</p>
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-pink-400">{post.engagement}%</p>
                    <p className="text-muted-foreground">Engagement</p>
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-foreground">{post.likes.toLocaleString()}</p>
                    <p className="text-muted-foreground">Likes</p>
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-foreground">{post.comments}</p>
                    <p className="text-muted-foreground">Comments</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
