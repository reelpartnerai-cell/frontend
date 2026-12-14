export const PACKAGE_SELECT_EVENT = 'rp:select-package';

/** Pricing cards call this; the enquiry form listens and pre-selects the package. */
export function selectPackage(slug: string) {
  window.dispatchEvent(new CustomEvent<string>(PACKAGE_SELECT_EVENT, { detail: slug }));
  document.getElementById('start')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
