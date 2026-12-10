import React from "react";

export const BrandHeader: React.FC = () => {
  return (
    <div className="space-y-2 pb-6 border-b border-border">
      <span className="text-xs uppercase font-label tracking-widest text-muted">
        Brand Identity System
      </span>
      <h1 className="text-4xl sm:text-5xl leading-none font-display text-foreground">
        Brand Kit
      </h1>
      <p className="text-sm text-muted max-w-xl">
        Save your typography, watermark logo, and caption presets. These
        settings are automatically applied across every new studio and editor
        project.
      </p>
    </div>
  );
};
