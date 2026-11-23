import type { ReactNode, Ref } from "react";

/** Shared visual language for ambient comments and pointer-triggered comments. */
export function CommentBubble({
  children,
  contentRef,
  typing = false,
}: {
  children?: ReactNode;
  contentRef?: Ref<HTMLSpanElement>;
  typing?: boolean;
}) {
  return (
    <span className="comment-bubble" data-typing={typing || undefined}>
      <span ref={contentRef}>{children}</span>
      {typing && (
        <span className="comment-bubble-caret" aria-hidden="true">
          |
        </span>
      )}
    </span>
  );
}
