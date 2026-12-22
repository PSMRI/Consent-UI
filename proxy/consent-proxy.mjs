/**
 * Dev-server proxy for Consent-API: the page calls /consent-api/ on localhost:4200 and the dev
 * server forwards it, so the browser makes no cross-origin call. The Origin header is dropped so
 * the server's CORS check does not refuse a localhost page.
 */
export function consentProxy(target, stripPrefix = false) {
  return {
    '/consent-api': {
      target,
      secure: true,
      changeOrigin: true,
      ...(stripPrefix ? { pathRewrite: { '^/consent-api': '' } } : {}),
      configure: (proxy) => {
        proxy.on('proxyReq', (req) => req.removeHeader('origin'));
      },
    },
  };
}
