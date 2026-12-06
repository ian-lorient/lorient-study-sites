# chicagomdd.com cutover: Webflow to the Worker

Moves `chicagomdd.com` and `www.chicagomdd.com` from Webflow to the
`janssen-adult-mdd` Worker. The bare domain is the main address; `www` redirects to it,
as on baberpsych.com. Expect a few minutes of downtime between steps 5 and 6.

**No email to protect.** As of 2026-12-06 the domain has no MX, SPF, DKIM or DMARC
records, so nothing here affects mail.

## Records today (GoDaddy and Cloudflare match)

| Type | Name | Value | What happens to it |
|---|---|---|---|
| A | `chicagomdd.com` | `75.2.70.75` | Webflow. Delete in step 5 |
| A | `chicagomdd.com` | `99.83.190.102` | Webflow. Delete in step 5 |
| CNAME | `www` | `proxy-ssl.webflow.com` | Webflow. Delete in step 5 |
| TXT | `_webflow` | `one-time-verification=…` | Webflow ownership check. Delete in step 9 |

## Before the day

Step 6 needs these two changes. **Don't push them before step 6.** Pushed early, the
deploy fails because the Webflow records still exist; nothing breaks, but the deploy is red.

`wrangler.jsonc`, replacing the one-line `janssen-adult-mdd` env:

```jsonc
    "janssen-adult-mdd": {
      "name": "janssen-adult-mdd",
      // Custom domains: Cloudflare creates the DNS records. www 301s to the bare
      // domain (the canonical one) via a Redirect Rule in the chicagomdd.com zone.
      "routes": [
        { "pattern": "chicagomdd.com", "custom_domain": true },
        { "pattern": "www.chicagomdd.com", "custom_domain": true }
      ]
    },
```

`sites/janssen-adult-mdd.json`, after `"template"`, so canonical links, robots.txt and
the sitemap use the domain:

```json
  "url": "https://chicagomdd.com",
```

## Steps

1. **Move the nameservers to Cloudflare.** As of 2026-12-06 the domain uses GoDaddy's
   nameservers (`ns35` and `ns36.domaincontrol.com`). In GoDaddy, set them to the two
   shown on the domain's Overview page in Cloudflare. Leave the four records as they
   are, so the site stays up on Webflow while the change spreads. If DNSSEC is on in
   GoDaddy, turn it off first.
2. **Wait until Cloudflare shows the zone as Active.** Usually under an hour, at most a day.
3. **Check the deploy token covers the zone.** Nothing to do: as of 2026-12-06 the token
   stored as the GitHub secret `CLOUDFLARE_API_TOKEN` has Zone: Read, Workers Routes:
   Edit and DNS: Edit on **All zones**, so new domains are covered automatically. Only if
   it has been narrowed to specific zones, add chicagomdd.com; otherwise the step 6
   deploy fails while the site is down.
4. **Create the redirect rule.** In Cloudflare, open chicagomdd.com, then Rules,
   Redirect Rules, and create a rule:
   - If incoming requests match: **Custom filter expression**
     `(http.host eq "www.chicagomdd.com")`
   - Then: URL redirect, **Dynamic**,
     `concat("https://chicagomdd.com", http.request.uri.path)`
   - Status 301, **Preserve query string** on.

   Don't use "All incoming requests": on baberpsych.com that sent the bare domain back
   to itself in a loop. Also turn on SSL/TLS, Edge Certificates, **Always Use HTTPS**.
   Safe to create before the switch.
5. **Delete the two A records and the www CNAME** (downtime starts).
6. **Commit and push the two changes above.** Only janssen-adult-mdd redeploys. The
   deploy attaches both hostnames to the Worker and creates their DNS records.
7. **Remove the domain from Webflow.** In the Webflow project: Site settings,
   Publishing, Custom domains; remove `chicagomdd.com` and `www.chicagomdd.com`, then
   publish. On baberpsych.com, `www` kept serving Webflow until this was done.
8. **Check:**
   - `https://chicagomdd.com` shows the janssen-adult-mdd site, and the form submits;
   - `https://www.chicagomdd.com/anything` and `http://chicagomdd.com/anything`
     redirect to the same path on `https://chicagomdd.com` (no loop).
9. **Afterwards:**
   - Delete the `_webflow` TXT record.
   - Update ads and social links that point at the old Webflow address, if any.

## Rollback

If the deploy fails or the site is wrong:

1. If either hostname got attached, remove it from the Worker first (Workers & Pages,
   `janssen-adult-mdd`, Settings, Domains & Routes). Otherwise Cloudflare refuses the
   records below.
2. Add the Webflow records back, all **Proxied**:
   - A `@` to `75.2.70.75`
   - A `@` to `99.83.190.102`
   - CNAME `www` to `proxy-ssl.webflow.com`
3. Revert the two repo changes and push.
