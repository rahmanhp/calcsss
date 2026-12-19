import type { LiteIcon } from "@liteds/icons-react";

interface StateIconProps {
  /** Shown at rest and while the control is disabled. */
  stroke: LiteIcon;
  /** Shown while the control is hovered, pressed, selected, on or open. */
  solid: LiteIcon;
  className?: string;
}

/**
 * An icon inside a clickable control: Stroke at rest and when disabled, Solid when the
 * control is hovered, pressed or active. Both glyphs are rendered and `globals.css`
 * shows the one that matches the parent control's state, so no React state is needed.
 * Keep it a direct child of the control (button, link, tab or `[data-icon-host]`).
 */
export function StateIcon({ stroke: Stroke, solid: Solid, className }: StateIconProps) {
  return (
    <>
      <Stroke className={className} data-icon="stroke" aria-hidden="true" />
      <Solid className={className} data-icon="solid" aria-hidden="true" />
    </>
  );
}
