import React from "react";

interface ProjectParticipantAvatarsProps {
  participants: string[];
}

export const ProjectParticipantAvatars: React.FC<ProjectParticipantAvatarsProps> = ({
  participants,
}) => {
  if (!participants || participants.length === 0) return null;

  return (
    <div className="flex -space-x-1.5">
      {participants.map((part, idx) => (
        <div
          key={`${part}-${idx}`}
          title={part}
          className="w-5 h-5 rounded-full bg-primary text-white border border-surface flex items-center justify-center text-[9px] font-label"
        >
          {part.charAt(0)}
        </div>
      ))}
    </div>
  );
};
