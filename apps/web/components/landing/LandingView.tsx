import React from "react";
import { Footer } from "../Footer";
import { Navbar } from "../Navbar";
import { ClosingSection } from "./ClosingSection";
import { FormatsSection } from "./FormatsSection";
import { HeroSection } from "./HeroSection";
import { InteractiveEditorDemoSection } from "./InteractiveEditorDemoSection";
import { WorkflowSection } from "./WorkflowSection";

export function LandingView() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar mode="landing" />
      <main>
        <HeroSection />
        <InteractiveEditorDemoSection />
        <WorkflowSection />
        <FormatsSection />
        <ClosingSection />
      </main>
      <Footer />
    </div>
  );
}
