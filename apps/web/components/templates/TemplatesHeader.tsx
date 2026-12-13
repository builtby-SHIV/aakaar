import React from "react";

export const TemplatesHeader: React.FC = () => {
  return (
    <div className="space-y-2 pb-6 border-b border-border">
      <span className="text-xs uppercase font-label tracking-widest text-muted">
        Studio Presets
      </span>
      <h1 className="text-4xl sm:text-5xl leading-none font-display text-foreground">
        Layout Templates
      </h1>
      <p className="text-sm text-muted max-w-xl">
        Start with pre-configured multitrack layouts, caption placements, and
        export formats designed for modern creators.
      </p>
    </div>
  );
};
