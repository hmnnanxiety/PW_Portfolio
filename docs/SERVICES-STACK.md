# Services scroll behavior

[Safwan’s Services](https://www.safwan.id/#services) was inspected at 1105 × 893 and 390 × 844.

| Phase    | Observed behavior                                                                                                                                                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Entry    | The desktop label, heading, and right-aligned intro precede the cards. The first card rises with normal scrolling, then settles at a stable height with two smaller layers visible underneath.                                             |
| Handoffs | The top card lifts and tilts out of view while the following card expands into its place. The title and summary lead. The proof and tags follow, then the thumbnails settle in sequence. Reversing the scroll restores the earlier layers. |
| Release  | The final card travels upward with the page into the content below. No additional card takes its place.                                                                                                                                    |
| Phone    | At 390px, the reference still stacks. The lower content flows beneath the summary and its previews form a row. The exiting card takes up most of the viewport during a handoff.                                                            |

The comparison used stepped scroll samples. The reference’s exact easing, trigger distances, and breakpoint rules were unmeasured.

The dimeees stack uses the portfolio’s four existing disciplines and published project artwork. The motion is scrubbed with GSAP and the sticky region releases through normal layout. At narrow widths, or when the tallest card and rear layers cannot fit below the masthead, the cards use normal flow. Reduced motion displays the complete list. Keyboard focus brings a card to its readable position in document order.

Each handoff lifts the outgoing card and uncovers the next from the bottom up. The incoming folder starts at 8° around a pivot near its bottom edge. The same scroll progress drives the wipe and tilt in either direction. The project insert has its own disclosure state and stays open across handoffs. Fine-pointer users get two decorative parallax layers and a local spotlight. Touch and reduced motion use the static background.

Edit the eight logo placeholders in `src/content/collaborators.ts`. Each entry accepts a label and an optional local image path. The two tracks run in opposite directions, pause together, and become a static wrapping grid under reduced motion.
