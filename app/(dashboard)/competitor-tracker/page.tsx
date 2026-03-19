import { Users } from "lucide-react";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata = {
  title: "Competitor Tracker | CMS Dashboard",
};

const features = [
  "Monitor competitor Instagram accounts in real time",
  "Track follower growth and posting frequency",
  "Analyze top-performing competitor content",
  "Hashtag and keyword overlap analysis",
  "Engagement benchmarking and comparison charts",
  "Alerts for viral competitor posts",
];

export default function CompetitorTrackerPage() {
  return (
    <PlaceholderPage
      title="Competitor Tracker"
      description="Monitor competitors, benchmark performance, and uncover content opportunities."
      icon={Users}
      features={features}
    />
  );
}
