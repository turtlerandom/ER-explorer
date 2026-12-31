import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'

const port = Number(process.env.PORT || 4180)
const root = new URL('../', import.meta.url)
const types = {html:'text/html', mjs:'text/javascript', css:'text/css',json:'application/json',svg:'image/svg+xml',jpg:'image/jpeg'}
createServer(async (req,res) => {
  try {
    let path = new URL(req.url,'http://localhost').pathname.slice(1) || 'index.html'
    if (!/^(index\.html|(src|data|assets|local-pages)\/[a-zA-Z0-9._-]+)$/.test(path)) throw Error()
    const mime = types[path.split('.').at(-1)]
    if (!mime) throw Error()
    const body = await readFile(new URL(path, root))
    res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'})
    res.end(body)
  } catch {
    res.writeHead(404).end('Not found')
  }
}).listen(port,'127.0.0.1',()=>console.log('Enemy Release Explorer   http://127.0.0.1:'+port+'/'))
