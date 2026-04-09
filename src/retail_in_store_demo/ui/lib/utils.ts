import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Shared card title styling for consistency across pages (uses Inter from body)
export const cardTitleClass = "text-xl font-normal";

/**
 * Module spacing - controls the empty space between and around all modules/cards.
 * Change these values to adjust spacing across the entire app.
 * Keep both values in sync (e.g., gap-6 with p-6, gap-8 with p-8).
 * 
 * Tailwind spacing values:
 *   4 = 16px, 5 = 20px, 6 = 24px, 7 = 28px, 8 = 32px, 10 = 40px, 12 = 48px
 */
export const MODULE_GAP = "gap-8";      // Space between modules
export const MODULE_PADDING = "p-8";    // Space around the outer edges
