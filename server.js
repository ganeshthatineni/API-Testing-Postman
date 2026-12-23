const http = require('node:http');
const { randomUUID } = require('node:crypto');

function createServer() {
  const seats = new Map();
  return http.createServer(async (req, res) => {
    const send = (status, body) => {
      res.writeHead(status, {'Content-Type':'application/json'});
      res.end(JSON.stringify(body));
    };
    const fail = (status, error) => send(status, {error});
    if (req.url === '/event' && req.method === 'GET')
      return send(200, {capacity:2, available:2-seats.size});

    if (req.url === '/registrations' && req.method === 'POST') {
      let raw = '';
      for await (const chunk of req) raw += chunk;
      let member;
      try { member = JSON.parse(raw)?.member; }
      catch { return fail(400, 'invalid_json'); }
      if (!Number.isInteger(member) || member <= 0) return fail(422, 'invalid_member');
      if ([...seats.values()].includes(member)) return fail(409, 'duplicate');
      if (seats.size >= 2) return fail(409, 'full');
      const id = randomUUID();
      seats.set(id, member);
      return send(201, {id, member});
    }
    const id = req.url.match(/^\/registrations\/([^/]+)$/)?.[1];
    if (!seats.has(id)) return fail(404, 'not_found');
    if (req.method === 'GET') return send(200, {id, member:seats.get(id)});
    if (req.method === 'DELETE') {
      seats.delete(id);
      return send(200, {cancelled:id});
    }
    return fail(405, 'method_not_allowed');
  });
}
module.exports = createServer;
if (require.main === module)
  createServer().listen(3100, '127.0.0.1', () => console.log('Demo API at http://127.0.0.1:3100'));
