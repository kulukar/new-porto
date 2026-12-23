/**
 * Next keeps the last pages mounted but hidden, so an id can be in the document
 * more than once. This finds the one on the page that is showing.
 */
export function getVisibleElementById(id: string) {
  return (
    [...document.querySelectorAll<HTMLElement>(`#${CSS.escape(id)}`)].find(
      (element) => element.getClientRects().length > 0,
    ) ?? null
  );
}
