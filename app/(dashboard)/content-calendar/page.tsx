import { CalendarDays } from "lucide-react";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata = {
  title: "Content Calendar | CMS Dashboard",
};

const features = [
  "Visual monthly, weekly, and daily calendar views",
  "Drag-and-drop post scheduling",
  "Team collaboration and approval workflows",
  "Content pillars and category tagging",
  "Recurring post templates",
  "Integration with Instagram, Facebook, and LinkedIn",
];

export default function ContentCalendarPage() {
  return (
    <PlaceholderPage
      title="Content Calendar"
      description="Plan, organize, and schedule your content pipeline across all platforms."
      icon={CalendarDays}
      features={features}
    />
  );
}
