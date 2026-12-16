"use client";

import { useId, useState, type ReactNode } from "react";
import "@/styles/service-folder.css";

export function ServiceFolder({
  service,
  children,
}: {
  service: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const insert = useId();

  return (
    <div className="service-folder" data-open={open}>
      <button
        type="button"
        className="folder-lip"
        aria-controls={insert}
        aria-expanded={open}
        aria-label={`${open ? "Close" : "Open"} projects for ${service}`}
        onClick={() => setOpen(!open)}
      >
        <span>{open ? "Close projects" : "Open projects"}</span>
        <span className="folder-toggle" aria-hidden="true">
          {open ? "−" : "+"}
        </span>
      </button>
      <div className="folder-window">
        <div className="folder-insert" id={insert} inert={!open}>
          {children}
        </div>
      </div>
    </div>
  );
}
