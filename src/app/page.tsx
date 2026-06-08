import Navbar from "@/components/nav/Navbar";
import SystemBlueprint from "@/components/projects/SystemBlueprint";
import HeroSection from "@/components/sections/HeroSection";
import ExperienceSection from "@/components/experience/ExperienceSection";
import SkillsSection from "@/components/skills/SkillsSection";
import AchievementsSection from "@/components/achievements/AchievementsSection";
import AboutSection from "@/components/about/AboutSection";
import ContactSection from "@/components/contact/ContactSection";

export default function HomePage() {
  return (
    <main id="main-content" style={{ background: "#000000", minHeight: "100svh" }}>
      <Navbar />
      <HeroSection />
      <AboutSection />
      <SystemBlueprint />
      <SkillsSection />
      <AchievementsSection />
      <ExperienceSection />
      <ContactSection />
    </main>
  );
}
