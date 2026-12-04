#!/usr/bin/env python3
"""Build one "Luca vs Marco" episode from episodes/<id>.json.

  python3 tools/build_episode.py episodes/002-takeout.json          # numbers + voices + timings
  python3 tools/build_episode.py episodes/002-takeout.json --no-tts # numbers only (reuse assets/vo)
  python3 tools/build_episode.py episodes/002-takeout.json --only l4,l5  # re-voice just these lines

Writes episode.js (the episode, with every number computed here, never typed by hand),
assets/vo/*.mp3 + *.json (ElevenLabs, with timestamps) and vo-data.js (word timings).
Exits 2 if a voice line is too long for its slot in the timeline: shorten that line and run again.
"""
import json, base64, os, sys, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NARRATOR = 'nPczCjzI2devNBz1zQrb'  # ElevenLabs premade "Brian" (deep, calm storyteller)
MARCO = 'IKne3meq5aSn9XLyUdCD'     # ElevenLabs premade "Charlie"
# seconds available for each line (from score.js VO_AT and the next event)
SLOTS = {'l1': 3.3, 'l2': 3.45, 'l3': 3.9, 'l4': 3.0, 'l5': 5.8, 'l6': 2.1, 'm1': 1.8, 'l7': 1.7, 'l8': 4.9, 'l9': 5.5}
STYLE = {'l1': (0.4, 0.4), 'l2': (0.35, 0.55), 'l3': (0.45, 0.35), 'l4': (0.45, 0.35), 'l5': (0.4, 0.45), 'l6': (0.4, 0.45),
         'm1': (0.3, 0.6), 'l7': (0.5, 0.3), 'l8': (0.35, 0.55), 'l9': (0.35, 0.55)}


def fv(monthly, rate, years):
    r, n = rate / 12, years * 12
    return monthly * ((1 + r) ** n - 1) / r


def usd(v):
    return '$' + f'{int(round(v)):,}'


def k(v):
    return '$' + f'{int(round(v / 1000))}K'


def num(v, unit):
    return f'{int(round(v)):,} {unit}'


def labels(ep):
    if ep.get('mode') == 'count':
        # things that add up day by day (pages -> books, minutes -> hours, steps -> km): plain arithmetic, no growth rate
        tot = lambda per, div, y: per * 365 * y / (div or 1)
        Y = {y: tot(ep['perDay'], ep.get('divisor', 1), y) for y in (10, 20, 30)}
        M30 = tot(ep['marcoPerDay'], ep.get('marcoDivisor', 1), 30)
        return {'Y10': num(Y[10], ep['unit']), 'Y20': num(Y[20], ep['unit']), 'Y30': num(Y[30], ep['unit']),
                'PAID': num(M30, ep['marcoUnit']), 'PAIDK': num(M30, ep['marcoUnit']), 'GROWTHK': '', 'MONTHLY': '', 'PRICE': ep['price']}
    m, r = ep['monthly'], ep.get('rate', 0.07)
    y10, y20, y30 = (round(fv(m, r, y) / 1000) * 1000 for y in (10, 20, 30))
    paid = m * 12 * 30
    return {'Y10': usd(y10), 'Y20': usd(y20), 'Y30': usd(y30), 'PAID': usd(paid), 'PAIDK': k(paid),
            'GROWTHK': k(fv(m, r, 30) - paid), 'MONTHLY': usd(m), 'PRICE': ep['price']}


def tts(key, voice, text, out, speed=1.0):
    stab, style = STYLE[key]
    body = json.dumps({'text': text, 'model_id': 'eleven_multilingual_v2', 'language_code': 'en',
                       'voice_settings': {'stability': stab, 'similarity_boost': 0.8, 'style': style, 'use_speaker_boost': True, 'speed': speed}}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128',
                                 data=body, headers={'xi-api-key': 'set-by-proxy', 'Content-Type': 'application/json'})
    try:
        r = json.load(urllib.request.urlopen(req, timeout=120))
    except urllib.error.HTTPError as e:
        sys.exit(f'ElevenLabs refused {key}: {e.code} {e.read()[:300]!r}')
    open(f'{out}/{key}.mp3', 'wb').write(base64.b64decode(r['audio_base64']))
    a = r['alignment']
    json.dump({'text': text, 'chars': a['characters'], 'start': a['character_start_times_seconds'], 'end': a['character_end_times_seconds']},
              open(f'{out}/{key}.json', 'w'))


def words_of(path):
    a = json.load(open(path))
    words, cur = [], None
    for c, s, e in zip(a['chars'], a['start'], a['end']):
        if c.isspace():
            if cur: words.append(cur); cur = None
            continue
        if not cur: cur = {'w': '', 't': s, 'end': e}
        cur['w'] += c; cur['end'] = e
    if cur: words.append(cur)
    return {'text': a['text'], 'dur': a['end'][-1], 'words': [{'w': w['w'], 't': round(w['t'], 3), 'end': round(w['end'], 3)} for w in words]}


def main():
    cfg_path = sys.argv[1]
    ep = json.load(open(cfg_path))
    L = labels(ep)
    lines = {k2: v.format(**L) for k2, v in ep['lines'].items()}
    out = os.path.join(ROOT, 'assets', 'vo'); os.makedirs(out, exist_ok=True)
    only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
    if '--no-tts' not in sys.argv:
        for key, text in lines.items():
            if only and key not in only: continue
            tts(key, MARCO if key == 'm1' else NARRATOR, text, out)
            d = words_of(f'{out}/{key}.json')['dur']
            if d > SLOTS[key] and d <= SLOTS[key] * 1.2:  # a little too long: say it a touch faster
                tts(key, MARCO if key == 'm1' else NARRATOR, text, out, speed=round(min(1.2, d / SLOTS[key] * 1.04), 2))
            print('voice', key, 'ok')
    data = {key: words_of(f'{out}/{key}.json') for key in lines}
    bad = [(key, round(d['dur'], 2), SLOTS[key]) for key, d in data.items() if d['dur'] > SLOTS[key]]
    episode = {k2: ep[k2] for k2 in ('mode', 'perDay', 'divisor', 'unit', 'marcoPerDay', 'marcoDivisor', 'marcoUnit', 'marcoLabel',
                                     'lucaItem', 'jarLabel', 'footnote', 'marcoPrice') if k2 in ep}
    episode.update({'id': ep['id'], 'item': ep['item'], 'monthly': ep.get('monthly', 0), 'rate': ep.get('rate', 0.07), 'salary': ep['salary'],
                    'shop': ep['shop'], 'keywords': ep.get('keywords', []), 'labels': L, 'lines': lines})
    if 'footnote' in episode: episode['footnote'] = episode['footnote'].format(**L)
    open(os.path.join(ROOT, 'episode.js'), 'w').write('// generated by tools/build_episode.py from ' + os.path.basename(cfg_path) +
        '\n(function(){const D=' + json.dumps(episode, ensure_ascii=False) + ';if(typeof module!=="undefined")module.exports=D;else globalThis.EPISODE=D;})();\n')
    open(os.path.join(ROOT, 'vo-data.js'), 'w').write('// generated from ElevenLabs alignment\n(function(){const D=' + json.dumps(data, ensure_ascii=False) +
        ';if(typeof module!=="undefined")module.exports=D;else globalThis.VODATA=D;})();\n')
    print(json.dumps(L, indent=1))
    for key, d in data.items():
        print(f"{key} {d['dur']:.2f}s / {SLOTS[key]}s  {d['text']}")
    if bad:
        print('TOO LONG (shorten these lines, then rebuild):', bad)
        sys.exit(2)


if __name__ == '__main__':
    main()
