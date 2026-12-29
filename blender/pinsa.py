import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
from mathutils.bvhtree import BVHTree
import numpy as np
# uso: blender -b --factory-startup -P pinsa.py -- cartella larghezza altezza campioni f0,…,r1,…  (f = si compone 0-39, r = giro 0-35). La simulazione si calcola una volta e resta in cartella/pinsa-simulata.blend
a=sys.argv[sys.argv.index('--')+1:];cart,W,H,S=a[0],int(a[1]),int(a[2]),int(a[3]);BASE=os.path.join(cart,'pinsa-simulata');os.makedirs(cart,exist_ok=True)
import time;T0=time.time();dico=lambda *x:open(BASE+'.log','a').write('%.1f %s\n'%(time.time()-T0,x))
s=pulisci();mondo(.20);random.seed(8);N=noise.noise;V3=Vector
def albero(oo):
    vv,ff=[],[]
    for o in oo:
        k=len(vv);vv+=[o.matrix_world@v.co for v in o.data.vertices];ff+=[[i+k for i in p.vertices] for p in o.data.polygons]
    return BVHTree.FromPolygons(vv,ff)
# --- impasto: bordo gonfio, bolle, zone bruciate
A0,B0,LB,ALT=14.6,8.7,2.7,2.25
def raggio(t):
    c,q=abs(math.cos(t)),abs(math.sin(t));e=2.35;return (1/((c/A0)**e+(q/B0)**e))**(1/e)*(1+.045*N(V3((math.cos(t)*1.3,math.sin(t)*1.3,3)))+.02*N(V3((math.cos(t)*4,math.sin(t)*4,9))))
bolle=[]
for k in range(70):
    t=random.uniform(0,6.283);d=random.uniform(.5,2.2) if k<48 else random.uniform(3,7);r=max(raggio(t)-d,0);bolle.append((V3((r*math.cos(t),r*math.sin(t),0)),random.uniform(.28,.8),random.uniform(.10,.34) if k<48 else random.uniform(.05,.14),random.random()))
NS,NI,NE=1000,170,70
FATTA=os.path.exists(BASE+'.blend')
if FATTA:
    bpy.ops.wm.open_mainfile(filepath=BASE+'.blend');s=C.scene;base=bpy.data.objects['impasto'];fette=sorted((o for o in bpy.data.objects if o.name.startswith('fetta')),key=lambda o:o['n']);posti=eval(s['posti']);random.seed(3)
else:
    bm=bmesh.new();cot=bm.verts.layers.float.new('cotto');bor=bm.verts.layers.float.new('bordo');righe=[]
    for i in range(NI+NE):
        rg=[]
        for k in range(NS):
            t=2*math.pi*k/NS;R=raggio(t);cu=ALT*(1+.20*N(V3((math.cos(t)*2.2,math.sin(t)*2.2,1)))+.08*N(V3((math.cos(t)*7,math.sin(t)*7,5))));w=LB*(1+.18*N(V3((math.cos(t)*2.6,math.sin(t)*2.6,7))))
            if i<NI:
                u=i/(NI-1);r=(R-w*.5)*(1-(1-u)**1.25);d=R-r;x=min(1,max(0,1-(d-w*.5)/(w*.62)));z=.85+(cu-.85)*(x*x*(3-2*x))
            else:
                f=math.pi/2-(i-NI+1)/NE*math.radians(158);r=R-w*.5+w*.5*math.cos(f);z=cu*.5+cu*.5*math.sin(f);x=1
            p=V3((r*math.cos(t),r*math.sin(t),z));n=V3((math.cos(t)*(0 if i<NI else math.cos(f)),math.sin(t)*(0 if i<NI else math.cos(f)),1 if i<NI else math.sin(f)))
            g=.30*x*N(p*.42)+(.06+.10*x)*N(p*1.25+V3((4,0,0)))+.05*N(p*3.6)+.03*x*N(p*6)+.02*N(p*11)
            br=0.;sx,sy=.42*N(p*1.5+V3((0,0,20)))+.16*N(p*4+V3((0,0,30))),.42*N(p*1.5+V3((30,0,0)))+.16*N(p*4+V3((40,0,0)))
            for c,rb,h,se in bolle:
                dx,dy=p.x-c.x+sx,p.y-c.y+sy;q=(dx*dx+dy*dy)/(rb*rb)
                if q<4 and (i<NI or f>-.2):e=math.exp(-q*1.5);g+=h*e;br=max(br,e*(.35+.85*se)*(.8+.7*N(p*2.6)))
            v=bm.verts.new(p+n*g);v.co.z=max(v.co.z,.02);v[bor]=x
            v[cot]=.16+x*(.30+.30*N(p*.5+V3((0,7,0)))+.16*N(p*1.7))+(.13*N(p*.8+V3((9,0,0)))+.05 if x<1 else 0)+br*(.62 if x>.4 else .30)+(.25*max(0,-math.sin(f)) if i>=NI else 0);rg.append(v)
        righe.append(rg)
    for a1,b1 in zip(righe,righe[1:]):
        for k in range(NS):j=(k+1)%NS;fa=bm.faces.new((a1[k],a1[j],b1[j],b1[k]));fa.smooth=True
    bmesh.ops.remove_doubles(bm,verts=righe[0],dist=.0001);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    dico('impasto fatto');me=bpy.data.meshes.new('impasto');bm.to_mesh(me);bm.free()
    if sum(p.normal.z for p in me.polygons)<0:me.flip_normals()
    m,t,o=mat('impasto');L=t.links.new;b=nodo(t,'ShaderNodeBsdfPrincipled');c=nodo(t,'ShaderNodeTexCoord');at=nodo(t,'ShaderNodeAttribute',attribute_name='cotto');bo=nodo(t,'ShaderNodeAttribute',attribute_name='bordo')
    n1=nodo(t,'ShaderNodeTexNoise',Scale=2.2,Detail=12.,Roughness=.66);ad=nodo(t,'ShaderNodeMath',operation='MULTIPLY_ADD');ad.inputs[1].default_value=.42;ad2=nodo(t,'ShaderNodeMath',operation='SUBTRACT');ad2.inputs[1].default_value=.21
    r=nodo(t,'ShaderNodeValToRGB');cr=r.color_ramp;cr.elements[0].position=.0;cr.elements[0].color=(.86,.70,.43,1);cr.elements[1].position=1.;cr.elements[1].color=(.018,.011,.008,1)
    for p,co in ((.22,(.80,.55,.25)),(.42,(.66,.34,.095)),(.60,(.40,.155,.035)),(.78,(.13,.045,.014))):e=cr.elements.new(p);e.color=(*co,1)
    L(c.outputs['Object'],n1.inputs[0]);L(n1.outputs[0],ad.inputs[0]);L(at.outputs['Fac'],ad.inputs[2]);L(ad.outputs[0],ad2.inputs[0]);L(ad2.outputs[0],r.inputs[0])
    # farina sul bordo
    n2=nodo(t,'ShaderNodeTexNoise',Scale=1.7,Detail=12.,Roughness=.82);k=nodo(t,'ShaderNodeMapRange');k.inputs['From Min'].default_value=.50;k.inputs['From Max'].default_value=.70;k.inputs['To Max'].default_value=.62;fx=nodo(t,'ShaderNodeMath',operation='MULTIPLY');mx=nodo(t,'ShaderNodeMix',data_type='RGBA');mx.inputs[7].default_value=(.88,.82,.70,1)
    L(c.outputs['Object'],n2.inputs[0]);L(n2.outputs[0],k.inputs[0]);L(k.outputs[0],fx.inputs[0]);L(bo.outputs['Fac'],fx.inputs[1]);L(fx.outputs[0],mx.inputs[0]);L(r.outputs[0],mx.inputs[6]);L(mx.outputs[2],b.inputs['Base Color'])
    ru=nodo(t,'ShaderNodeMapRange');ru.inputs['To Min'].default_value=.34;ru.inputs['To Max'].default_value=.72;L(bo.outputs['Fac'],ru.inputs[0]);L(ru.outputs[0],b.inputs['Roughness'])
    n3=nodo(t,'ShaderNodeTexNoise',Scale=6.,Detail=12.,Roughness=.78);u=nodo(t,'ShaderNodeBump',Strength=.9,Distance=.13);L(c.outputs['Object'],n3.inputs[0]);L(n3.outputs[0],u.inputs['Height']);L(u.outputs[0],b.inputs['Normal'])
    b.inputs['Subsurface Weight'].default_value=.12;b.inputs['Subsurface Radius'].default_value=(.35,.18,.07);L(b.outputs[0],o.inputs[0]);base=ogg('impasto',me,[m])
    # --- mortadella: dischi increspati lasciati cadere (simulazione di tessuto)
    mm,t,o=mat('mortadella');L=t.links.new;b=nodo(t,'ShaderNodeBsdfPrincipled',Roughness=.36);c=nodo(t,'ShaderNodeTexCoord');oi=nodo(t,'ShaderNodeObjectInfo')
    mp=nodo(t,'ShaderNodeVectorMath',operation='ADD');L(c.outputs['UV'],mp.inputs[0]);sc=nodo(t,'ShaderNodeMath',operation='MULTIPLY');sc.inputs[1].default_value=300.;L(oi.outputs['Random'],sc.inputs[0]);L(sc.outputs[0],mp.inputs[1])
    wn=nodo(t,'ShaderNodeTexNoise',Scale=1.6,Detail=2.);wa=nodo(t,'ShaderNodeVectorMath',operation='MULTIPLY_ADD');wa.inputs[1].default_value=(.55,.55,.55);L(mp.outputs[0],wn.inputs[0]);L(wn.outputs[1],wa.inputs[0]);L(mp.outputs[0],wa.inputs[2])
    vo=nodo(t,'ShaderNodeTexVoronoi',Scale=.62);L(wa.outputs[0],vo.inputs['Vector']);se=nodo(t,'ShaderNodeSeparateColor');L(vo.outputs['Color'],se.inputs[0]);rg=nodo(t,'ShaderNodeMath',operation='MULTIPLY_ADD');rg.inputs[1].default_value=.42;rg.inputs[2].default_value=-.02;L(se.outputs[0],rg.inputs[0]);df=nodo(t,'ShaderNodeMath',operation='SUBTRACT');L(rg.outputs[0],df.inputs[0]);L(vo.outputs['Distance'],df.inputs[1]);gm=nodo(t,'ShaderNodeMapRange');gm.inputs['From Max'].default_value=.035;L(df.outputs[0],gm.inputs[0])
    ng=nodo(t,'ShaderNodeTexNoise',Scale=5.,Detail=7.,Roughness=.7);L(mp.outputs[0],ng.inputs[0]);rc=nodo(t,'ShaderNodeValToRGB');rc.color_ramp.elements[0].position=.30;rc.color_ramp.elements[0].color=(.70,.25,.215,1);rc.color_ramp.elements[1].position=.72;rc.color_ramp.elements[1].color=(.86,.47,.40,1);L(ng.outputs[0],rc.inputs[0])
    mx=nodo(t,'ShaderNodeMix',data_type='RGBA');mx.inputs[7].default_value=(.93,.82,.74,1);L(gm.outputs[0],mx.inputs[0]);L(rc.outputs[0],mx.inputs[6]);L(mx.outputs[2],b.inputs['Base Color'])
    u=nodo(t,'ShaderNodeBump',Strength=.35,Distance=.03);L(ng.outputs[0],u.inputs['Height']);L(u.outputs[0],b.inputs['Normal']);b.inputs['Subsurface Weight'].default_value=.30;b.inputs['Subsurface Radius'].default_value=(.45,.16,.11);b.inputs['Coat Weight'].default_value=.25;b.inputs['Coat Roughness'].default_value=.22;L(b.outputs[0],o.inputs[0])
    dico('impasto mesh');base.modifiers.new('col','COLLISION');base.collision.thickness_outer=.06;base.collision.cloth_friction=40
    posti=[(-7.9,.9,.5),(-3.2,2.4,1.3),(2.3,2.2,2.5),(7.5,1.0,.2),(-4.3,-2.5,3.0),(1.1,-2.5,4.4),(5.7,-2.3,5.6)]
    fette=[]
    for i,(x,y,ro) in enumerate(posti):
        # disco da griglia regolare (niente grinze al centro), con pieghe morbide quasi parallele
        bm=bmesh.new();G=56;R=5.1*random.uniform(.94,1.06);uv={};gg=[];fa=random.uniform(0,6.28);nk=random.uniform(.95,1.25);sd=V3((i*7.1,3,0))
        for j in range(G+1):
            q=[]
            for k in range(G+1):
                a1,b1=2*k/G-1,2*j/G-1
                if abs(a1)<1e-9 and abs(b1)<1e-9:ux=uy=0
                elif abs(a1)>abs(b1):r=a1;t=math.pi/4*b1/a1;ux,uy=r*math.cos(t),r*math.sin(t)
                else:r=b1;t=math.pi/2-math.pi/4*a1/b1;ux,uy=r*math.cos(t),r*math.sin(t)
                rr=math.hypot(ux,uy);bordo2=1+.02*N(V3((ux*3,uy*3,i)))
                fas=nk*ux*R+fa+1.3*N(V3((ux*1.1,uy*1.1,0))+sd);am=.42+.55*(N(V3((ux*.8,uy*.8,5))+sd)*.8+.5)*(.45+.75*rr)
                v=bm.verts.new((ux*R*bordo2*.80+.22*math.sin(2*fas),uy*R*bordo2*.97,am*math.sin(fas)+.25*rr*N(V3((ux*2,uy*2,9))+sd)));uv[v]=(ux*R,uy*R);q.append(v)
            gg.append(q)
        for j in range(G):
            for k in range(G):bm.faces.new((gg[j][k],gg[j][k+1],gg[j+1][k+1],gg[j+1][k]))
        ul=bm.loops.layers.uv.new('UVMap')
        for f in bm.faces:
            f.smooth=True
            for l in f.loops:l[ul].uv=uv[l.vert]
        me=bpy.data.meshes.new('fetta');bm.to_mesh(me);bm.free();o=ogg('fetta',me,[mm]);o.location=(x,y,0);o.rotation_euler=(random.uniform(-.12,.12),random.uniform(-.12,.12),ro);fette.append(o)
        k=o.modifiers.new('c','CLOTH').settings;k.quality=5;k.mass=.35;k.tension_stiffness=k.compression_stiffness=k.shear_stiffness=12;k.bending_stiffness=3.5;k.air_damping=2.;kc=o.modifiers['c'].collision_settings;kc.distance_min=.07;kc.use_self_collision=True;kc.self_distance_min=.05;kc.collision_quality=2;kc.friction=30
        # una fetta alla volta: cade su impasto e fette già ferme
        C.view_layer.update();T=albero([base]+fette[:-1]);cima=max((T.ray_cast(V3((x+r1*math.cos(q),y+r1*math.sin(q),30)),V3((0,0,-1)))[0] or V3((0,0,0))).z for r1 in (0,1.5,3,4.3) for q in [k*.52 for k in range(12)])
        o.location.z=cima+.55;s.gravity=(0,0,-14);s.frame_end=36;o.modifiers['c'].point_cache.frame_end=36
        for f in range(1,37):s.frame_set(f)
        me=bpy.data.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get()));o.modifiers.clear();o.data=me;s.frame_set(1)
        o.modifiers.new('col','COLLISION');o.collision.thickness_outer=.07;o.collision.cloth_friction=30;dico(('fetta',i,round(cima,2)))
    for o in fette:
        o.modifiers.clear();k=o.modifiers.new('liscia','SMOOTH');k.factor=.5;k.iterations=6;k=o.modifiers.new('s','SOLIDIFY');k.thickness=.13;k.offset=0;k=o.modifiers.new('ss','SUBSURF');k.levels=k.render_levels=1
    dico([round(max((o.matrix_world@v.co).z for v in o.data.vertices),2) for o in fette])
    base.modifiers.clear()
    for i,o in enumerate(fette):o['n']=i
    s['posti']=repr(posti);bpy.ops.wm.save_as_mainfile(filepath=BASE+'.blend',compress=True);random.seed(3)
C.view_layer.update();T=albero([base]+fette)
def alt(x,y):
    p,n,_,_=T.ray_cast(V3((x,y,20)),V3((0,0,-1)));return (p.z if p else 0,n if p else V3((0,0,1)))
dico('stracciatella')
# --- stracciatella: panna e sfilacci fusi insieme
ms,t,o=mat('stracciatella');b=nodo(t,'ShaderNodeBsdfPrincipled',Roughness=.20);b.inputs['Base Color'].default_value=(.93,.90,.82,1);b.inputs['Subsurface Weight'].default_value=.55;b.inputs['Subsurface Radius'].default_value=(.5,.36,.24);b.inputs['Coat Weight'].default_value=.35;b.inputs['Coat Roughness'].default_value=.10
c=nodo(t,'ShaderNodeTexCoord');n=nodo(t,'ShaderNodeTexNoise',Scale=3.2,Detail=5.);u=nodo(t,'ShaderNodeBump',Strength=.35,Distance=.05);t.links.new(c.outputs['Object'],n.inputs[0]);t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal']);t.links.new(b.outputs[0],o.inputs[0])
bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1);ICO_V=np.array([v.co[:] for v in bm.verts]);ICO_F=np.array([[v.index for v in f.verts] for f in bm.faces]);bm.free()
mucchi=[(-8.6,-1.6,1.5),(-5.6,1.9,1.35),(-1.0,-.2,1.75),(3.7,.4,1.6),(8.6,-.9,1.4),(3.0,-4.3,1.15),(-2.4,-4.4,1.2),(-.3,4.4,1.1)];latte=[]
for i,(x,y,R) in enumerate(mucchi):
    sfere=[]
    def palla(p,r,sz=1.):sfere.append((p.x,p.y,p.z,r,r*sz))
    for k in range(int(44*R)):
        t=random.uniform(0,6.28);r=R*.85*random.random()**.6;px,py=x+r*math.cos(t),y+r*math.sin(t)*.85;palla(V3((px,py,alt(px,py)[0]+.02)),random.uniform(.36,.66)*(1.15-.55*r/R),.5)
    for k in range(int(13*R)):
        t=random.uniform(0,6.28);r=R*.7*random.random();px,py=x+r*math.cos(t),y+r*math.sin(t);d=random.uniform(0,6.28);sp=random.uniform(.15,.25);cu=random.uniform(-.7,.7);al=random.uniform(.06,.26)*(1.2-r/R);zz=alt(px,py)[0]+al
        for j in range(random.randint(4,8)):
            zz+=(alt(px,py)[0]+al*(1-j/26)-zz)*.35;palla(V3((px,py,zz)),sp*(1-.02*j));d+=cu*.5+random.uniform(-.12,.12);px+=math.cos(d)*sp*.75;py+=math.sin(d)*sp*.75
    q=np.array(sfere);nv=len(ICO_V);vv=(ICO_V[None]*q[:,None,[3,3,4]]+q[:,None,:3]).reshape(-1,3);ff=(ICO_F[None]+(np.arange(len(q))*nv)[:,None,None]).reshape(-1,3)
    me=bpy.data.meshes.new('latte');me.from_pydata(vv.tolist(),[],ff.tolist());o=ogg('latte',me,[ms]);k=o.modifiers.new('r','REMESH');k.mode='VOXEL';k.voxel_size=.055;k.use_smooth_shade=True;k=o.modifiers.new('l','SMOOTH');k.factor=.5;k.iterations=7
    me=bpy.data.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get()));o.modifiers.clear();o.data=me
    if not me.materials:me.materials.append(ms)
    latte.append(o)
T=albero([base]+fette+latte)
dico('granella')
# --- granella di pistacchio
mg,t,o=mat('pistacchio');b=nodo(t,'ShaderNodeBsdfPrincipled',Roughness=.6);oi=nodo(t,'ShaderNodeObjectInfo');r=nodo(t,'ShaderNodeValToRGB');cr=r.color_ramp;cr.elements[0].color=(.13,.23,.02,1);cr.elements[1].color=(.26,.10,.06,1);cr.elements[1].position=1
for p,co in ((.35,(.27,.38,.045)),(.7,(.46,.52,.13)),(.90,(.52,.50,.18)),(.93,(.24,.09,.07))):e=cr.elements.new(p);e.color=(*co,1)
c=nodo(t,'ShaderNodeTexCoord');n=nodo(t,'ShaderNodeTexNoise',Scale=3.,Detail=5.);u=nodo(t,'ShaderNodeBump',Strength=.6,Distance=.15);t.links.new(c.outputs['Object'],n.inputs[0]);t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal'])
t.links.new(oi.outputs['Random'],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Base Color']);b.inputs['Subsurface Weight'].default_value=.1;t.links.new(b.outputs[0],o.inputs[0])
gr=[];GR=[]
for k in range(14):
    bm=bmesh.new();q=[bm.verts.new(V3([random.gauss(0,1) for _ in range(3)]).normalized()*random.uniform(.7,1.1)) for _ in range(random.randint(8,14))];bmesh.ops.convex_hull(bm,input=q);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS');bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.09,segments=2,affect='EDGES')
    me=bpy.data.meshes.new('gr');bm.to_mesh(me);bm.free();me.materials.append(mg);gr.append(me)
for k in range(2100):
    if k<1300:x,y,R=random.choice(mucchi+[(q[0],q[1],2.4) for q in posti]);px,py=x+random.gauss(0,R*.62),y+random.gauss(0,R*.55)
    else:t=random.uniform(0,6.28);r=random.random()**.5*.86;px,py=r*raggio(t)*math.cos(t),r*raggio(t)*math.sin(t)
    if math.hypot(px,py)>raggio(math.atan2(py,px))*.93:continue
    z,n=alt(px,py)
    if z<.3:continue
    d=random.uniform(.12,.25) if k%4==0 else random.uniform(.03,.10);o=bpy.data.objects.new('g',random.choice(gr));C.scene.collection.objects.link(o);GR.append(o);o.scale=(d*random.uniform(.8,1.5),d,d*random.uniform(.5,.9));o.location=V3((px,py,z))+n*d*.35;o.rotation_euler=(n.to_track_quat('Z','Y')@Euler((random.uniform(-.5,.5),random.uniform(-.5,.5),random.uniform(0,6.28))).to_quaternion()).to_euler()
dico('set')
# --- set
fondale((.90,.80,.61))
perno=bpy.data.objects.new('perno',None);C.scene.collection.objects.link(perno)
for o in C.scene.objects:
    if o.type=='MESH' and o.name!='fondale':o.parent=perno
perno.rotation_euler=(0,0,math.radians(24))
el=math.radians(46);D=100;camera((0,-D*math.cos(el),D*math.sin(el)+1),(0,0,.6),56,11,(0,-3,2)).data.shift_y=-.075
luce('finestra',(-36,24,30),(0,0,0),24,24,30000,(1,.94,.85))
luce('terra',(0,-80,80),(0,-34,0),80,40,13000,(1,.98,.94))
luce('sul fondale',(0,20,90),(0,70,28),80,30,60000,(1,.97,.92))
luce('riempimento',(30,-26,36),(0,0,0),40,40,3500,(.95,.98,1))
luce('taglio',(30,30,16),(0,0,1),8,30,5000,(1,.9,.76))
# --- caduta degli ingredienti e giro
CADE=[(o,.02+i*.072,.17,1.) for i,o in enumerate(fette)]+[(o,.55+i*.028,.13,.6) for i,o in enumerate(latte)]+[(o,.76+random.random()*.13,.09,0) for o in GR]
FERMO=[(o.location.copy(),o.rotation_euler.copy()) for o,*_ in CADE];GIRI=[[random.uniform(-1,1) for _ in range(3)] for _ in CADE]
for f in a[4].split(','):
    n=int(f[1:]);q=n/39 if f[0]=='f' else 1;fine=f'{cart}/pinsa-{f}.png'
    if os.path.exists(fine):continue
    for (o,ini,dur,gi),(p,e),g in zip(CADE,FERMO,GIRI):
        k=1-min(1,max(0,(q-ini)/dur));o.hide_render=k>=1;o.location=p+V3((0,0,44*k**1.35))
        # le mesh di fette e panna hanno il perno lontano: si girano poco e solo in aria
        o.rotation_euler=(e.x+g[0]*k*.5*gi,e.y+g[1]*k*.5*gi,e.z) if o in fette else e
    perno.rotation_euler=(0,0,math.radians(24+(n*10 if f[0]=='r' else 0)))
    rendi(fine,W,H,S);print('FATTO',f,flush=True)
