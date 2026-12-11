import { useEffect, useRef } from "react";

/**
 * Traps focus inside an open modal, restores focus when it closes and exposes
 * a simple Escape-to-close callback. Works for mouse, keyboard and screen
 * reader users.
 */
export function useFocusTrap(
  containerRef: React.RefObject<HTMLElement | null>,
  active: boolean,
  onEscape?: () => void,
): void {
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  useEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    if (!container) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusableSelector =
      'a[href], button:not([disabled]), textarea, input, select, iframe, video[controls], [tabindex]:not([tabindex="-1"])';

    const getFocusable = () =>
      Array.from(container.querySelectorAll<HTMLElement>(focusableSelector)).filter(
        (element) => {
          if (element.hasAttribute("hidden")) return false;
          if (element.getAttribute("aria-hidden") === "true") return false;
          const style = window.getComputedStyle(element);
          if (style.display === "none" || style.visibility === "hidden") return false;
          // offsetParent is null for position: fixed elements, so use layout
          // boxes instead to keep the fixed close buttons in the tab order.
          return element.getClientRects().length > 0;
        },
      );

    const focusTimer = window.setTimeout(() => {
      const first = getFocusable()[0];
      first?.focus();
    }, 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && onEscapeRef.current) {
        event.preventDefault();
        onEscapeRef.current();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;

      if (event.shiftKey && (activeElement === first || !container.contains(activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      // Defer by a frame so a modal's inert/scroll cleanup finishes first.
      window.setTimeout(() => {
        if (previouslyFocused?.isConnected) previouslyFocused.focus();
      }, 0);
    };
  }, [active, containerRef]);
}

/**
 * Prevents background scroll while a modal / full-screen overlay is open, and
 * makes the app root inert so keyboard and screen-reader focus stay in the
 * portaled dialog.
 */
export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const root = document.getElementById("root");
    const rootWasInert = root?.hasAttribute("inert") ?? false;
    // The portaled overlay owns its own scrolling; only the page underneath is
    // locked. Avoid touch-action:none here so the letter can still be panned.
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    root?.setAttribute("inert", "");
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      if (!rootWasInert) root?.removeAttribute("inert");
    };
  }, [locked]);
}
