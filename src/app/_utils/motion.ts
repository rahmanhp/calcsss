export const MOTION_DURATION = 0.05;

/**
 * `=`: one timeline. The expression moves up and shrinks into the history line (FLIP, transform only), then the
 * result rises in after a short delay. Long enough to read as one motion, short enough not to slow typing.
 */
export const RESULT_MOTION_DURATION = 0.3;
export const RESULT_MOTION_DELAY = 0.08;
export const RESULT_MOTION_EASE = "power3.out";
/** How far (px) the result rises from as it fades in. */
export const RESULT_MOTION_OFFSET = 16;
