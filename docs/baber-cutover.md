# baberresearchgroup.com cutover: Webflow to the Worker

Moves `www.baberresearchgroup.com` and `baberresearchgroup.com` from Webflow to the
`baber-research-group` Worker. Expect a few minutes of downtime between steps 6 and 7.
Wait for the office admins to say they are ready to test before starting.

**Email (Google Workspace) is not touched at any point.** Never change or delete the
MX, SPF, DKIM or DMARC records listed at the bottom.

## Before the day

Step 7 needs this as Baber's env in `wrangler.jsonc`. **Don't push it before step 7.**
Pushed early, the deploy fails because the Webflow records still exist; nothing breaks,
but the deploy is red.

```jsonc
    "baber-research-group": {
      "name": "baber-research-group",
      "d1_databases": [{ "binding": "LEADS", "database_name": "leads" }],
      // Custom domains: Cloudflare creates the DNS records. Delete any existing A/CNAME
      // for these hostnames first. The bare domain 301s to www via a Redirect Rule.
      "routes": [
        { "pattern": "www.baberresearchgroup.com", "custom_domain": true },
        { "pattern": "baberresearchgroup.com", "custom_domain": true }
      ]
    },
```

## Steps

1. **Move the nameservers to Cloudflare.** As of 2026-12-06 the domain still uses
   GoDaddy's nameservers (`ns37` and `ns38.domaincontrol.com`). In GoDaddy, set the
   nameservers to the two shown on the domain's Overview page in Cloudflare.
   - Cloudflare's records already match the GoDaddy zone export record for record,
     mail included (checked 2026-12-06), so email and the website keep working while
     it changes over.
   - DNSSEC is off, so there's nothing to disable first.
2. **Wait until Cloudflare shows the zone as Active.** Usually under an hour, at most a
   day. Optionally send a test email in and out.
3. **Check the deploy token covers the zone.** Nothing to do: as of 2026-12-06 the token
   stored as the GitHub secret `CLOUDFLARE_API_TOKEN` has Zone: Read, Workers Routes:
   Edit and DNS: Edit on **All zones**, so new domains are covered automatically. Only if
   it has been narrowed to specific zones, add baberresearchgroup.com; otherwise the
   step 7 deploy fails while the site is down.
4. **Check the new site** on the Worker's `*.workers.dev` address.
5. **Create the redirect rule.** In Cloudflare, open baberresearchgroup.com, then
   Rules, Redirect Rules, and create a rule:
   - If incoming requests match: **Custom filter expression**
     `(http.host eq "baberresearchgroup.com")`
   - Then: URL redirect, **Dynamic**,
     `concat("https://www.baberresearchgroup.com", http.request.uri.path)`
   - Status 301, **Preserve query string** on.

   Don't use "All incoming requests" or a template: on baberpsych.com a rule that
   matched every request sent the bare domain back to itself in a loop and took the
   site down. Also turn on SSL/TLS, Edge Certificates, **Always Use HTTPS**.
   Safe to create before the switch.
6. **Delete only these two records** (downtime starts):
   - A `baberresearchgroup.com` to `198.202.211.1`
   - CNAME `www` to `cdn.webflow.com`
7. **Commit and push the `wrangler.jsonc` change.** Only Baber redeploys. The deploy
   attaches both hostnames to the Worker and creates their DNS records (a few minutes).
8. **Remove the domains from Webflow.** In the Webflow project: Site settings,
   Publishing, Custom domains; remove `www.baberresearchgroup.com` and
   `baberresearchgroup.com`, then publish. On baberpsych.com, `www` kept serving the
   Webflow site (headers `x-wf-region`) until this was done, even after the Worker
   had the domain.
9. **Check:**
   - `https://www.baberresearchgroup.com` shows the new site;
   - `https://baberresearchgroup.com/anything` and `http://baberresearchgroup.com/anything`
     redirect to the same path on `https://www.` (no loop);
   - a test email arrives in both directions.
10. **Afterwards:**
   - In Google Search Console, submit `https://www.baberresearchgroup.com/sitemap.xml`
     and request indexing of the home page.
   - Once Webflow is cancelled, delete the `_webflow` TXT record.

## Rollback

If the deploy fails or the site is wrong:

1. If either hostname got attached, remove it from the Worker first (Workers & Pages,
   `baber-research-group`, Settings, Domains & Routes). Otherwise Cloudflare refuses
   the records below.
2. Add the Webflow records back, both **Proxied**:
   - A `@` to `198.202.211.1`
   - CNAME `www` to `cdn.webflow.com`

DNS hasn't changed otherwise, so this puts everything back on Webflow.

## Records to leave alone

| Type | Name | Value |
|---|---|---|
| MX | `@` | `smtp.google.com` (1), `aspmx.l.google.com` (1), `alt1.aspmx.l.google.com` (5), `alt2.aspmx.l.google.com` (5), `alt3.aspmx.l.google.com` (10), `alt4.aspmx.l.google.com` (10) |
| TXT | `@` | `v=spf1 include:_spf.google.com ~all` |
| TXT | `google._domainkey` | Google DKIM key (`v=DKIM1; k=rsa; p=MIIBIjAN...`) |
| TXT | `_dmarc` | `v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;` |
| CNAME | `_domainconnect` | `_domainconnect.gd.domaincontrol.com` (GoDaddy leftover, harmless) |
