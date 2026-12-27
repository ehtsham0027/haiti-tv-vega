export const LOCAL_PAGE = 'file:///pkg/assets/haiti/index.html';

export type LoadFailure = {
  url?: string;
  isMainFrame?: boolean;
  code?: number;
  statusCode?: number;
};

export function isPageFailure(error: LoadFailure, pageLoaded: boolean): boolean {
  if (error.isMainFrame === false) return false;
  if (error.isMainFrame === true) return true;
  if (error.url) return error.url.split(/[?#]/, 1)[0] === LOCAL_PAGE;
  // Older WebViews omit the URL/frame flag. Only treat ambiguous errors as
  // startup failures before the local document has reported itself ready.
  return !pageLoaded;
}
