#!/usr/bin/env python3
"""src/ 의 원본을 합쳐 index.html 을 만든다.  사용: python3 build.py [--pack 캐릭터팩폴더]
그림(assets/sprites.json)은 한 번 뽑아 두면 팩 없이도 다시 조립된다. 표지 assets/img/cover_04.webp 가 있으면 대체 표지 대신 쓴다."""
import base64, json, os, re, subprocess, sys
R = os.path.dirname(os.path.abspath(__file__)); rd = lambda p: open(os.path.join(R, p), encoding='utf-8').read()
body, app = rd('src/body.html'), rd('src/app.js')
NAMES = {'doc': '박사', 'asst': '조수 하루', 'fly': '초파리 연구원', 'robo': '주판봇', 'sia': '인턴 시아', 'moa': '인턴 모아', 'x1': 'X1', 'x2': 'X2', 'x3': 'X3'}
used = set(re.findall(r'\{\{say:(\w+):(\w+):', body)); need = {(w, m, '96') for w, m in used}
need |= set(re.findall(r'\{\{img:(\w+):(\w+):(\d+)\}\}', body))
need |= {('fly', m, '192') for m in ('point', 'arms', 'type')} | {('robo', m, '192') for m in ('coin', 'wow', 'happy')} | {('doc', 'judge', '96'), ('asst', 'report', '96')}
need |= {(w, m, '96') for w, ms in {'sia': 'smile proud shock', 'moa': 'smile cheer shock', 'x1': 'e13 e01 e24 e09', 'x2': 'e13 e01 e24 e09', 'x3': 'e13 e01 e04'}.items() for m in ms.split()}
COVER = [('sia', 'smile'), ('x1', 'e13'), ('asst', 'report'), ('fly', 'magnify'), ('doc', 'front'), ('robo', 'coin'), ('x3', 'e13'), ('x2', 'e13'), ('moa', 'smile')]; need |= {(w, m, '192') for w, m in COVER}
sp_path = os.path.join(R, 'assets/sprites.json')
if '--pack' in sys.argv:
    P = sys.argv[sys.argv.index('--pack') + 1]; mp = json.load(open(P + '/expression_map.json', encoding='utf-8')); S = {}
    for w, m, s in sorted(need):
        k = mp.get(w + '_' + m, {'key': w + '_' + m})['key']; f = [os.path.join(d, x) for d, _, fs in os.walk('%s/webp/%s' % (P, s)) for x in fs if x.startswith(k + '.') or x == k + '.webp'][0]
        S['%s_%s_%s' % (w, m, s)] = 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
    json.dump(S, open(sp_path, 'w'))
S = json.load(open(sp_path)); miss = [k for k in need if '_'.join(k) not in S]; assert not miss, miss
img = lambda w, m, s: '<img data-who="%s" data-mood="%s" data-img="%s_%s" data-sp="%s_%s_%s" alt="" aria-hidden="true" width="%s" height="%s">' % (w, m, w, m, w, m, s, s, s)
say = lambda q: '<div class="say" data-who="%s">%s<div><b class="name">%s</b><p>%s</p></div></div>' % (q[1], img(q[1], q[2], '96'), NAMES[q[1]], q[3])
body = re.sub(r'\{\{say:(\w+):(\w+):(.*?)\}\}', say, body); body = re.sub(r'\{\{img:(\w+):(\w+):(\d+)\}\}', lambda q: img(*q.groups()), body)
body = re.sub(r'\{\{(\d+)\}\}', r'<a class="fn" href="#ref\1">[\1]</a>', body)
GL = json.loads(rd('src/gloss.json')); body = re.sub(r'\[\[(.*?)\]\]', lambda q: '<button class="jt" type="button" data-t="%s">%s</button>' % (q[1], q[1]) if q[1] in GL else sys.exit('용어 없음: ' + q[1]), body)
def cover():
    f = os.path.join(R, 'assets/img/cover_04.webp')
    if os.path.exists(f): return '<img src="assets/img/cover_04.webp" width="1600" height="900" fetchpriority="high" decoding="async" alt="초파리 연구원이 자기 뇌 지도를 펼쳐 보이고 연구실 식구들이 둘러서서 들여다보는 픽셀 그림">'
    # 대체 표지: 네모 격자로 그린 초파리 뇌 지도(왼쪽)와 이어진 점 그림(오른쪽)
    b = ['....oo......oo....', '..oooooo..oooooo..', '.ooggoooooooooggo.', 'ooogoogooooogoogoo', 'oogooooggggooooogo', 'ooogoogoooogoogooo', '.ooggoooggoooggoo.', '..ooooo.oo.ooooo..', '....o...oo...o....']
    n = ['g.....m.....r', '.\\..//.\\..//.', '..gggmmmmrr..', './/.\\.//.\\...', 'g.....m.....r', '..\\..//.\\....', '...ggm...mr..', './/....\\.....', 'g.....m......']
    col = {'o': '#d9a9e6', 'g': '#4fae78', 'm': '#9b3fb5', 'r': '#c9302c', '/': '#b9c5d3', '\\': '#b9c5d3'}
    rc = lambda rows, x0, y0, k: ''.join('<rect x="%d" y="%d" width="%d" height="%d" fill="%s"/>' % (x0 + i * k, y0 + j * k, k, k, col[c]) for j, r in enumerate(rows) for i, c in enumerate(r) if c in col)
    fr = lambda x, y, w, h: '<rect x="%d" y="%d" width="%d" height="%d" fill="#fff" stroke="#9fb0c4" stroke-width="6"/>' % (x, y, w, h)
    sc = '<svg class="scene" viewBox="0 0 1200 430" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" role="img" aria-label="벽에 걸린 초파리 뇌 지도와 신경망 그림 앞에 선 연구실 식구들"><rect y="345" width="1200" height="85" fill="#cfdbea"/>' + ''.join('<rect x="%d" y="345" width="4" height="85" fill="#bccbdd"/>' % x for x in range(0, 1200, 80)) + fr(170, 34, 330, 190) + rc(b, 191, 60, 16) + fr(700, 34, 330, 190) + rc(n, 757, 57, 16) + '</svg>'
    return sc + '<div class="line">' + ''.join(img(w, m, '192') for w, m in COVER) + '</div>'
body = body.replace('{{COVER}}', cover())
if 'cover_04.webp" width' in body: body = body.replace('<div class="cover"', '<div class="cover has-art"')
FG = {j['key']: j for j in map(json.loads, rd('docs/images/jobs.jsonl').splitlines())}
def fig(q):
    k = q[1]; f = 'assets/img/%s.webp' % k
    return '<figure class="scene-fig"><img data-img="%s" src="%s" width="1200" height="800" loading="lazy" alt="%s"><figcaption>%s</figcaption></figure>' % (k, f, FG[k]['alt'], FG[k]['caption']) if os.path.exists(os.path.join(R, f)) else ''
body = re.sub(r'\{\{FIG:(\w+)\}\}', fig, body)
refs = json.loads(rd('kg/refs.json'))
body = body.replace('{{REFS}}', ''.join('<li id="ref%d">%s</li>' % (i + 1, r['lab']['html']) for i, r in enumerate(refs)))
assert '{{' not in body, re.findall(r'\{\{.{0,40}', body)
app = app.replace('__GLOSS__', json.dumps(GL, ensure_ascii=False))
T = '실제 초파리와 우리가 그린 뉴런 | 초파리 특별편 4'; D = '초파리의 실제 신경 회로와 신경망 모델에게 같은 일을 시켜 놓고 시간, 값을 정하는 법, 연결, 몸 네 가지로 비교하는 해설. 글 안상선.'; U = 'https://adminmrobo.github.io/fruitfly_special_04/'
pxfix = rd('src/pxfix.html')
og = '<meta property="og:image" content="%sassets/img/og_04.jpg">' % U
head = '''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>%s</title><meta name="description" content="%s"><meta name="author" content="안상선"><meta name="ahnboat:skill" content="ai-lab-explainer-plain 1.6">
<meta property="og:type" content="article"><meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s">%s
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet">
<style>
%s</style>
%s
</head><body>
''' % (T, D, T, D, U, og, rd('src/style.css'), pxfix)
js = 'var SPRITE=' + json.dumps({k: v for k, v in S.items() if tuple(k.split('_')) in need}) + ';document.querySelectorAll("img[data-sp]").forEach(function(i){i.src=SPRITE[i.dataset.sp]});\n' + 'var FLY3D=' + rd('assets/fly3d.json') + ';var EYE3D=' + rd('assets/eye3d.json') + ';var NEURON3D=' + rd('assets/neuron3d.json') + ';\n' + rd('src/toy.js') + rd('src/neuron_sim.js') + app + rd('src/three.js') + rd('src/neuron.js')
out = os.path.join(R, 'index.html'); open(out, 'w', encoding='utf-8').write(head + body + '<script>\n' + js + '</script>\n</body></html>\n')
K = os.path.join(R, 'tools')
subprocess.check_call([sys.executable, K + '/retrofit.py', out, '--kg', R + '/kg/kg.json', '--refs', R + '/kg/refs.json', '--meta', R + '/kg/meta.json', '--js', 'inline', '-o', out])
print('index.html', os.path.getsize(out) // 1024, 'KB')
