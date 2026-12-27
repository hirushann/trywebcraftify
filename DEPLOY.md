# Putting the site online

There are two ways. Use one of them, not both.

- **Part A: CloudPanel.** The site runs as a Node.js app on your own server. This is the main way.
- **Part B: Cloudflare.** Cloudflare hosts the files itself and no server is needed.

Until you go live (see `CONTENT.md`, "Going live"), every page tells search engines to stay away. That is on purpose.

---

## Part A: CloudPanel (Node.js app, port 3011, Node 24 LTS)

You need: a server with CloudPanel, a domain or subdomain, and access to the DNS of that domain.

In the steps below, replace:

- `your-domain.com` with the address of the site
- `site-user` with the Site User that CloudPanel shows when you make the site
- `SERVER-IP` with the IP address of your server

### 1. Point the domain to the server

Where your DNS is managed (for example Cloudflare, under **DNS → Records**), add a record:

| Type | Name | Content |
|---|---|---|
| A | `your-domain.com` (or the subdomain) | `SERVER-IP` |

If the DNS is at Cloudflare, set **Proxy status** to **DNS only** for now. Step 3 says when to turn the proxy on.

### 2. Make the site in CloudPanel

1. Log in to CloudPanel.
2. Click **Add Site**, then **Create a Node.js Site**.
3. Fill in:
   - **Domain Name:** `your-domain.com`
   - **Node.js Version:** Node 24 LTS
   - **App Port:** `3011`
4. Write down the **Site User** and its password.
5. Click **Create**.

### 3. Turn on HTTPS

Choose one:

- **Let's Encrypt (simple):** open the site in CloudPanel, go to **SSL/TLS**, click **Actions → New Let's Encrypt Certificate**, then **Create and Install**. The DNS record from step 1 must already work.
- **Cloudflare certificate:** in Cloudflare, switch the DNS record to **Proxied**, then under **SSL/TLS** choose the **Full** mode. You then do not need Let's Encrypt.

### 4. Log in to the server

On your computer:

```bash
ssh site-user@SERVER-IP
```

### 5. Get the code

```bash
cd ~/htdocs/your-domain.com
```

```bash
git clone https://github.com/hirushann/trywebcraftify.git .
```

Mind the dot at the end: it puts the files in this folder.

If git says the folder is not empty, look at what is in it with `ls -la`. On a new site it is only a placeholder file from CloudPanel, which you can remove before you run the command again.

### 6. Check the Node.js version

```bash
node -v
```

It should start with `v24`.

### 7. Install and build

```bash
npm ci
```

```bash
npm run build
```

The build makes the folder `out` with the finished pages. It takes about a minute.

### 8. Try it once

```bash
npm start
```

You should see `WebCraftify is running at http://127.0.0.1:3011`. Stop it again with **Ctrl + C**.

### 9. Keep it running with pm2

```bash
npm install pm2@latest -g
```

```bash
pm2 start npm --name webcraftify -- start
```

```bash
pm2 save
```

### 10. Start it again after a reboot

```bash
echo $PATH
```

Copy the line it prints. Then open the timetable of the site user:

```bash
crontab -e
```

Add these two lines at the end (paste your copied line after `PATH=`), then save:

```
PATH=PASTE-THE-LINE-HERE
@reboot pm2 resurrect &> /dev/null
```

### 11. Check the site

Open `https://your-domain.com`. Try Home, one service page, and an address that does not exist (it should say "Page not found").

### Later: put a change online

On your computer, push the change to GitHub. Then on the server:

```bash
cd ~/htdocs/your-domain.com
```

```bash
git pull
```

```bash
npm ci
```

```bash
npm run build
```

```bash
pm2 restart webcraftify
```

### If something goes wrong

| What you see | What to do |
|---|---|
| **502 Bad Gateway** | The app is not running, or runs on another port. Run `pm2 status`, then `pm2 logs webcraftify`. The port must be the App Port of the site in CloudPanel (3011). |
| `There is no built site in ./out yet` | Run `npm run build` first. |
| The build stops with "Killed" | The server has too little memory for the build. Run `npm run build` on your own computer and upload the `out` folder into the site folder, for example `scp -r out site-user@SERVER-IP:htdocs/your-domain.com/`. Then `pm2 restart webcraftify`. |
| You want another port | Start it with the port in front: `PORT=3012 pm2 start npm --name webcraftify -- start`, and set the same App Port in CloudPanel. |

---

## Part B: Cloudflare (no server)

Cloudflare can host the built files itself. `server.mjs` and pm2 are not used then.

You need: a Cloudflare account with your domain in it.

### 1. Make the settings file

In the project folder on your computer, make a file called `wrangler.jsonc` with this in it. This file is not kept on GitHub, so it only lives on your computer.

```jsonc
{
  "name": "webcraftify",
  "account_id": "YOUR-ACCOUNT-ID",
  "compatibility_date": "2026-12-21",
  "workers_dev": false,
  "preview_urls": false,
  "routes": [{ "pattern": "your-domain.com", "custom_domain": true }],
  "assets": { "directory": "./out", "html_handling": "auto-trailing-slash", "not_found_handling": "404-page" }
}
```

- `YOUR-ACCOUNT-ID`: in the Cloudflare dashboard, open your account's **Workers & Pages** page. The Account ID is shown there.
- `your-domain.com`: the address of the site. It must be a domain in this Cloudflare account, and no other site may be using that address.

### 2. Log in to Cloudflare

```bash
npx -y wrangler@4 login
```

A browser page opens. Allow it.

### 3. Build and put online

```bash
npm run deploy
```

Cloudflare makes the DNS record and the certificate for the address by itself. The first time, it can take a few minutes before the address answers.

### 4. Check the site

Open `https://your-domain.com`, as in step 11 above.

### Later: put a change online

```bash
npm run deploy
```
