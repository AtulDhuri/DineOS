import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(({ mode }) => {
  // Empty prefix loads .env files and host variables (e.g. Vercel) without needing a VITE_ prefix.
  // Only the Google Tag Manager / Analytics IDs (public by design) are passed to the browser bundle.
  const env = loadEnv(mode, process.cwd(), '')
  const gtmCandidate = (env.GTM_ID || env.GTMID || '').trim()
  const gaCandidate = (env.GA_MEASUREMENT_ID || env.VITE_GA_MEASUREMENT_ID || '').trim()
  const gtmId = /^GTM-[A-Z0-9]+$/.test(gtmCandidate) ? gtmCandidate : ''
  // GTM takes precedence. Loading both would count every visit twice.
  const gaMeasurementId = !gtmId && /^G-[A-Z0-9]+$/.test(gaCandidate) ? gaCandidate : ''

  // Consent defaults must run before any Google tag loads. Everything stays denied until the visitor accepts.
  const consentDefault = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});try{if(localStorage.getItem('dineos_analytics_consent')==='granted')gtag('consent','update',{analytics_storage:'granted'})}catch(e){}`

  // Tags go into the static HTML so Google's "tag installed" checks can detect them.
  const googleTag = {
    name: 'inject-google-tag',
    transformIndexHtml() {
      if (gtmId) {
        return [
          { tag: 'script', injectTo: 'head-prepend' as const, children: consentDefault },
          {
            tag: 'script',
            injectTo: 'head-prepend' as const,
            children: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`,
          },
          {
            tag: 'noscript',
            injectTo: 'body-prepend' as const,
            children: `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
          },
        ]
      }
      if (gaMeasurementId) {
        return [
          { tag: 'script', attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}` }, injectTo: 'head-prepend' as const },
          { tag: 'script', injectTo: 'head-prepend' as const, children: `${consentDefault}gtag('js',new Date());gtag('config','${gaMeasurementId}',{send_page_view:false});` },
        ]
      }
      return []
    },
  }

  return {
    plugins: [react(), googleTag],
    define: {
      __GTM_ID__: JSON.stringify(gtmId),
      __GA_MEASUREMENT_ID__: JSON.stringify(gaMeasurementId),
    },
    server: {
      port: 5173,
      host: true,
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: path.resolve(__dirname, 'server/www'),
    },
  }
})
