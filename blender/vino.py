import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
# uso: blender -b --factory-startup -P vino.py -- cartella larghezza altezza campioni f0,f1,…,r0,…  (f = riempimento 0-39, r = inclinazione 0-16, 8 = dritto)
a=sys.argv[sys.argv.index('--')+1:];cart,W,H,S=a[0],int(a[1]),int(a[2]),int(a[3])
def scena(LIV,getto,incl,seme):
    s=pulisci();mondo(.16);random.seed(seme)
    # --- calice in cristallo: coppa ampia, stelo sottile, piede quasi piatto
    piede=[(0,.05),(2.5,.05),(3.75,0),(3.86,.06),(3.8,.16),(2.6,.34),(1.1,.62),(.55,1.15),(.40,2.2),(.36,4.5),(.37,7.4),(.52,8.5),(1.15,9.35)]
    def coppa(sp):
        # raggio della coppa in funzione dell'altezza, dal fondo al bordo
        p=[(0,9.32+sp*3.2),(1.0,9.36+sp*2.6),(2.3,10.0+sp*1.6),(3.5,11.2+sp),(4.28,12.9),(4.52,14.6),(4.40,16.6),(4.0,18.8),(3.5,20.8),(3.28,21.9)]
        q=[(max(r-(sp if r else 0),0),z) for r,z in curva(p,4)];n=max(i for i,x in enumerate(q) if x[0]<1e-6);return q[n:]
    fuori=[q for q in coppa(0) if q[1]>9.6];dentro=coppa(.11)
    est=curva(piede,4)+fuori
    orlo=[(3.265,21.96),(3.225,21.985),(3.185,21.96)]
    m=.13;CON=(LIV or 9.7)+m
    def ri(z):
        for (r0,z0),(r1,z1) in zip(dentro,dentro[1:]):
            if z0<=z<=z1:return r0+(r1-r0)*(z-z0)/max(z1-z0,1e-6)
    basso=[q for q in dentro if q[1]<CON-.02]+[(ri(CON),CON)];sopra=[q for q in dentro if q[1]>CON+.02]
    CR=vetro('cristallo',1.5,col=(.995,.998,.995,1));SIG=(.26,2.1,1.5);TIPI=[(1.34/1.5,0),(1.34,.03 if getto else .004)]
    A,B=bpy.data.materials.new('a'),bpy.data.materials.new('b')
    def taglia(o,su,tappo):
        # il piano del vino resta orizzontale: si taglia nel sistema del calice inclinato
        n=Vector((-math.sin(incl),0,math.cos(incl)));bm=bmesh.new();bm.from_mesh(o.data)
        r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,livv),plane_no=n,clear_inner=su,clear_outer=not su)
        if tappo:
            f=bmesh.ops.contextual_create(bm,geom=[x for x in r['geom_cut'] if isinstance(x,bmesh.types.BMEdge)])['faces']
            for q in f:q.material_index=1;q.smooth=False
            bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        bm.to_mesh(o.data);bm.free()
    if not LIV:tornio('calice',est+orlo+dentro[::-1],320,[CR])
    elif not incl:
        prof=est+orlo+sopra[::-1]+basso[::-1];nb=len(prof)-len(basso);tornio('calice',prof,320,[CR],via=lambda i:i>=nb)
        R=ri(CON);men=[(R-.5*t,LIV+m*(1-t)**3) for t in (.05,.12,.22,.34,.5,.7,1)]
        liq=tornio('vino',basso+men+[(R*.5,LIV),(0,LIV)],320,[A,B],idx=lambda i:0 if i<len(basso)-1 else 1);unifica(liq,liquido('syrah',SIG,TIPI),TIPI)
    else:
        livv=LIV+.10*(1-math.cos(incl))
        prof=est+orlo+dentro[::-1];nb=len(est)+len(orlo)
        tornio('calice',prof,320,[CR],via=lambda i:i>=nb);p=tornio('parete',prof,320,[CR],via=lambda i:i<nb);taglia(p,True,False)
        liq=tornio('vino',dentro+[(dentro[-1][0]*.5,dentro[-1][1]),(0,dentro[-1][1])],320,[A,B],idx=lambda i:0);taglia(liq,False,True);unifica(liq,liquido('syrah',SIG,TIPI),TIPI)
    if getto:
        gx,gy=-.9,.4;arrivo=LIV or 9.75;ga=random.uniform(0,6.28);mg,t,o=mat('getto');g=nodo(t,'ShaderNodeBsdfGlass',IOR=1.34,Color=(.75,.08,.09,1));df=nodo(t,'ShaderNodeBsdfPrincipled',Roughness=.12);df.inputs['Base Color'].default_value=(.36,.008,.016,1);mx=nodo(t,'ShaderNodeMixShader');mx.inputs[0].default_value=.72
        t.links.new(g.outputs[0],mx.inputs[1]);t.links.new(df.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],o.inputs[0])
        bm=bmesh.new();an=[];nz=190;cima=52.
        for i in range(nz+1):
            z=arrivo-.03+(cima-arrivo)*(i/nz)**1.25;h=z-arrivo;r0=.17+.0042*h+.45*math.exp(-h*6)+.010*math.sin(z*1.9+ga)+.012*noise.noise(Vector((ga,z*1.1,0)));cx,cy=gx+.06*noise.noise(Vector((z*.2,ga,1))),gy+.06*noise.noise(Vector((z*.2,ga,7)))
            an.append([bm.verts.new((cx+r0*(1.12*math.cos(6.2832*k/40)),cy+r0*(.92*math.sin(6.2832*k/40)),z+.03*math.exp(-h*6)*math.sin(k*.8+ga))) for k in range(40)])
        for p,q in zip(an,an[1:]):
            for k in range(40):f=bm.faces.new((p[k],p[(k+1)%40],q[(k+1)%40],q[k]));f.smooth=True
        bm.faces.new(an[0][::-1]);bm.faces.new(an[-1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('getto');bm.to_mesh(me);bm.free();ogg('getto',me,[mg])
        if LIV:
            ba=vetro('aria',1/1.34);sa=bpy.data.meshes.new('aria');bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
            for f in bm.faces:f.smooth=True
            bm.to_mesh(sa);bm.free();sa.materials.append(ba)
            for k in range(170):
                q=random.expovariate(1.0);z=LIV-.08-q*.8 if k<90 else LIV-.045;d=abs(random.gauss(0,.35+.25*q)) if k<90 else random.uniform(.25,1.6);a2=random.uniform(0,6.28);x,y=gx+d*math.cos(a2),gy+d*math.sin(a2)
                if z<9.6 or math.hypot(x,y)>(ri(z) or 0)-.15:continue
                r=random.uniform(.02,.065);o=bpy.data.objects.new('a',sa);C.scene.collection.objects.link(o);o.location=(x,y,z);o.scale=(r,r,r)
    # il calice si inclina attorno al piede
    if incl:
        perno=bpy.data.objects.new('perno',None);C.scene.collection.objects.link(perno);seg=1 if incl>0 else -1
        for o in C.scene.objects:
            if o.type=='MESH':o.parent=perno
        x0=3.8*seg;co,si=math.cos(incl),math.sin(incl);perno.rotation_euler[1]=incl;perno.location=(x0-x0*co,0,x0*si)
    # --- set
    fondale((.80,.50,.13))
    cm=camera((0,-96,20),(0,0,10.9),88,10,(0,-3.5,13));cm.data.shift_y=-.10
    luce('softbox sx',(-38,0,20),(0,0,13),13,52,10500,(1,.98,.95))
    luce('softbox dx',(40,-8,20),(0,0,13),5,46,4200,(1,.99,.97))
    luce('alto dietro',(10,32,46),(0,0,6),12,9,17000,(1,.95,.88))
    luce('alto davanti',(-12,-38,54),(0,0,10),44,26,9000)
    luce('terra',(0,-70,70),(0,-34,0),70,40,16000,(1,.97,.9))
    luce('sul fondale',(0,20,70),(0,70,28),60,20,52000,(1,.96,.88))
    if LIV:cartoncino(5.6 if incl else 5.2,9.2 if not incl else 8.6,max(LIV*.97,LIV-.12),10.5,(1,.80,.60),2.2,.45)

for f in a[4].split(','):
    n=int(f[1:]);q=n/39 if f[0]=='f' else 1;fine=f'{cart}/vino-{f}.png'
    if os.path.exists(fine):continue
    v=min(1,max(0,(q-.05)/.75))
    # la coppa è stretta in fondo: all'inizio il livello sale più in fretta
    LIV=None if v<=0 else 10.+(14.6-10.)*v**.72
    scena(LIV,0<q-.02 and q<.81,math.radians((n-8)*1.9) if f[0]=='r' else 0,n)
    rendi(fine,W,H,S);print('FATTO',f,flush=True)
