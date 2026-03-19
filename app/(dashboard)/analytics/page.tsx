import { BarChart3 } from "lucide-react";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata = {
  title: "Analytics | CMS Dashboard",
};

const features = [
  "Follower growth and demographics breakdown",
  "Engagement rate trends over time",
  "Best performing content analysis",
  "Reach and impressions reports",
  "Story views and swipe-up analytics",
  "Exportable reports in PDF and CSV formats",
];

export default function AnalyticsPage() {
  return (
    <PlaceholderPage
      title="Analytics"
      description="Deep-dive into performance metrics, audience insights, and content effectiveness."
      icon={BarChart3}
      features={features}
    />
  );
}
