import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
# uso: blender -b --factory-startup -P negroni.py -- cartella larghezza altezza campioni f0,f1,…,r0,…  (f = riempimento 0-39, r = giro 0-35)
a=sys.argv[sys.argv.index('--')+1:];cart,W,H,S=a[0],int(a[1]),int(a[2]),int(a[3])
def scena(LIV,getto,scorza,gira,seme):
    s=pulisci();mondo(.16);random.seed(4)
    # --- bicchiere: base spessa, parete sottile, bordo tondo
    FONDO=1.55
    def ri(z):return 3.62+.05*(z-FONDO)
    est=curva([(0,.12),(2.9,.12),(3.3,0),(3.72,0),(3.92,.25),(3.95,.9)],3)+[(3.95+.047*(z-.9),z) for z in (2,4,6,8,9.0)]
    orlo=[(4.335,9.18),(4.32,9.27),(4.26,9.32),(4.19,9.32),(4.13,9.27),(4.11,9.18)]
    m=.16;CON=(LIV or FONDO)+m
    into=curva([(0,FONDO),(2.6,FONDO),(3.35,FONDO+.05),(3.62,FONDO+.45),(ri(FONDO+1.1),FONDO+1.1)],4)
    into[-1]=(ri(into[-1][1]),into[-1][1]);dentro=into+[(ri(z),z) for z in (3.5,4.5,5.5,6.5,7.5,8.5)]
    def rin(z):
        for (r0,z0),(r1,z1) in zip(dentro,dentro[1:]):
            if z0<=z<=z1 and z1>z0:return r0+(r1-r0)*(z-z0)/(z1-z0)
    basso=[q for q in dentro if q[1]<CON-.01]+[(rin(CON),CON)];sopra=[q for q in dentro if q[1]>CON+.01]
    prof=est+orlo+sopra[::-1]+basso[::-1];nb=len(prof)-len(basso) if LIV else 999
    V=vetro('vetro',1.5,col=(.985,.995,.99,1))
    tornio('bicchiere',prof,256,[V],via=lambda i:i>=nb)
    # --- liquido
    SIG=(.09,.95,1.7)
    LV,LA,LG=[bpy.data.materials.new(x) for x in ('lv','la','lg')]
    if LIV:
        R=rin(CON);men=[(R-.55*t,LIV+m*(1-t)**3) for t in (0.06,.14,.24,.36,.5,.68,.85,1)]
        liq=tornio('liquido',basso+men+[(R*.5,LIV),(0,LIV)],256,[LV,LA,LG],idx=lambda i:0 if i<len(basso)-1 else 1)
    # --- ghiaccio: un blocco tagliato a mano, angoli sciolti
    GA=vetro('ghiaccio-aria',1.31,ruv=.10,bump=.03,scala=1.2)
    def blocco(nome,l,pos,rot,seme,smusso):
        bm=bmesh.new();bmesh.ops.create_cube(bm,size=2);bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=46,use_grid_fill=True)
        for v in bm.verts:
            c=v.co.copy();h=Vector(l)*.5;q=Vector([c[i]*h[i] for i in range(3)]);k=Vector([max(-h[i]+smusso,min(h[i]-smusso,q[i])) for i in range(3)]);d=q-k
            if d.length>1e-6:q=k+d.normalized()*min(smusso,d.length if d.length<smusso else smusso)
            n=q.normalized();q+=n*(.10*noise.noise(q*.55+Vector((seme,0,0)))+.045*noise.noise(q*1.5+Vector((0,seme,0)))+.012*noise.noise(q*4+Vector((0,0,seme))));v.co=q
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        for f in bm.faces:f.smooth=True
        me=bpy.data.meshes.new(nome);bm.to_mesh(me);bm.free();o=ogg(nome,me);o.location=pos;o.rotation_euler=Euler([math.radians(x) for x in rot]);C.view_layer.update();me.transform(o.matrix_world);o.matrix_world=Matrix();return o
    cubi=[((2.95,2.8,2.85),(-1.62,-.25,3.12),(3,-4,14),2.),((2.8,2.9,2.9),(1.58,.3,3.2),(-4,5,-9),7.),((3.0,2.85,2.9),(-.35,-1.35,6.15),(9,-7,38),11.),((2.7,2.8,2.75),(1.0,1.75,6.25),(-10,8,62),17.)]
    bol=vetro('bolla',1/1.31);sf=bpy.data.meshes.new('bolla');bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1);[setattr(f,'smooth',True) for f in bm.faces];bm.to_mesh(sf);bm.free();sf.materials.append(bol)
    for i,(l,pos,rot,se) in enumerate(cubi):
        g=blocco(f'g{i}',l,pos,rot,se,.42);g.data.materials.append(LG)
        if LIV:booleana(liq,g,'DIFFERENCE',None)
        # parte emersa: taglio al livello, senza tappo (sotto è lo stesso ghiaccio)
        g.data.materials.clear();g.data.materials.append(GA)
        if LIV:bm=bmesh.new();bm.from_mesh(g.data);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,LIV),plane_no=(0,0,1),clear_inner=True);bm.to_mesh(g.data);bm.free()
        for f in g.data.polygons:f.material_index=0
        M=Matrix.Translation(pos)@Euler([math.radians(x) for x in rot]).to_matrix().to_4x4()
        # bollicine raccolte nel cuore, come nel ghiaccio vero
        for k in range(1500):
            p=Vector((random.gauss(0,.26),random.gauss(0,.26),random.gauss(-.1,.5)))
            if max(abs(p[j])/(l[j]*.5-.45) for j in range(3))>1:continue
            o=bpy.data.objects.new('b',sf);C.scene.collection.objects.link(o);r=random.lognormvariate(-4.5,.6) if k<110 else random.uniform(.004,.013);o.location=M@p;o.scale=(r,r,r*random.uniform(1,3.2))
    TIPI=[(1.34/1.5,0),(1.34,.05 if getto else .012),(1.34/1.31,.09)]
    if LIV:unifica(liq,liquido('negroni',SIG,TIPI),TIPI)
    if getto:
        gx,gy=-2.35,1.25;arrivo=max(LIV or 0,4.42);ga=random.uniform(0,6.28)
        mg,t,o=mat('getto');g=nodo(t,'ShaderNodeBsdfGlass',IOR=1.34,Color=(1,.42,.16,1));df=nodo(t,'ShaderNodeBsdfPrincipled',Roughness=.15);df.inputs['Base Color'].default_value=(1,.13,.012,1);mx=nodo(t,'ShaderNodeMixShader');mx.inputs[0].default_value=.72
        t.links.new(g.outputs[0],mx.inputs[1]);t.links.new(df.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],o.inputs[0])
        bm=bmesh.new();an=[];nz=170;cima=34.
        for i in range(nz+1):
            z=arrivo-.03+(cima-arrivo)*(i/nz)**1.25;h=z-arrivo;r0=.155+.0042*h+.42*math.exp(-h*7)+.010*math.sin(z*2.3+ga)+.012*noise.noise(Vector((ga,z*1.3,0)));cx,cy=gx+.05*noise.noise(Vector((z*.25,ga,1))),gy+.05*noise.noise(Vector((z*.25,ga,7)))
            an.append([bm.verts.new((cx+r0*(1.12*math.cos(6.2832*k/40)),cy+r0*(.92*math.sin(6.2832*k/40)),z+.03*math.exp(-h*7)*math.sin(k*.8+ga))) for k in range(40)])
        for p,q in zip(an,an[1:]):
            for k in range(40):f=bm.faces.new((p[k],p[(k+1)%40],q[(k+1)%40],q[k]));f.smooth=True
        bm.faces.new(an[0][::-1]);bm.faces.new(an[-1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('getto');bm.to_mesh(me);bm.free();ogg('getto',me,[mg])
        # aria trascinata sotto il getto e schiumetta attorno
        if LIV:
            ba=vetro('aria',1/1.34)
            sa=sf.copy();sa.materials.clear();sa.materials.append(ba)
            for k in range(150):
                q=random.expovariate(1.1);z=LIV-.08-q*.8 if k<70 else LIV-.045;d=abs(random.gauss(0,.35+.25*q)) if k<70 else random.uniform(.25,1.5);an2=random.uniform(0,6.28);x,y=gx+d*math.cos(an2),gy+d*math.sin(an2)
                if z<FONDO+.2 or math.hypot(x,y)>3.4:continue
                r=random.uniform(.018,.06);o=bpy.data.objects.new('a',sa);C.scene.collection.objects.link(o);o.location=(x,y,z);o.scale=(r,r,r)
    if scorza is not None:
        # --- scorza d'arancia: striscia con pori fuori e albedo dentro
        m1,t,o=mat('buccia');b=nodo(t,'ShaderNodeBsdfPrincipled',Roughness=.33);b.inputs['Base Color'].default_value=(.86,.21,.008,1);b.inputs['Subsurface Weight'].default_value=.05;b.inputs['Subsurface Radius'].default_value=(.25,.08,.02);b.inputs['Coat Weight'].default_value=.25;b.inputs['Coat Roughness'].default_value=.2
        c=nodo(t,'ShaderNodeTexCoord');w=nodo(t,'ShaderNodeTexVoronoi',Scale=9.5);r=nodo(t,'ShaderNodeMapRange');r.inputs['From Max'].default_value=.42;r.interpolation_type='SMOOTHSTEP';u=nodo(t,'ShaderNodeBump',Strength=.8,Distance=.035);n=nodo(t,'ShaderNodeTexNoise',Scale=2.2,Detail=4.);x=nodo(t,'ShaderNodeMix',data_type='RGBA');x.inputs[6].default_value=(.88,.13,.0,1);x.inputs[7].default_value=(1.,.26,.002,1)
        L=t.links.new;L(c.outputs['UV'],w.inputs['Vector']);L(w.outputs['Distance'],r.inputs[0]);L(r.outputs[0],u.inputs['Height']);L(u.outputs[0],b.inputs['Normal']);L(c.outputs['UV'],n.inputs[0]);L(n.outputs[0],x.inputs[0]);L(x.outputs[2],b.inputs['Base Color']);L(b.outputs[0],o.inputs[0])
        m2,t,o=mat('albedo');b=nodo(t,'ShaderNodeBsdfPrincipled',Roughness=.7);b.inputs['Base Color'].default_value=(.90,.74,.46,1);b.inputs['Subsurface Weight'].default_value=.6;b.inputs['Subsurface Radius'].default_value=(.4,.25,.1);c=nodo(t,'ShaderNodeTexCoord');n=nodo(t,'ShaderNodeTexNoise',Scale=7.,Detail=6.);u=nodo(t,'ShaderNodeBump',Strength=.7,Distance=.05);L=t.links.new;L(c.outputs['UV'],n.inputs[0]);L(n.outputs[0],u.inputs['Height']);L(u.outputs[0],b.inputs['Normal']);L(b.outputs[0],o.inputs[0])
        NU,NV,LU,LA2,SP=150,40,7.2,1.75,.26
        bm=bmesh.new();uvl=bm.loops.layers.uv.new('UVMap')
        def pt(u,v,sp):
            a=(u-.5)*2.5;larg=LA2*(1-.9*abs(2*u-1)**6)**.5*(1+.08*noise.noise(Vector((u*5,2,0))));y=(v-.5)*larg;R=LU/2.5+sp
            p=Vector((R*math.sin(a),y,R*math.cos(a)-LU/2.5));sm=.10*SP*0;return Matrix.Rotation((u-.5)*1.15,3,'X')@p
        def foglio(sp,mi):
            g=[[bm.verts.new(pt(i/NU,j/NV,sp*(1-abs(2*j/NV-1)**8*.5))) for j in range(NV+1)] for i in range(NU+1)]
            for i in range(NU):
                for j in range(NV):
                    f=bm.faces.new([g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]]);f.smooth=True;f.material_index=mi
                    for l,(a1,b1) in zip(f.loops,((i,j),(i+1,j),(i+1,j+1),(i,j+1))):l[uvl].uv=(a1/NU*LU,b1/NV*LA2)
            return g
        A=foglio(SP,0);B=foglio(0,1);bordo=lambda g:[g[i][0] for i in range(NU+1)]+[g[NU][j] for j in range(1,NV+1)]+[g[i][NV] for i in range(NU-1,-1,-1)]+[g[0][j] for j in range(NV-1,0,-1)]
        p,q=bordo(A),bordo(B)
        for i in range(len(p)):
            f=bm.faces.new([p[i],p[(i+1)%len(p)],q[(i+1)%len(p)],q[i]]);f.material_index=1;f.smooth=True
            for l in f.loops:l[uvl].uv=(i*.05,0)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('scorza');bm.to_mesh(me);bm.free();z=ogg('scorza',me,[m1,m2]);k=(1-scorza)**1.6;z.location=(2.35+k*1.2,-.55,8.6+k*17);z.rotation_euler=[math.radians(x) for x in (18+k*150,62-k*70,-38+k*200)]
    # --- rotazione col dito: gira tutto tranne luci e fondale
    perno=bpy.data.objects.new('perno',None);C.scene.collection.objects.link(perno)
    for o in C.scene.objects:
        if o.type=='MESH':o.parent=perno
    perno.rotation_euler[2]=math.radians(gira)
    # --- set
    fondale((.002,.30,.27))
    cm=camera((0,-62,16.5),(0,0,4.65),103,10,(0,-3.4,5.5));cm.data.shift_y=-.085
    luce('softbox sx',(-34,2,17),(0,0,5),14,44,9000,(1,.98,.95))
    luce('softbox dx',(36,-6,16),(0,0,5),6,40,3600,(1,.99,.97))
    luce('alto dietro',(10,30,42),(0,0,3),12,9,17000,(1,.95,.88))
    luce('alto davanti',(-10,-34,46),(0,0,6),44,26,9000)
    luce('sul fondale',(0,20,70),(0,70,28),60,20,60000,(.92,1,.98))
    if LIV:cartoncino(4.7,0,max(LIV*.88,LIV-.8),10,(1,.50,.17),1.35,.8)

liscia=lambda x:x*x*(3-2*x)
for f in a[4].split(','):
    n=int(f[1:]);q=n/39 if f[0]=='f' else 1;fine=f'{cart}/negroni-{f}.png'
    if os.path.exists(fine):continue
    v=min(1,max(0,(q-.05)/.73));LIV=None if v<=0 else 1.85+(6.9-1.85)*v
    scena(LIV,0<q-.02 and q<.79,None if q<.80 else min(1,(q-.80)/.18),n*10 if f[0]=='r' else 0,n)
    rendi(fine,W,H,S);print('FATTO',f,flush=True)
