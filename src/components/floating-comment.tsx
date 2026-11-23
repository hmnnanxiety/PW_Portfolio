"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/components/use-reduced-motion";
import { CommentBubble } from "@/components/comment-bubble";

const defaultComments = [
  "should this be bigger?",
  "looks intentional enough",
  "one more tweak bro",
  "yeah this took too long",
  "final_final_REAL_v7",
  "okay maybe stop touching it",
] as const;

type Position = {
  x: number;
  y: number;
};

type Phase = "moving" | "typing" | "waiting" | "leaving";

export function FloatingComment({
  comments = defaultComments,
  username = "dimeees",
}: {
  comments?: readonly string[];
  username?: string;
}) {
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);

  const [commentIndex, setCommentIndex] = useState(0);
  const [position, setPosition] = useState<Position>({ x: 24, y: 180 });
  const [typedText, setTypedText] = useState("");
  const [phase, setPhase] = useState<Phase>("moving");

  const currentComment = comments[commentIndex % comments.length] ?? "";

  const showNameOnly = !reduced && phase === "moving";
  const showTypingBubble = !reduced && phase === "typing";
  const showFinalBubble = reduced || phase === "waiting" || phase === "leaving";

  useEffect(() => {
    if (!comments.length || reduced) return;

    // 1. Cursor sedang pindah.
    // Setelah sampai, mulai typing.
    if (phase === "moving") {
      const timer = window.setTimeout(() => {
        setTypedText("");
        setPhase("typing");
      }, 900);

      return () => window.clearTimeout(timer);
    }

    // 2. Typewriter animation.
    if (phase === "typing") {
      if (typedText.length >= currentComment.length) {
        const timer = window.setTimeout(() => {
          setPhase("waiting");
        }, 300);

        return () => window.clearTimeout(timer);
      }

      const timer = window.setTimeout(() => {
        setTypedText(currentComment.slice(0, typedText.length + 1));
      }, 42);

      return () => window.clearTimeout(timer);
    }

    // 3. Chat sudah selesai, stay sebentar.
    if (phase === "waiting") {
      const timer = window.setTimeout(() => {
        setPhase("leaving");
      }, 1900);

      return () => window.clearTimeout(timer);
    }

    // 4. Kasih waktu animasi OUT selesai,
    // baru pindah posisi dan ganti chat.
    if (phase === "leaving") {
      const timer = window.setTimeout(() => {
        // Choose a new remark without immediately repeating the previous one.
        setCommentIndex((value) =>
          comments.length > 1
            ? (value + 1 + Math.floor(Math.random() * (comments.length - 1))) %
              comments.length
            : 0,
        );
        // Pick a point in the visible content, then leave it anchored to the page.
        // Scrolling does not update its position; only the next comment moves it.
        const page = root.current?.parentElement;
        if (page) {
          const rect = page.getBoundingClientRect();
          const maxX = Math.max(24, rect.width - 294);
          const minY = Math.max(24, 140 - rect.top);
          const maxY = Math.max(
            minY,
            Math.min(rect.height - 100, innerHeight - 100 - rect.top),
          );
          setPosition({
            x: 24 + Math.random() * (maxX - 24),
            y: minY + Math.random() * (maxY - minY),
          });
        }

        setTypedText("");
        setPhase("moving");
      }, 260);

      return () => window.clearTimeout(timer);
    }
  }, [phase, typedText, currentComment, comments.length, reduced]);

  if (!comments.length) return null;

  return (
    <div
      ref={root}
      className="floating-comment"
      style={
        {
          "--comment-x": `${position.x}px`,
          "--comment-y": `${position.y}px`,
        } as CSSProperties
      }
      data-phase={reduced ? "waiting" : phase}
      aria-hidden="true"
    >
      <div className="floating-comment-cursor" aria-hidden="true">
        ↖
      </div>

      {showNameOnly && <CommentBubble>{username}</CommentBubble>}

      {showTypingBubble && <CommentBubble typing>{typedText}</CommentBubble>}

      {showFinalBubble && <CommentBubble>{currentComment}</CommentBubble>}
    </div>
  );
}
