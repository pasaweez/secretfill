# python3 build.py: src/page.html + src/core.js + src/fonts.css + the colours below = dist/index.html. Stops when a text colour is hard to read.
import json,pathlib
d=pathlib.Path(__file__).parent;R=lambda f:(d/"src"/f).read_text()
# City at night takes its colours from the portfolio city at github.com/pasaweez/portfolio. Morning is the light side of it.
# Some are a little lighter or darker here, so text is easy to read.
# ground: background, text, dim text, digits, symbols, active line
P={
"morning":("Morning","light","#ffffff","#0b57d0",{"p":"#ffffff #13204a #566287 #0b57d0 #c2185b #e8f1fc","f":"#eef5fd #13204a #4f5b80 #0b57d0 #c2185b","k":"#dbe9fa #13204a #46527a #0a4ebd #ad1250","a":"#e4effc #13204a #4a567c #0a52c6 #b5144f","m":"#f3f9f6 #0a6b4b"}),
"night":("City at night","dark","#1a2752","#ffd377",{"p":"#141d3d #f6f1e3 #b4bfdc #ffd377 #ff9db0 #22305f","f":"#1f2d5c #f6f1e3 #c3cce4 #ffd377 #ffa6b8","k":"#0c1329 #f6f1e3 #a9b4d2 #ffd377 #ff9db0","a":"#283970 #f6f1e3 #c8d1e8 #ffd377 #ffa6b8","m":"#19254c #a6e0c0"}),
}
# tiles of the board: on the page itself, on the blocks, seam
T={"morning":("#dce9fa","#ffffff","#13204a26"),"night":("#2a3a70","#2c3d78","#0a102499")}
lum=lambda h:sum(w*((c/12.92) if c<=.03928 else ((c+.055)/1.055)**2.4) for w,c in zip((.2126,.7152,.0722),[int(h[k:k+2],16)/255 for k in(1,3,5)]))
cr=lambda a,b:(max(lum(a),lum(b))+.05)/(min(lum(a),lum(b))+.05)
css=":root{--tile:var(--p-tile)}\n";bad=[];low={}
for k,(title,scheme,l,r,g) in P.items():
    v="";cs=[]
    for n,row in g.items():
        c=[x.split("/") for x in row.split()]
        if len(c)==2:c+=[c[1]]*3          # a ground for letters only or digits only
        for i in range(len(c[0])):
            for bg in [c[0]]+c[5:]:
                for name,t in zip(("ink","dim","num","sym"),c[1:5]):
                    x=cr(bg[i],t[i]);cs.append(x)
                    if x<4.5:bad.append((k,n,name,round(x,2)))
        for name,x in zip(("bg","ink","dim","num","sym","on"),c):v+=f"--{n}-{name}:{x[0] if len(x)==1 else 'light-dark(%s,%s)'%tuple(x)};"
    tp,tb,seam=T[k];v+=f"--p-tile:{tp};--b-tile:{tb};--seam:{seam};"
    for n,row in g.items():
        c=row.split()
        for i,t in enumerate(c[1:5]):
            if i==1:continue
            x=cr(tp if n=="p" else tb,t);cs.append(x)
            if x<4.5:bad.append((k,n,"tile",i,round(x,2)))
    low[k]=round(min(cs),2);css+=f'[data-c="{k}"]{{color-scheme:{scheme};--line:var(--{"p-ink" if k=="bw" else "k-bg"});{v}}}\n'
for n in "fkam":css+=f".g-{n}{{"+"".join(f"--{x}:var(--{n}-{x});" for x in("bg","ink","dim","num","sym"))+"--tile:var(--b-tile)}\n"
print("lowest contrast",low);assert not bad,bad
s=R("page.html")
for a,b in {"/*__COLOURS__*/":css,"/*__FONTS__*/":R("fonts.css"),"/*__CORE__*/":R("core.js"),"/*__LOOKS__*/":json.dumps([[k,t,l,r] for k,(t,_,l,r,_) in P.items()])}.items():
    assert s.count(a)==1,a;s=s.replace(a,b)
(d/"dist").mkdir(exist_ok=True);(d/"dist/index.html").write_text(s)
