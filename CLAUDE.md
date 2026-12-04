# Releasing a new version

After a new version is merged, copy `src/databunkerpro-api.js` over the bundled
copies in these repos (all under `securitybunker/`):

| Repo | File |
| --- | --- |
| databunkerpro | `src/ui/site/js/databunkerpro-api.js` |
| databunkerpro-ui | `src/site/js/databunkerpro-api.js` |
| databunker.org | `static/js/databunkerpro-api.js` |

Check each repo for callers of renamed or removed methods, and for code that
relies on changed responses. databunker.org's demos under `content/` call the
client directly.
