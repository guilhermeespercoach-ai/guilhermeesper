import { Instagram } from "lucide-react";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata = {
  title: "Instagram Manager | CMS Dashboard",
};

const features = [
  "Schedule and publish posts, reels, and stories",
  "Manage comments and DMs from a unified inbox",
  "Track likes, reach, impressions, and saves per post",
  "Hashtag research and performance analytics",
  "Bulk upload and media library management",
  "Auto-caption generation with AI assistance",
];

export default function InstagramManagerPage() {
  return (
    <PlaceholderPage
      title="Instagram Manager"
      description="Manage your Instagram presence, schedule content, and engage with your audience."
      icon={Instagram}
      features={features}
    />
  );
}
