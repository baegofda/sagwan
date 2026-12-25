import re,os,sys,json,glob
F=sys.argv[1]; S=F+'/src'
pkg=json.load(open(F+'/package.json')); scripts=set(pkg['scripts'])
def names(path):
    t=open(path).read(); s=set(re.findall(r'export (?:declare )?(?:const|function|type|interface|class) (\w+)',t))
    for m in re.findall(r'export (?:type )?\{([^}]*)\}',t):
        for n in m.split(','):
            n=n.strip().split(' as ')[-1].strip().replace('type ','')
            if n: s.add(n)
    for m in re.findall(r"export \* from '(\./[^']+)'",t):
        p=os.path.normpath(os.path.join(os.path.dirname(path),m))
        for c in (p,p+'.ts',p+'.tsx'):
            if os.path.isfile(c): s|=names(c)
    return s
def resolve(mod):
    sub=mod[len('zustand'):].lstrip('/') or 'index'
    for c in (f'{S}/{sub}.ts',f'{S}/{sub}.tsx'):
        if os.path.isfile(c): return names(c)
allsrc=''.join(open(os.path.join(dp,f)).read() for dp,_,fs in os.walk(F) for f in fs if f.endswith(('.ts','.tsx','.json','.mjs','.mts')))
for doc in sys.argv[2:]:
    if not os.path.exists(doc): print(doc,'문서 없음'); continue
    t=open(doc).read(); bad=[]; n=0
    for m in re.finditer(r"import\s+(type\s+)?([^;\n]*?)\s+from\s+['\"](zustand[^'\"]*)['\"]",t):
        n+=1; spec,mod=m.group(2),m.group(3); ex=resolve(mod)
        if ex is None: bad.append(f'모듈 없음 {mod}'); continue
        if re.match(r'^\w+\s*(,|$)',spec.strip()): bad.append(f'default import from {mod}')
        b=re.search(r'\{([^}]*)\}',spec)
        if b:
            for x in b.group(1).split(','):
                x=x.strip().replace('type ','').split(' as ')[0].strip()
                if x and x not in ex: bad.append(f'{x} 없음 in {mod}')
    ids=set(re.findall(r'`(\w+)\(',t)); missing=sorted(i for i in ids if i not in allsrc)
    cmds=[c for c in re.findall(r'(?:pnpm|npm run|yarn) (?:run )?([a-z][\w:.-]*)',t) if c not in scripts and c not in ('install','add','exec','dlx','prettier','vitest','eslint','tsc','i','dev','run','test','build')]
    paths=set(re.findall(r'`((?:src|tests|examples)/[\w./\-]+)`',t))|set(re.findall(r'(?:├──|└──)\s+([\w.\-]+\.\w+)',t))
    miss=sorted(p for p in paths if not os.path.exists(os.path.join(F,p)) and not glob.glob(F+'/**/'+os.path.basename(p),recursive=True))
    meta=[l[:90] for l in t.split('\n') if re.search(r'이 문서는|본 문서는|정리한 것입니다',l)]
    print(f'{doc.split("/")[-3]}: {len(t.splitlines())}줄 import {n} 틀림 {bad or 0} | 없는 함수 {missing or 0} | 없는 명령 {sorted(set(cmds)) or 0} | 없는 경로 {miss or 0} | 메타 {len(meta)}')
