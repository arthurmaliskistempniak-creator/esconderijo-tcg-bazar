'use strict';
// Servidor Node puro, sem dependências externas.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/shim.js': ['shim.js', 'application/javascript; charset=utf-8'],
  '/favicon.svg': ['favicon.svg', 'image/svg+xml'],
  '/favicon.ico': ['favicon.svg', 'image/svg+xml']
};

const server = http.createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  const head = { 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' };

  if (url === '/healthz') {
    res.writeHead(200, { ...head, 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('ok');
  }
  if (url === '/api/config') {
    res.writeHead(200, { ...head, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({
      supabaseUrl: process.env.SUPABASE_URL || '',
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY || ''
    }));
  }
  const f = FILES[url];
  if (!f) {
    res.writeHead(404, { ...head, 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Não encontrado');
  }
  fs.readFile(path.join(__dirname, f[0]), (err, data) => {
    if (err) {
      res.writeHead(500, { ...head, 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Erro ao ler arquivo');
    }
    res.writeHead(200, { ...head, 'Content-Type': f[1] });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
});

server.listen(PORT, () => console.log('Esconderijo TCG rodando na porta ' + PORT));
