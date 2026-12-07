import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { imagetools } from 'vite-imagetools'

// Dev only: serve the Ask panel's function (api/ask.ts) from `vite`, so the
// chat can be tried locally without `vercel dev`. It needs ANTHROPIC_API_KEY
// in the environment or .env.local; without one the route answers 503 and the
// panel shows its "not switched on" note. Production is untouched: Vercel
// deploys api/ask.ts as a function.
function devAskApi(): Plugin {
  return {
    name: 'dev-ask-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '')
      for (const key of ['ANTHROPIC_API_KEY', 'ASK_MODEL']) if (env[key] && !process.env[key]) process.env[key] = env[key]
      server.middlewares.use('/api/ask', async (req, res) => {
        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)
          const { POST } = await server.ssrLoadModule('/api/ask.ts')
          const response: Response = await POST(new Request('http://localhost/api/ask', {
            method: req.method ?? 'POST',
            // Pass the browser's Origin on: api/_lib/guard.ts refuses a POST without one (#100).
            headers: { 'content-type': req.headers['content-type'] ?? '', 'x-forwarded-for': '127.0.0.1', origin: String(req.headers.origin ?? '') },
            body: req.method === 'GET' ? undefined : Buffer.concat(chunks),
          }))
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          if (!response.body) return res.end()
          const reader = response.body.getReader()
          for (;;) {
            const { value, done } = await reader.read()
            if (done) break
            res.write(value)
          }
          res.end()
        } catch (error) {
          server.ssrFixStacktrace(error as Error)
          res.statusCode = 500
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify({ error: 'The assistant hit an error in dev. See the terminal.' }))
          console.error(error)
        }
      })
    },
  }
}

export default defineConfig({
  // imagetools serves the `?w=...&format=webp&as=img` imports the tile
  // images use (see src/lib/responsiveImage.ts).
  plugins: [react(), tailwindcss(), imagetools(), devAskApi()],
  build: {
    rolldownOptions: {
      output: {
        // Name the shared chunks honestly. Without this the bundler labels
        // the React runtime after an arbitrary first module
        // ("MadronaLogo-*.js") and the shared site CSS after useCalEmbed.
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler|cookie|set-cookie-parser|turbo-stream)[\\/]/,
            },
            {
              // The chrome every page shares: nav, footer, logo, meta, theme,
              // analytics, the v3 stylesheet.
              name: 'site-shared',
              test: /src[\\/](lib[\\/]|data[\\/](booking|siteMeta)|components[\\/]|pages[\\/]lab[\\/](M2Nav|MadronaLogo|SiteFooter|LabMeta|SkySwitcher|useCalEmbed|madrona-v2\.css)|pages[\\/]v3[\\/](Reveal|v3\.css))/,
            },
          ],
        },
      },
    },
  },
})
