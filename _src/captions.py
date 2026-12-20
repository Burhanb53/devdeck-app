# Captions for the film, from the spoken script and its timings.  Run in the site folder:  python _src/captions.py
import json, re, sys
L = '../devdeck-launch/'; sys.path.insert(0, L + 'story'); from script import PARTS
T = json.load(open(L + 'out/_work/story/times.json', encoding='utf8')); C = json.load(open(L + 'story/cuts.json', encoding='utf8'))
ts = lambda s: f'{int(s // 3600):02}:{int(s // 60) % 60:02}:{s % 60:06.3f}'
for lang, col in (('hi', 2), ('en', 3)):
    vo = {re.search(r'final-\w\w-(\w+)\.wav', p).group(1): b * .6 for b, p in C[lang]['vo']}; cues = []
    for part in PARTS:
        text = re.sub(r'\s+', ' ', re.sub(r'<\w+>', '', part[col])).strip(); t = T[f'{lang}-{part[0]}']; pts = [(0, 0.)]; pos = 0
        for word, at in t['at'].items():
            i = text.find(word, pos); assert i >= 0, (part[0], word); pos = i
            if i > pts[-1][0]: pts.append((i, at))
        pts.append((len(text), t['len']))
        def when(i): a, b = next((a, b) for a, b in zip(pts, pts[1:]) if i <= b[0]); return a[1] + (b[1] - a[1]) * (i - a[0]) / (b[0] - a[0])
        chunks = []   # sentences, long ones split at a comma, short ones joined
        for m in re.finditer(r'.+?(?:[.?!]+(?=\s|$)|$)', text):
            a, s = m.start(), m.group()
            while len(s) > 62:
                cut = max([s.rfind(x, 18, 58) for x in (', ', ': ')]); cut = cut + 1 if cut > 0 else s.rfind(' ', 0, 52)
                chunks.append([a, a + cut]); a += cut; s = s[cut:]
            if s.strip(): chunks.append([a, a + len(s)])
        out = []
        for a, b in chunks:
            if out and b - out[-1][0] <= 44: out[-1][1] = b
            else: out.append([a, b])
        cues += [(vo[part[0]] + when(a), vo[part[0]] + when(b), text[a:b].strip()) for a, b in out]
    with open(f'assets/film/devdeck-{lang}.vtt', 'w', encoding='utf8', newline='\n') as f:
        f.write('WEBVTT\n\n' + '\n\n'.join(f'{ts(a)} --> {ts(b)}\n{s}' for a, b, s in cues) + '\n')
    print(lang, len(cues), 'cues, longest', max(len(c[2]) for c in cues), 'shortest s', round(min(c[1] - c[0] for c in cues), 2))
