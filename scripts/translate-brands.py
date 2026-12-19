import json, re, sys, ctranslate2, sentencepiece as spm
d = '/root/.local/share/argos-translate/packages/translate-en_fr-1_9/'
tr = ctranslate2.Translator(d + 'model', device='cpu', inter_threads=1, intra_threads=2)
sp = spm.SentencePieceProcessor(model_file=d + 'sentencepiece.model')
P = 'public/data/brands.json'
j = json.load(open(P))
FR = re.compile(r'\b(le|la|les|des|pour|et|de|du|un|une|ton|ta|tes|vos|avec|sur)\b', re.I)
def fix(s):
    s = s.replace('\u2581', ' ')
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r"\s+([,.;:!?])", r"\1", s)
    s = s.replace("d' ", "d'").replace("l' ", "l'").replace("qu' ", "qu'")
    return s[:1].upper() + s[1:] if s else s
idx = [i for i, r in enumerate(j['rows']) if r[4] and len(FR.findall(r[4])) < 2]
for k in range(0, len(idx), 64):
    b = idx[k:k + 64]
    toks = [sp.encode(j['rows'][i][4], out_type=str) for i in b]
    res = tr.translate_batch(toks, beam_size=2, max_decoding_length=120)
    for i, x in zip(b, res):
        out = fix(sp.decode(x.hypotheses[0]))
        if out: j['rows'][i][4] = out
json.dump(j, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(idx), 'traduites')
