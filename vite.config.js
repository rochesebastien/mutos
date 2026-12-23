import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

// En local, Vite sert aussi les fonctions du dossier api/, comme Vercel en production
function api() {
  const install = (server) => {
    server.middlewares.use('/api', async (req, res, next) => {
      const name = /^\/(puzzle|guess)(\?|$)/.exec(req.url)?.[1]
      if (!name) return next()
      try {
        const handler = (await import(pathToFileURL(resolve(`api/${name}.js`)).href))[req.method]
        if (!handler) return res.writeHead(405).end()

        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        const body = req.method === 'POST' ? Buffer.concat(chunks) : undefined
        const response = await handler(new Request(`http://localhost/api${req.url}`, { method: req.method, body }))
        res.writeHead(response.status, Object.fromEntries(response.headers)).end(await response.text())
      } catch (error) {
        next(error)
      }
    })
  }
  return { name: 'mutos-api', configureServer: install, configurePreviewServer: install }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Sans préfixe VITE_, ces variables restent sur le serveur et ne finissent jamais dans le build
  Object.assign(process.env, loadEnv(mode, process.cwd(), 'FRENCH_WORDS_'))
  return { plugins: [vue(), api()] }
})
