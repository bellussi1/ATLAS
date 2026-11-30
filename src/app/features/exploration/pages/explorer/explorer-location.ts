/**
 * Query string the explorer reads. The address bar wins (hydration may start the router without
 * it); the router's URL fills in when the location has no query yet.
 */
export function currentSearch(locationSearch: string, routerUrl: string): string {
  return locationSearch || routerUrl.split('?')[1] || '';
}
