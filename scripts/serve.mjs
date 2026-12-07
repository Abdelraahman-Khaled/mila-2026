#!/usr/bin/env node
// Docker entry for the site: starts the standalone server, then refreshes the
// work pages once it's up. The image is built without the database, so pages
// prerendered at build time have no database projects or media until refreshed.
const port = process.env.PORT || 3000;
await import('../server.js');

const secret = process.env.REVALIDATE_SECRET;
if (secret) {
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/revalidate`, {
        method: 'POST',
        headers: { authorization: `Bearer ${secret}` },
      });
      if (res.ok) {
        console.log('work pages refreshed');
        break;
      }
    } catch {
      // not listening yet
    }
  }
}
