"use client";

import React, { useState } from "react";

interface CreateProjectFormProps {
    isOpen: boolean;
    onClose: () => void;
    onCreateProject: (title: string) => void;
}

export const CreateProjectForm: React.FC<CreateProjectFormProps> = ({
    isOpen,
    onClose,
    onCreateProject,
}) => {
    const [title, setTitle] = useState("");

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedTitle = title.trim();
        if (!trimmedTitle) return;

        onCreateProject(trimmedTitle);
        setTitle("");
    };

    const handleCancel = () => {
        setTitle("");
        onClose();
    };

    return (
        <form
        onSubmit={handleSubmit}
        className="p-6 bg-surface border border-border rounded-xl space-y-4 animate-fade text-foreground"
        >
        <div className="flex items-center justify-between">
            <span className="text-xs font-label uppercase tracking-wider text-primary-ink">
                INITIALIZE_PROJECT_SHELL
            </span>
            <button
                type="button"
                onClick={handleCancel}
                className="text-xs text-muted hover:text-foreground cursor-pointer"
                aria-label="Close create episode form"
            >
                ✕
            </button>
        </div>

        <input
            type="text"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Episode Title (e.g. Ep. 15 — The Evolution of Creative Software)"
            className="w-full text-base font-sans font-medium bg-transparent border-b border-border pb-2 text-foreground outline-none focus:border-primary placeholder:text-muted/40 transition-colors"
        />

        <div className="flex justify-end gap-3 pt-2 font-label">
            <button
                type="button"
                onClick={handleCancel}
                className="px-3 py-1.5 text-xs text-muted hover:text-foreground cursor-pointer"
            >
                Cancel
            </button>
            <button
                type="submit"
                className="px-4 py-1.5 text-xs bg-primary hover:bg-primary-hover text-white font-medium rounded-full transition-all cursor-pointer"
            >
                Create Project
            </button>
        </div>
        </form>
    );
};
