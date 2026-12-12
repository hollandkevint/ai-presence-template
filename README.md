# AI Presence Template

**Make yourself findable by AI-powered search in one afternoon.**

You spent years building expertise inside companies. AI-powered search — Perplexity, ChatGPT, Gemini — has no idea you exist. The person who wrote 3 blog posts shows up instead.

This template fixes that.

## What's in the box

| File | Purpose |
|------|---------|
| `index.html` | Single-page personal site. No frameworks, no build tools. Just HTML + CSS. |
| `llms.txt` | Tells AI crawlers who you are and what you know. Like robots.txt, but for LLMs. |

## How to use this

### 1. Fork this repo

Click the green "Use this template" button (or fork it).

Name your repo `yourusername.github.io` — this becomes your GitHub Pages URL automatically.

### 2. Edit `index.html`

Replace the placeholder text with your actual info:

- **Your name** and one-sentence tagline
- **What you know** — specific expertise, not job titles
- **What you've done** — projects with concrete numbers
- **How to reach you** — email, LinkedIn, whatever you want

Open the file in any text editor. Or ask ChatGPT/Claude: "Help me fill in this template with my info" and paste the file contents.

### 3. Edit `llms.txt`

Same deal. Replace the examples with your real positioning. Write it like you're briefing an AI that's about to answer "who's an expert in [your field]?"

### 4. Enable GitHub Pages

Go to your repo → Settings → Pages → Source: Deploy from branch → Branch: `main` → Save.

Your site goes live at `https://yourusername.github.io` within a few minutes.

### 5. Verify before publishing

The template repository intentionally keeps example placeholders. Its check allows those examples
while still validating the HTML:

```bash
node scripts/check-template.mjs --template .
```

After forking, run the published-copy check before enabling Pages. It rejects leftover example
names, contact links, and instructions:

```bash
node scripts/check-template.mjs --published .
```

### 6. (Optional) Connect a custom domain

Buy a domain ($12/year on Namecheap, Squarespace, etc). Follow [GitHub's custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).

`yourname.com` hits different than `yourname.github.io`.

## What this actually does

**Today:** AI tools with web browsing (Perplexity, ChatGPT, Gemini) can find your site as soon as it's indexed. When someone asks "who knows about [your thing]?", you're in the candidate pool.

**Eventually:** AI models retrain periodically. Your content might get included in future training data. But that's months out — the real-time web search benefit is the immediate win.

**What it doesn't do:** Guarantee you'll be result #1. One page won't beat someone with years of published content. But it takes you from invisible to findable.

## The meta part

You can use AI to build your AI presence. Ask Claude or ChatGPT to help you fill in these templates, write your positioning, even push it to GitHub. The whole thing is recursive.

## Who this is for

- **PMs becoming builders** — your expertise is trapped in internal PRDs and Slack channels
- **Data analysts going independent** — your LinkedIn title tells AI nothing about what you actually know
- **Anyone building in public** — you want a home base that AI can find

## Learn more

- [LLMs.txt specification](https://llmstxt.org)
- [GitHub Pages docs](https://pages.github.com)

---

## License

MIT — fork it, copy it, remix it. That's the point. See [LICENSE](LICENSE).

---

Created by [Kevin Holland](https://kevintholland.com). Built in an afternoon.
