/**
 * Guided-capture configuration.
 *
 * This is the ONLY place capture flows are defined. The camera component reads
 * these definitions generically, so adding a new product category (or changing
 * a sequence) means editing this file alone — no camera logic changes.
 *
 * To add a category: append a new `CaptureCategory` to `CAPTURE_CATEGORIES`
 * with an ordered list of steps. Reuse an existing `OverlayShape` or add a new
 * one in `OverlayShape.tsx`.
 */

/** Named guide silhouettes rendered by the overlay. Add new keys as needed. */
export type OverlayShape =
  | 'frame'
  | 'shoe-side'
  | 'shoe-front'
  | 'shoe-sole'
  | 'bag-front'
  | 'bag-side'
  | 'watch-dial'
  | 'watch-side'
  | 'strap';

/**
 * Reserved slot for future, non-breaking capture enhancements. NOT implemented
 * in v1. Its existence documents where these features plug in: a step can opt
 * into them later without changing the camera pipeline or this config's shape.
 */
export interface CaptureEnhancements {
  aiAngleValidation?: boolean;
  lightingCheck?: boolean;
  backgroundRemoval?: boolean;
  qualityScoring?: boolean;
  authenticityAssist?: boolean;
}

export interface CaptureStep {
  id: string;
  /** Short label, e.g. "Left side". */
  title: string;
  /** Full guidance sentence shown over the camera. */
  instruction: string;
  /** Which guide silhouette to draw. */
  overlay: OverlayShape;
  /** Mirror the overlay horizontally (e.g. left vs right side). */
  flip?: boolean;
  /** Reserved — see CaptureEnhancements. Unused in v1. */
  enhancements?: CaptureEnhancements;
}

export interface CaptureCategory {
  id: string;
  name: string;
  /** One-line helper shown in the category picker. */
  tagline: string;
  steps: CaptureStep[];
}

export const CAPTURE_CATEGORIES: CaptureCategory[] = [
  {
    id: 'sneakers',
    name: 'Sneakers',
    tagline: '5 angles · front, sides, heel, sole',
    steps: [
      { id: 'front', title: 'Front view', instruction: 'Photograph the FRONT of the sneaker.', overlay: 'shoe-front' },
      { id: 'left', title: 'Left side', instruction: 'Photograph the LEFT SIDE of the sneaker.', overlay: 'shoe-side', flip: true },
      { id: 'right', title: 'Right side', instruction: 'Photograph the RIGHT SIDE of the sneaker.', overlay: 'shoe-side' },
      { id: 'heel', title: 'Heel', instruction: 'Photograph the HEEL of the sneaker.', overlay: 'shoe-front' },
      { id: 'sole', title: 'Sole', instruction: 'Photograph the SOLE of the sneaker.', overlay: 'shoe-sole' },
    ],
  },
  {
    id: 'handbags',
    name: 'Handbags',
    tagline: '5 angles · front, back, side, interior, bottom',
    steps: [
      { id: 'front', title: 'Front', instruction: 'Photograph the FRONT of the handbag.', overlay: 'bag-front' },
      { id: 'back', title: 'Back', instruction: 'Photograph the BACK of the handbag.', overlay: 'bag-front' },
      { id: 'side', title: 'Side', instruction: 'Photograph the SIDE of the handbag.', overlay: 'bag-side' },
      { id: 'interior', title: 'Interior', instruction: 'Open the bag and photograph the INTERIOR.', overlay: 'frame' },
      { id: 'bottom', title: 'Bottom', instruction: 'Photograph the BOTTOM of the handbag.', overlay: 'frame' },
    ],
  },
  {
    id: 'watches',
    name: 'Watches',
    tagline: '4 angles · dial, side, back, clasp',
    steps: [
      { id: 'dial', title: 'Front dial', instruction: 'Photograph the FRONT DIAL of the watch.', overlay: 'watch-dial' },
      { id: 'side', title: 'Side', instruction: 'Photograph the SIDE of the watch case.', overlay: 'watch-side' },
      { id: 'back', title: 'Back', instruction: 'Photograph the CASE BACK of the watch.', overlay: 'watch-dial' },
      { id: 'clasp', title: 'Clasp / strap', instruction: 'Photograph the CLASP or STRAP.', overlay: 'strap' },
    ],
  },
];

export const getCategory = (id: string): CaptureCategory | undefined =>
  CAPTURE_CATEGORIES.find((c) => c.id === id);
