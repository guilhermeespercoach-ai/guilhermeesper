import { Newspaper } from "lucide-react";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata = {
  title: "News Consolidator | CMS Dashboard",
};

const features = [
  "Aggregate news from RSS feeds and custom sources",
  "AI-powered relevance filtering and summarization",
  "Save articles and organize into topic collections",
  "Convert articles into content ideas with one click",
  "Trending topic detection in your niche",
  "Daily digest email with curated highlights",
];

export default function NewsConsolidatorPage() {
  return (
    <PlaceholderPage
      title="News Consolidator"
      description="Stay on top of industry news, trends, and inspiration from curated sources."
      icon={Newspaper}
      features={features}
    />
  );
}
