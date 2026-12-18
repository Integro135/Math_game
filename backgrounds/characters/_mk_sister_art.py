"""Build the canvas-rig ART MODULES of Anna and Elza from their design sources.

    backgrounds/characters/anna/anna.html  ->  backgrounds/characters/anna/anna.art.js   (window.AnnaArt)
    backgrounds/characters/elza/elza.html  ->  backgrounds/characters/elza/elza.art.js   (window.ElzaArt)

The two .html files are the hand-built, documented design sources (inline SVG,
animated with CSS). A canvas scene cannot use that markup as it is, so this
script cuts each figure into its RIG LAYERS, in draw order, and writes them out
as strings: one small SVG document per layer can then be made at run time,
loaded as an image and painted once into a sprite (aurora/rigs/people.js does
that, and poses the sprites every frame). Per layer the module holds

    n     its name (legL, skirt, armR, head ...)
    b     its box [x, y, w, h] in the picture's own pixel space, strokes included
    d     the <defs> it needs, and nothing else (gradients, clips, <use> targets)
    s     its markup

plus   unit     how picture pixels become the scene's unit space (feet at 0,0)
       pivots   where each layer turns, anchors: hands, mouth, top of the head
       eyes / lids   the head is stored once, with the open eyes and the shut
                eyes as two pieces: @@EYES@@ and @@LIDS@@ mark where they go
       cape     (Elza) the key shapes of the SMIL cloth wave, for in-between
                frames: the cape's paths in d carry @@C0@@ ... as their d.

Run it again after ANY edit of the art:      python backgrounds/characters/_mk_sister_art.py
(needs Playwright and Chrome, as the tests do: the boxes are measured in a
real browser). --check only reports whether the modules are up to date.
"""
import json
import math
import os
import re
import sys
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'tests'))
SVGNS = 'http://www.w3.org/2000/svg'
NS = '{%s}' % SVGNS
ET.register_namespace('', SVGNS)

# who is cut how.  layers: (name, selector) | (name, ('between', selA, selB)) in DRAW ORDER;
# selectors are class names inside `parent`.  All numbers are picture pixels.
CHARS = {
    'anna': {
        'glob': 'AnnaArt', 'parent': None,                       # None: the wrapper group itself
        'unit': {'u': 204 / 553.1, 'ox': 167, 'oy': 574.6},
        'layers': [('legL', 'leg-l'), ('legR', 'leg-r'), ('skirt', 'anna-skirt'), ('chest', ('between', 'anna-skirt', 'arm-l')),
                   ('armL', 'arm-l'), ('armR', 'arm-r'), ('bodice', ('between', 'arm-r', 'anna-head')), ('head', 'anna-head')],
        'head': ('chibi-eyes', 'anna-lids'),
        'pivots': {'armL': [129, 232], 'armR': [205.6, 232], 'legL': [149, 432], 'legR': [201.7, 432], 'waist': [167, 306], 'neck': [168, 204]},
        'anchors': {'handL': [31, 347], 'handR': [303.5, 348], 'top': [172, 22], 'head': [170, 118], 'mouth': [168, 178]},
    },
    'elza': {
        'glob': 'ElzaArt', 'parent': 'elza-body',
        'unit': {'u': 0.54, 'ox': 216, 'oy': 394.8},
        'layers': [('wingR', 'elza-wing-r'), ('wingL', 'elza-wing-l'), ('cape', 'elza-cape'), ('legL', 'leg-l'), ('legR', 'leg-r'), ('armR', 'arm-r'),
                   ('capeStrip', 'elza-cape-strip'), ('skirt', 'elza-skirt'), ('bodice', 'elza-bodice'), ('armL', 'arm-l'), ('collar', 'elza-collar'),
                   ('braid', 'elza-braid'), ('head', 'elza-head')],
        'head': ('chibi-eyes', 'elza-eyes-closed'),
        'cape': 'cape',
        'pivots': {'armL': [205, 192], 'armR': [251, 207], 'legL': [176, 332], 'legR': [214, 346], 'waist': [228, 222], 'neck': [232, 166],
                   'wingL': [186, 180], 'wingR': [254, 192], 'braid': [252, 165], 'cape': [212, 194], 'body': [222, 330]},
        'anchors': {'handL': [150, 248], 'handR': [291, 241], 'top': [222, 25], 'head': [224, 100], 'mouth': [240, 152]},
    },
}

MEASURE_JS = r'''
(specs) => {
  const svg = document.querySelector('svg'), wrap = svg.querySelector('g'), inv = wrap.getScreenCTM().inverse();
  const SH = 'path,ellipse,circle,rect,use,polygon,line,polyline';
  function grow(B, el){
    const els = el.matches(SH) ? [el] : el.querySelectorAll(SH);
    for (const e of els){
      if (e.closest('defs')) continue;
      let b; try { b = e.getBBox(); } catch (_){ continue; }
      if (!b.width && !b.height) continue;
      const cs = getComputedStyle(e), sw = cs.stroke && cs.stroke !== 'none' ? (parseFloat(cs.strokeWidth) || 0) : 0, m = inv.multiply(e.getScreenCTM());
      for (const [px, py] of [[b.x - sw / 2, b.y - sw / 2], [b.x + b.width + sw / 2, b.y - sw / 2], [b.x - sw / 2, b.y + b.height + sw / 2], [b.x + b.width + sw / 2, b.y + b.height + sw / 2]]){
        const X = m.a * px + m.c * py + m.e, Y = m.b * px + m.d * py + m.f;
        if (X < B[0]) B[0] = X; if (Y < B[1]) B[1] = Y; if (X > B[2]) B[2] = X; if (Y > B[3]) B[3] = Y; }
    }
  }
  const out = {};
  for (const sp of specs){
    const B = [1e9, 1e9, -1e9, -1e9];
    if (sp.between){ let e = svg.querySelector('.' + sp.between[0]).nextElementSibling; const end = svg.querySelector('.' + sp.between[1]); while (e && e !== end){ grow(B, e); e = e.nextElementSibling; } }
    else if (sp.cape){                                             // the union over every key shape of the cloth wave
      const el = svg.querySelector('.' + sp.sel);
      for (let k = 0; k < sp.cape[0].length; k++){ sp.ids.forEach((id, i) => document.getElementById(id).setAttribute('d', sp.cape[i][k])); grow(B, el); }
      sp.ids.forEach((id, i) => document.getElementById(id).setAttribute('d', sp.cape[i][0]));
    }
    else grow(B, svg.querySelector('.' + sp.sel));
    out[sp.name] = B;
  }
  return out;
}
'''


def frag(el):
    """One element as markup, without the namespace declaration ElementTree adds, without its tail."""
    s = ET.tostring(el, encoding='unicode')
    s = s[:s.rindex('>') + 1]
    s = s.replace(' xmlns="%s"' % SVGNS, '')
    return re.sub(r'>\s+<', '><', s).strip()


def refs(s):
    return set(re.findall(r'url\(#([^)]+)\)', s)) | set(re.findall(r'href="#([^"]+)"', s))


def cls(el):
    return (el.get('class') or '').split()


def find_class(root, name):
    hits = [e for e in root.iter() if name in cls(e)]
    assert len(hits) == 1, (name, len(hits))
    return hits[0]


def nums(d):
    return re.findall(r'-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?', d)


def build(name):
    cfg = CHARS[name]
    src = os.path.join(HERE, name, name + '.html')
    html = open(src, encoding='utf-8').read()
    svg = html[html.index('<svg'):html.index('</svg>') + 6]
    root = ET.fromstring(svg)
    wrap = list(root)[0]
    defs = wrap.find(NS + 'defs')
    parent = find_class(wrap, cfg['parent']) if cfg['parent'] else wrap

    # every defs entry by the ids it holds
    dmap, dstr, order = {}, {}, []
    for i, d in enumerate(list(defs)):
        s = frag(d); dstr[i] = s; order.append(i)
        for e in d.iter():
            if e.get('id'):
                assert e.get('id') not in dmap, 'duplicate id ' + e.get('id')
                dmap[e.get('id')] = i
    # the cloth wave: take the key shapes out of the cape's paths
    cape = None
    if cfg.get('cape'):
        ids, keys = [], []
        for i in order:
            m = re.search(r'<animate\b[^>]*\bvalues="([^"]*)"[^>]*/>', dstr[i])
            if not m:
                continue
            vals = [v.strip() for v in m.group(1).split(';') if v.strip()]
            pid = re.search(r'\bid="([^"]+)"', dstr[i]).group(1)
            base = re.search(r'\bd="([^"]*)"', dstr[i]).group(1)
            shape = re.sub(r'-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?', '#', vals[0])
            for v in vals:
                assert re.sub(r'-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?', '#', v) == shape, 'cape keys of %s differ in structure' % pid
            if nums(base) != nums(vals[0]):
                print('  note: %s: its static d is not its first key' % pid)
            s = dstr[i].replace(m.group(0), '')
            dstr[i] = re.sub(r'\bd="[^"]*"', 'd="@@C%d@@"' % len(ids), s, count=1)
            ids.append(pid); keys.append(vals)
        assert ids, 'no animated cape paths found'
        dur = float(re.search(r'<animate\b[^>]*\bdur="([\d.]+)s"', svg).group(1))
        cape = {'layer': cfg['cape'], 'ids': ids, 'keys': keys, 'dur': dur, 'loop': all(k[0] == k[-1] for k in keys)}
    assert '<animate' not in ''.join(dstr.values()), 'an animation is left in the defs'

    def defs_for(markup):
        need, todo = set(), list(refs(markup))
        while todo:
            r = todo.pop()
            assert r in dmap, 'unknown reference #' + r
            i = dmap[r]
            if i in need:
                continue
            need.add(i); todo += list(refs(dstr[i]))
        return '<defs>' + ''.join(dstr[i] for i in order if i in need) + '</defs>' if need else ''

    kids = list(parent)
    layers, specs = [], []
    eyes = lids = None
    for lname, how in cfg['layers']:
        if isinstance(how, tuple):
            a, b = kids.index(find_class(parent, how[1])), kids.index(find_class(parent, how[2]))
            assert a < b
            s = ''.join(frag(k) for k in kids[a + 1:b]); specs.append({'name': lname, 'between': [how[1], how[2]]})
        else:
            el = find_class(parent, how)
            assert el in kids, how + ' is not a direct child of the rig parent'
            s = frag(el)
            if lname == 'head':
                e_el, l_el = find_class(el, cfg['head'][0]), find_class(el, cfg['head'][1])
                e_s, l_s = frag(e_el), frag(l_el)
                assert s.count(e_s) == 1 and s.count(l_s) == 1
                s = s.replace(e_s, '@@EYES@@').replace(l_s, '@@LIDS@@')
                eyes, lids = e_s, re.sub(r'\sopacity="0"', '', l_s, count=1)
                assert 'opacity="0"' not in lids[:lids.index('>')]
            specs.append({'name': lname, 'sel': how, 'cape': cape['keys'], 'ids': cape['ids']} if cape and lname == cape['layer'] else {'name': lname, 'sel': how})
        full = s.replace('@@EYES@@', eyes or '').replace('@@LIDS@@', lids or '') if lname == 'head' else s
        d = defs_for(full)
        assert ('@@C' in d) == bool(cape and lname == cape['layer']), 'cape paths leak into layer ' + lname
        layers.append({'n': lname, 'b': None, 'd': d, 's': s})
    # the inherited presentation attributes of the groups above the layers
    attrs = ''
    if parent is not wrap:
        chain, e = [], parent
        pm = {c: p for p in wrap.iter() for c in p}
        while e is not wrap:
            chain.append(e); e = pm[e]
        for g in reversed(chain):
            for k, v in g.attrib.items():
                if k not in ('class', 'id'):
                    assert k.startswith('stroke-'), 'cannot carry over %s on a parent group' % k
                    attrs += ' %s="%s"' % (k, v)

    # measure every layer in a real browser
    from helpers import CHROME_EXE
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=CHROME_EXE, headless=True)
        pg = br.new_page(viewport={'width': 1200, 'height': 1300})
        pg.goto('file:///' + src.replace('\\', '/'))
        pg.add_style_tag(content='*{animation:none!important}')
        pg.evaluate("document.querySelectorAll('animate').forEach(a => a.remove())")
        boxes = pg.evaluate(MEASURE_JS, specs)
        br.close()
    PAD = 2.0
    for L in layers:
        x0, y0, x1, y1 = boxes[L['n']]
        assert x1 > x0 and y1 > y0, 'empty layer ' + L['n']
        x0, y0 = math.floor(x0 - PAD), math.floor(y0 - PAD)
        L['b'] = [x0, y0, math.ceil(x1 + PAD) - x0, math.ceil(y1 + PAD) - y0]

    piv, anc = cfg['pivots'], cfg['anchors']
    art = {'name': name, 'src': '%s/%s.html' % (name, name), 'unit': cfg['unit'], 'attrs': attrs.strip(), 'layers': layers, 'eyes': eyes, 'lids': lids,
           'pivots': piv, 'anchors': anc,
           # how far each arm is lifted out to its own side in the art (0 = hanging straight down), and how long it is
           'arms': {k: {'a0': round(math.atan2(abs(anc[h][0] - piv[k][0]), anc[h][1] - piv[k][1]), 4), 'len': round(math.hypot(anc[h][0] - piv[k][0], anc[h][1] - piv[k][1]), 1)}
                    for k, h in (('armL', 'handL'), ('armR', 'handR'))}}
    if cape:
        art['cape'] = cape
    body = json.dumps(art, ensure_ascii=False, separators=(',', ':'))
    head = ('/* ── %s/%s.art.js — %s cut into rig layers for a canvas scene (GENERATED: do not edit) ──\n'
            '   Made by backgrounds/characters/_mk_sister_art.py from %s/%s.html, the hand-built design source:\n'
            '   change the art THERE and run the script again. Each layer is a piece of SVG markup with\n'
            '   its own <defs> and its box in the picture\'s pixel space; aurora/rigs/people.js turns every\n'
            '   layer into a sprite and poses them (see that file, and the script\'s docstring, for the\n'
            '   fields).  window.%s = { name, unit, attrs, layers, eyes, lids, pivots, anchors, arms%s }  */\n'
            % (name, name, name.capitalize(), name, name, cfg['glob'], ', cape' if cape else ''))
    out = head + '(function(){ window.%s = %s; })();\n' % (cfg['glob'], body)
    return out.replace('\n', '\r\n'), art


def main():
    check = '--check' in sys.argv
    stale = False
    for name in CHARS:
        text, art = build(name)
        path = os.path.join(HERE, name, name + '.art.js')
        old = open(path, encoding='utf-8', newline='').read() if os.path.exists(path) else None
        same = old == text
        print('%s: %d layers, %d bytes%s' % (name, len(art['layers']), len(text.encode('utf-8')), ' (up to date)' if same else ' (CHANGED)' if old is not None else ' (new)'))
        for L in art['layers']:
            print('   %-10s box %-26s defs %6d  markup %6d' % (L['n'], L['b'], len(L['d']), len(L['s'])))
        print('   arms', art['arms'], '| cape keys', len(art['cape']['keys'][0]) if 'cape' in art else '-')
        if not same:
            stale = True
            if not check:
                open(path, 'w', encoding='utf-8', newline='').write(text)
    if check and stale:
        print('STALE: run  python backgrounds/characters/_mk_sister_art.py'); sys.exit(1)


if __name__ == '__main__':
    main()
