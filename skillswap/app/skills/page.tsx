import type { Metadata } from "next";
import SkillsManager from "@/components/SkillsManager";

export const metadata: Metadata = {
  title: "Browse Skills | SkillSwap",
  description: "Discover skills offered and requested by our community.",
};

export default function SkillsPage() {
  return <SkillsManager />;
}