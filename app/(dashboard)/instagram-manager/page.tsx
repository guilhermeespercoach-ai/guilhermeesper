"use client";

import { useState } from "react";
import {
  Plus,
  Image as ImageIcon,
  Film,
  Layers,
  Sparkles,
  Calendar,
  Clock,
  MoreHorizontal,
  Instagram,
  Edit2,
  Trash2,
  ChevronDown,
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

type PostType = "post" | "reel" | "story" | "carousel";
type PostStatus = "scheduled" | "draft" | "published" | "backlog";

interface Post {
  id: string;
  caption: string;
  type: PostType;
  status: PostStatus;
  scheduledDate?: string;
  scheduledTime?: string;
  hashtags: string;
  createdAt: string;
}

const INITIAL_POSTS: Post[] = [
  { id: "1", caption: "Behind the scenes of our latest shoot 📸 The team worked incredibly hard on this one.", type: "carousel", status: "scheduled", scheduledDate: "2026-03-21", scheduledTime: "10:00", hashtags: "#behindthescenes #photography", createdAt: "2026-03-19" },
  { id: "2", caption: "New product drop! Can't wait to share this with you all 🎉", type: "reel", status: "scheduled", scheduledDate: "2026-03-22", scheduledTime: "18:00", hashtags: "#newproduct #launch", createdAt: "2026-03-19" },
  { id: "3", caption: "Morning routine that changed my life ✨", type: "reel", status: "draft", hashtags: "#morningroutine #lifestyle", createdAt: "2026-03-18" },
  { id: "4", caption: "Coffee + good vibes only ☕", type: "post", status: "draft", hashtags: "#coffee #lifestyle", createdAt: "2026-03-17" },
  { id: "5", caption: "Thank you for 10k followers! 🙏 This community means everything.", type: "post", status: "published", scheduledDate: "2026-03-15", scheduledTime: "12:00", hashtags: "#milestone #thankyou", createdAt: "2026-03-14" },
  { id: "6", caption: "Our most requested tutorial is finally here!", type: "reel", status: "published", scheduledDate: "2026-03-10", scheduledTime: "09:00", hashtags: "#tutorial #howto", createdAt: "2026-03-09" },
  { id: "7", caption: "Summer collection ideas — swimwear lookbook", type: "carousel", status: "backlog", hashtags: "#summer #fashion", createdAt: "2026-03-16" },
  { id: "8", caption: "Collaboration with [brand] — teaser", type: "story", status: "backlog", hashtags: "#collab #partnership", createdAt: "2026-03-15" },
  { id: "9", caption: "Day in my life: NYC edition 🗽", type: "reel", status: "backlog", hashtags: "#dayinmylife #nyc", createdAt: "2026-03-12" },
];

const POST_TYPE_CONFIG: Record<PostType, { label: string; icon: React.ElementType; color: string }> = {
  post: { label: "Post", icon: ImageIcon, color: "text-blue-400" },
  reel: { label: "Reel", icon: Film, color: "text-pink-400" },
  story: { label: "Story", icon: Sparkles, color: "text-yellow-400" },
  carousel: { label: "Carousel", icon: Layers, color: "text-purple-400" },
};

const STATUS_CONFIG: Record<PostStatus, { label: string; color: string; bg: string }> = {
  scheduled: { label: "Scheduled", color: "text-blue-400", bg: "bg-blue-400/10 border-blue-400/20" },
  draft: { label: "Draft", color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/20" },
  published: { label: "Published", color: "text-green-400", bg: "bg-green-400/10 border-green-400/20" },
  backlog: { label: "Backlog", color: "text-zinc-400", bg: "bg-zinc-400/10 border-zinc-400/20" },
};

function PostCard({ post, onEdit, onDelete, onStatusChange }: {
  post: Post;
  onEdit: (post: Post) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: PostStatus) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const typeConfig = POST_TYPE_CONFIG[post.type];
  const statusConfig = STATUS_CONFIG[post.status];
  const TypeIcon = typeConfig.icon;

  return (
    <div className="group relative rounded-xl border border-border bg-card p-4 hover:border-zinc-600 transition-colors">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted">
            <TypeIcon className={cn("h-3.5 w-3.5", typeConfig.color)} />
          </div>
          <span className="text-xs font-medium text-muted-foreground">{typeConfig.label}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full border", statusConfig.bg, statusConfig.color)}>
            {statusConfig.label}
          </span>
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="opacity-0 group-hover:opacity-100 flex h-6 w-6 items-center justify-center rounded-md hover:bg-muted transition-opacity"
            >
              <MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-7 z-10 w-40 rounded-lg border border-border bg-card shadow-xl">
                <button onClick={() => { onEdit(post); setMenuOpen(false); }} className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors">
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </button>
                {(["scheduled", "draft", "published", "backlog"] as PostStatus[]).filter(s => s !== post.status).map(s => (
                  <button key={s} onClick={() => { onStatusChange(post.id, s); setMenuOpen(false); }} className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors capitalize">
                    <ChevronDown className="h-3.5 w-3.5" /> Move to {s}
                  </button>
                ))}
                <button onClick={() => { onDelete(post.id); setMenuOpen(false); }} className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-muted transition-colors">
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Media placeholder */}
      <div className="mb-3 h-32 rounded-lg bg-muted/50 flex items-center justify-center border border-border/50">
        <TypeIcon className={cn("h-8 w-8 opacity-20", typeConfig.color)} />
      </div>

      {/* Caption */}
      <p className="text-sm text-foreground line-clamp-2 mb-2">{post.caption}</p>
      {post.hashtags && <p className="text-xs text-primary/70 line-clamp-1 mb-3">{post.hashtags}</p>}

      {/* Footer */}
      {(post.scheduledDate || post.status === "draft") && (
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {post.scheduledDate && (
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {format(new Date(post.scheduledDate), "MMM d")}
            </span>
          )}
          {post.scheduledTime && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {post.scheduledTime}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function PostForm({ post, onSave, onClose }: {
  post?: Post;
  onSave: (data: Omit<Post, "id" | "createdAt">) => void;
  onClose: () => void;
}) {
  const [caption, setCaption] = useState(post?.caption ?? "");
  const [type, setType] = useState<PostType>(post?.type ?? "post");
  const [status, setStatus] = useState<PostStatus>(post?.status ?? "draft");
  const [scheduledDate, setScheduledDate] = useState(post?.scheduledDate ?? "");
  const [scheduledTime, setScheduledTime] = useState(post?.scheduledTime ?? "");
  const [hashtags, setHashtags] = useState(post?.hashtags ?? "");

  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Caption</label>
        <Textarea
          placeholder="Write your caption..."
          value={caption}
          onChange={e => setCaption(e.target.value)}
          className="min-h-[100px]"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Hashtags</label>
        <Input
          placeholder="#hashtag1 #hashtag2"
          value={hashtags}
          onChange={e => setHashtags(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Post Type</label>
          <Select value={type} onValueChange={v => setType(v as PostType)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="post">Post</SelectItem>
              <SelectItem value="reel">Reel</SelectItem>
              <SelectItem value="story">Story</SelectItem>
              <SelectItem value="carousel">Carousel</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Status</label>
          <Select value={status} onValueChange={v => setStatus(v as PostStatus)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="backlog">Backlog</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      {status === "scheduled" && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Date</label>
            <Input type="date" value={scheduledDate} onChange={e => setScheduledDate(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Time</label>
            <Input type="time" value={scheduledTime} onChange={e => setScheduledTime(e.target.value)} />
          </div>
        </div>
      )}
      <div className="flex gap-3 pt-2">
        <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
        <Button
          onClick={() => onSave({ caption, type, status, scheduledDate, scheduledTime, hashtags })}
          className="flex-1 bg-primary hover:bg-primary/90"
          disabled={!caption.trim()}
        >
          {post ? "Save Changes" : "Add Post"}
        </Button>
      </div>
    </div>
  );
}

const TABS: { value: PostStatus; label: string }[] = [
  { value: "scheduled", label: "Scheduled" },
  { value: "draft", label: "Drafts" },
  { value: "published", label: "Published" },
  { value: "backlog", label: "Backlog" },
];

export default function InstagramManagerPage() {
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | undefined>(undefined);

  const handleSave = (data: Omit<Post, "id" | "createdAt">) => {
    if (editingPost) {
      setPosts(prev => prev.map(p => p.id === editingPost.id ? { ...p, ...data } : p));
    } else {
      const newPost: Post = { ...data, id: Date.now().toString(), createdAt: new Date().toISOString().split("T")[0] };
      setPosts(prev => [newPost, ...prev]);
    }
    setDialogOpen(false);
    setEditingPost(undefined);
  };

  const handleEdit = (post: Post) => { setEditingPost(post); setDialogOpen(true); };
  const handleDelete = (id: string) => setPosts(prev => prev.filter(p => p.id !== id));
  const handleStatusChange = (id: string, status: PostStatus) => setPosts(prev => prev.map(p => p.id === id ? { ...p, status } : p));

  const getCount = (status: PostStatus) => posts.filter(p => p.status === status).length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-border px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
            <Instagram className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Instagram Manager</h1>
            <p className="text-xs text-muted-foreground">{posts.length} total posts</p>
          </div>
        </div>
        <Dialog open={dialogOpen} onOpenChange={open => { setDialogOpen(open); if (!open) setEditingPost(undefined); }}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 gap-2">
              <Plus className="h-4 w-4" /> New Post
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingPost ? "Edit Post" : "New Post Idea"}</DialogTitle>
            </DialogHeader>
            <PostForm post={editingPost} onSave={handleSave} onClose={() => { setDialogOpen(false); setEditingPost(undefined); }} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs */}
      <div className="flex-1 overflow-hidden">
        <Tabs defaultValue="scheduled" className="h-full flex flex-col">
          <div className="px-8 pt-4 border-b border-border">
            <TabsList className="bg-transparent p-0 gap-1 h-auto">
              {TABS.map(tab => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="data-[state=active]:bg-muted data-[state=active]:text-foreground rounded-lg px-4 py-2 text-sm text-muted-foreground"
                >
                  {tab.label}
                  <span className="ml-2 text-xs bg-muted rounded-full px-1.5 py-0.5">{getCount(tab.value)}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {TABS.map(tab => (
            <TabsContent key={tab.value} value={tab.value} className="flex-1 overflow-y-auto px-8 py-6 mt-0">
              {posts.filter(p => p.status === tab.value).length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                  <ImageIcon className="h-10 w-10 mb-3 opacity-20" />
                  <p className="text-sm">No {tab.label.toLowerCase()} posts yet</p>
                  <p className="text-xs mt-1">Click &ldquo;New Post&rdquo; to add one</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {posts.filter(p => p.status === tab.value).map(post => (
                    <PostCard key={post.id} post={post} onEdit={handleEdit} onDelete={handleDelete} onStatusChange={handleStatusChange} />
                  ))}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
