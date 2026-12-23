import type { Metadata } from "next";
import { PlannerView } from "@/components/planning/planner-view";

export const metadata: Metadata = { title: "Study Planner" };

export default function PlanPage() {
  return <PlannerView />;
}
