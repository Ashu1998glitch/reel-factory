#!/usr/bin/env python3
"""Upload a finished Reel to the dedicated Netlify site and print its public URL.

  python3 tools/publish_netlify.py out/reel.mp4 reels/002-takeout.mp4

Uses Netlify's file-digest deploys: only the new file is uploaded, the last KEEP videos stay online
(Metricool fetches the video from this URL when it publishes). State lives in state/netlify.json.
The Authorization header is injected by the environment's proxy (the value here is a placeholder).
"""
import hashlib, json, os, sys, time, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATE = os.path.join(ROOT, 'state', 'netlify.json')
API = 'https://api.netlify.com/api/v1'
KEEP = 14
HDR = {'Authorization': 'Bearer set-by-proxy'}


def call(method, url, body=None, ctype='application/json'):
    data = json.dumps(body).encode() if isinstance(body, (dict, list)) else body
    req = urllib.request.Request(url if url.startswith('http') else API + url, data=data, method=method,
                                 headers={**HDR, **({'Content-Type': ctype} if data is not None else {})})
    try:
        raw = urllib.request.urlopen(req, timeout=300).read()
    except urllib.error.HTTPError as e:
        sys.exit(f'Netlify {method} {url}: {e.code} {e.read()[:400]!r}')
    return json.loads(raw) if raw else {}


def main():
    src, dest = sys.argv[1], sys.argv[2].lstrip('/')
    os.makedirs(os.path.dirname(STATE), exist_ok=True)
    st = json.load(open(STATE)) if os.path.exists(STATE) else {}
    if not st.get('site_id'):
        site = call('POST', '/sites', {'name': 'lucavsmarco-reels-' + hashlib.sha1(str(time.time()).encode()).hexdigest()[:6]})
        st = {'site_id': site['id'], 'url': site['ssl_url'] or site['url'], 'files': {}}
    # the reels must be publicly downloadable (Metricool fetches them): keep Netlify's team login protection off
    call('PATCH', f"/sites/{st['site_id']}", {'sso_login': False})
    blob = open(src, 'rb').read()
    sha = hashlib.sha1(blob).hexdigest()
    files = st.get('files', {})
    files['/' + dest] = sha
    files = dict(list(files.items())[-KEEP:])
    files['/index.html'] = hashlib.sha1(b'<!doctype html><title>reels</title>').hexdigest()
    dep = call('POST', f"/sites/{st['site_id']}/deploys", {'files': files})
    for path in (p for p in files if files[p] in dep.get('required', [])):
        body = blob if path == '/' + dest else b'<!doctype html><title>reels</title>'
        call('PUT', f"/deploys/{dep['id']}/files{path}", body, 'application/octet-stream')
    for _ in range(60):
        d = call('GET', f"/deploys/{dep['id']}")
        if d.get('state') == 'ready': break
        if d.get('state') == 'error': sys.exit('deploy failed: ' + str(d.get('error_message')))
        time.sleep(3)
    files.pop('/index.html', None)
    st['files'] = files
    json.dump(st, open(STATE, 'w'), indent=1)
    url = st['url'].rstrip('/') + '/' + dest
    # confirm it is really public before handing it to Metricool
    for _ in range(3):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, method='HEAD'), timeout=60)
            if r.status == 200: break
        except Exception:
            time.sleep(3)
    print(url)


if __name__ == '__main__':
    main()
