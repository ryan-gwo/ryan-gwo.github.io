export const isLegacyRedirect = (pathname: string) =>
  /\/(?:publications|writings|writing\/metric)\/?$/.test(pathname);
