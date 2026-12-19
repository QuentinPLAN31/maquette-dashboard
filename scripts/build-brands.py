import csv, json, re, math, sys, datetime, unicodedata
D = sys.argv[1] if len(sys.argv) > 1 else '.'
TODAY = datetime.date(2026, 12, 18)
THEMES = ['Finance','Productivité','Marketing','Création','Beauté','Sport & bien-être','Mode','Maison & déco','Alimentation','Éducation','IA & automatisation','Développeurs','Applis & jeux']
PH = {'productivity':'Productivité','artificial-intelligence':'IA & automatisation','developer-tools':'Développeurs','api-1':'Développeurs','bots':'IA & automatisation','marketing':'Marketing','growth-hacking':'Marketing','analytics':'Marketing','tech':'Productivité','games':'Applis & jeux','ios':'Applis & jeux','mac':'Productivité','web-app':'Productivité','design-tools':'Création','photography':'Création','user-experience':'Création','home':'Maison & déco','books':'Éducation','internet-of-things':'Maison & déco','wearables':'Sport & bien-être'}
ECOM_PH = {'home','books','internet-of-things','wearables'}
csv.field_size_limit(10**9)
def rd(f): return list(csv.DictReader(open(f, encoding='utf-8', errors='replace')))
def key(s): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
def slugph(u):
    m = re.search(r'/products/([^/?]+)', u or ''); return m.group(1) if m else ''
brands = {}
KW = [
 ('Finance', r'\b(financ|invoice|invoicing|payment|bank|accounting|bookkeeping|budget|tax|crypto|invest|trading|loan|fintech|expense|payroll|insurance)'),
 ('Beauté', r'\b(beauty|skincare|skin care|makeup|cosmetic|hair|nail)'),
 ('Mode', r'\b(fashion|clothing|clothes|outfit|wardrobe|sneaker|jewelry|apparel)'),
 ('Sport & bien-être', r'\b(fitness|workout|gym|yoga|meditation|sleep|wellness|health|nutrition|runner|marathon|jogging|mental health|mental fitness|therapy|sport|diet)'),
 ('Alimentation', r'\b(recipe|meal|cooking|restaurant|coffee|food|grocery|kitchen|wine|tea)\b'),
 ('Maison & déco', r'\b(furniture|interior|home decor|garden|smart home|real estate|apartment|rental|decor)'),
 ('Éducation', r'\b(learn|study|course|education|language learning|school|student|teacher|tutor|quiz|flashcard|exam|lesson)'),
 ('Création', r'\b(video|image|photo|design|music|podcast|creative|illustration|logo|animation|3d|art\b|audio|voice|canva|figma|presentation|slides)'),
 ('Marketing', r'\b(marketing|seo|ads\b|advertis|lead|outreach|sales|crm|newsletter|social media|influencer|ugc|brand|growth|campaign|copywriting|ecommerce|e-commerce|shopify)'),
 ('Développeurs', r'\b(developer|developers|api\b|sdk|github|open source|open-source|cli\b|terminal|code editor|coding|devops|database|deploy|backend|frontend|mcp\b)'),
 ('IA & automatisation', r'\b(ai agent|agents|llm|gpt|claude|chatbot|automation|automate|workflow|copilot|assistant)'),
 ('Applis & jeux', r'\b(game|games|gaming|ios app|android app|mobile app|iphone|mac app|widget)'),
]
def refine(desc, cur):
    d = (desc or '').lower()
    for th, rx in KW:
        if re.search(rx, d): return th
    return cur
def clean(u):
    return re.sub(r'^https?://(www\.)?', '', (u or '').strip()).rstrip('/')
def real(u):
    return bool(u) and 'producthunt.com' not in u
CT = {}
for r in rd(f'{D}/ph_contacts_ok.csv'):
    CT[key(r['nom'])] = r
SITES2 = {}
for r in rd(f'{D}/ph_bulk_sites2.csv'):
    if real(r['site']): SITES2[key(r['nom'])] = clean(r['site'])
def add(b):
    b.setdefault('m', ''); b.setdefault('m2', []); b.setdefault('l', {}); b.setdefault('g', '')
    k = key(b['n'])
    if len(k) < 2: return
    o = brands.get(k)
    if not o: brands[k] = b; return
    for f in ('d','s','c','y','p','m','g'):
        if not o[f] and b[f]: o[f] = b[f]
    o['v'] = max(o['v'], b['v'])
    if b['sc'] > o['sc']: o['sc'] = b['sc']
def phscore(v, date, desc):
    s = 15 + min(1, math.log10(v + 1) / math.log10(600)) * 55
    try:
        age = (TODAY - datetime.date.fromisoformat(date)).days
        s += 20 if age <= 30 else 14 if age <= 90 else 8 if age <= 180 else 4 if age <= 365 else 0
    except Exception: pass
    if len(desc or '') >= 20: s += 5
    return int(min(95, round(s)))
for f in ['ph_bulk_big.csv', 'ph_bulk_small.csv', 'ph_a_l_envers.csv']:
    for r in rd(f'{D}/{f}'):
        n = (r['nom'] or '').strip()
        if not n: continue
        v = int(r['votes']) if (r['votes'] or '').isdigit() else 0
        t = r['theme']
        c = CT.get(key(n), {})
        ems = [e.strip() for e in (c.get('emails') or '').split('|') if '@' in e]
        main = (c.get('email_principal') or '').strip() or (ems[0] if ems else '')
        links = {k: clean(c.get(k)) for k in ('instagram', 'tiktok', 'linkedin', 'x', 'youtube') if c.get(k)}
        site = clean(c.get('site_final')) if real(c.get('site_final')) else SITES2.get(key(n), '')
        sc = phscore(v, r['date'], r['description']) + (8 if main else 0) + min(5, len(links))
        add({'n': n, 't': THEMES.index(refine(r['description'], PH.get(t, 'Productivité'))), 'e': 1 if (t in ECOM_PH or re.search(r'e-?commerce|shopify|store|shop\b|products?\b', (r['description'] or '').lower())) else 0, 'sc': min(99, sc), 'd': (r['description'] or '').strip()[:110], 's': site, 'c': '', 'y': 0, 'v': v, 'p': slugph(r['fiche_product_hunt']), 'm': main, 'm2': [e for e in ems if e != main][:2], 'l': links, 'g': (c.get('langue_site') or '').strip().replace('?', '')})
for r in CT.values():
    n = (r['nom'] or '').strip()
    if not n or key(n) in brands: continue
    v = int(r['votes']) if (r['votes'] or '').isdigit() else 0
    t = r['theme']
    ems = [e.strip() for e in (r.get('emails') or '').split('|') if '@' in e]
    main = (r.get('email_principal') or '').strip() or (ems[0] if ems else '')
    links = {k: clean(r.get(k)) for k in ('instagram', 'tiktok', 'linkedin', 'x', 'youtube') if r.get(k)}
    site = clean(r.get('site_final')) if real(r.get('site_final')) else ''
    sc = phscore(v, r['date'], r['description']) + (8 if main else 0) + min(5, len(links))
    add({'n': n, 't': THEMES.index(refine(r['description'], PH.get(t, 'Productivité'))), 'e': 1 if (t in ECOM_PH or re.search(r'e-?commerce|shopify|store|shop\b|products?\b', (r['description'] or '').lower())) else 0, 'sc': min(99, sc), 'd': (r['description'] or '').strip()[:110], 's': site, 'c': '', 'y': 0, 'v': v, 'p': slugph(r['fiche_product_hunt']), 'm': main, 'm2': [e for e in ems if e != main][:2], 'l': links, 'g': (r.get('langue_site') or '').strip().replace('?', '')})
SEC = [('financ', 'Finance'), ('assurance', 'Finance'), ('banc', 'Finance'), ('cosm', 'Beauté'), ('parfum', 'Beauté'), ('mode', 'Mode'), ('habillement', 'Mode'), ('chaussure', 'Mode'), ('textile', 'Mode'), ('aliment', 'Alimentation'), ('restaura', 'Alimentation'), ('boisson', 'Alimentation'), ('vin', 'Alimentation'), ('meuble', 'Maison & déco'), ('décor', 'Maison & déco'), ('immobil', 'Maison & déco'), ('sport', 'Sport & bien-être'), ('santé', 'Sport & bien-être'), ('enseign', 'Éducation'), ('formation', 'Éducation'), ('édition', 'Éducation'), ('publicit', 'Marketing'), ('conseil', 'Marketing'), ('intelligence', 'IA & automatisation'), ('logiciel', 'Productivité'), ('informatique', 'Développeurs'), ('télécom', 'Productivité'), ('jeu', 'Applis & jeux'), ('commerce en ligne', 'Productivité')]
ECOM = ('commerce', 'détail', 'aliment', 'cosm', 'mode', 'habillement', 'restaura', 'vente', 'meuble', 'boisson', 'parfum', 'chaussure', 'textile', 'sport', 'jouet')
for r in rd(f'{D}/wd_marques.csv'):
    n = (r['nom'] or '').strip()
    if not n or re.fullmatch(r'Q\d+', n): continue
    sec = (r['secteur'] or '').lower()
    th = next((t for k, t in SEC if k in sec), 'Productivité')
    y = int(r['creation']) if (r['creation'] or '').isdigit() else 0
    s = 30 + (20 if r['site'] else 0) + (15 if y >= 2015 else 8 if y >= 2000 else 0) + (5 if sec else 0)
    add({'n': n, 't': THEMES.index(th), 'e': 1 if any(k in sec for k in ECOM) else 0, 'sc': min(80, s), 'd': r['secteur'][:110], 's': re.sub(r'^https?://(www\.)?', '', r['site'] or '').rstrip('/'), 'c': r['pays'], 'y': y, 'v': 0, 'p': ''})
out = sorted([b for b in brands.values() if b['m'] or b['l']], key=lambda b: -b['sc'])
rows = [[b['n'], b['t'], b['e'], b['sc'], b['d'], b['s'], b['c'], b['y'], b['v'], b['p'], b['m'], b['m2'], [b['l'].get(k, '') for k in ('instagram', 'tiktok', 'linkedin', 'x', 'youtube')], b['g']] for b in out]
json.dump({'themes': THEMES, 'rows': rows}, open('public/data/brands.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(rows), 'marques', sum(1 for b in out if b['m']), 'emails', sum(1 for b in out if b['l']), 'avec reseaux', sum(1 for b in out if b['s']), 'avec site', sum(1 for b in out if b['g']=='fr'), 'fr')
