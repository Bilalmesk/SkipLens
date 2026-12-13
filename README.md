# SkipLens

Preview HTTPS destinations before leaving a shortlink. SkipLens reads the current URL locally, unwraps up to six supported redirects and shows the final host and URL. No external resolver or runtime dependencies.

## Install

Create a new script in Tampermonkey or Violentmonkey, replace the template with the contents of [SkipLens.user.js](SkipLens.user.js), and save. Disable overlapping bypass scripts. Updates are manual.

Try https://sfl.gl/?u=aHR0cHM6Ly9leGFtcGxlLm9yZw only if you want to visit that third-party site. The expected preview is example.org if the page loads with the query intact.

Choose **Stay** or press Escape to dismiss. **Continue** replaces the current history entry. Checking the box first allows future skips from this source to any path on that destination origin. Reset via the userscript manager menu on the source site. A destination can redirect again. Previewing a URL does not verify the site.

## Supported URL patterns

Exact HTTPS hosts only. Values may be URL encoded, Base64 or Base64URL.

| Host and optional required path | Parameter |
| --- | --- |
| coinilium.net, ecryptly.com, equickle.com | id |
| blog.klublog.com, kongutoday.com, proappapk.com, hipsonyc.com | safe |
| sfl.gl, kisalt.digital, l.instagram.com, l.facebook.com/l.php | u |
| adtival.network | shortid |
| www.google.com/url, www.youtube.com/redirect | q |
| www.reddit.com/out | url |
| linkvertise.com | r |

Runs once per document. Opaque IDs, server-side gates, KRNL keys and CAPTCHA challenges are unsupported. Live sites can change or redirect before the script starts.

## Development

Run `node test.cjs` for offline fixtures. Keep metadata matches and the rules map aligned. Inspired by the supplied Bypass All Shortlinks variants and Additional Bypass / Linkvertise references. Settings use userscript storage and a native dialog in place of MonkeyConfig Mod.
