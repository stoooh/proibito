# 1 unità = 1 cm. Superfici di contatto uniche (vetro-liquido, liquido-ghiaccio...) con indici relativi: è ciò che rende credibile la rifrazione.
import bpy,bmesh,math,random,sys
from mathutils import Vector,noise,Matrix,Euler
C=bpy.context
def pulisci():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    p=C.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
    for d in p.devices:d.use=d.type=='OPTIX'
    s=C.scene;s.render.engine='CYCLES';s.cycles.device='GPU';return s
def mat(nome):
    m=bpy.data.materials.new(nome);m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');return m,t,o
def nodo(t,tipo,**k):
    n=t.nodes.new(tipo)
    for a,v in k.items():
        if a in n.inputs:n.inputs[a].default_value=v
        else:setattr(n,a,v)
    return n
def vetro(nome,ior,ruv=0.,col=(1,1,1,1),bump=0,scala=1.,vol=None):
    m,t,o=mat(nome);g=nodo(t,'ShaderNodeBsdfGlass',IOR=ior,Roughness=ruv,Color=col);t.links.new(g.outputs[0],o.inputs[0])
    if bump:
        c=nodo(t,'ShaderNodeTexCoord');n=nodo(t,'ShaderNodeTexNoise',Scale=scala,Detail=3.);b=nodo(t,'ShaderNodeBump',Strength=1.,Distance=bump)
        t.links.new(c.outputs['Object'],n.inputs['Vector']);t.links.new(n.outputs[0],b.inputs['Height']);t.links.new(b.outputs[0],g.inputs['Normal'])
    if vol:
        d=max(vol);v=nodo(t,'ShaderNodeVolumeAbsorption',Density=d,Color=(*[1-x/d for x in vol],1));t.links.new(v.outputs[0],o.inputs[1])
    return m
def liquido(nome,sig,tipi):
    # un solo materiale: Cycles riconosce entrata e uscita dal volume per materiale; indice e onde cambiano per faccia
    m=vetro(nome,1.34,vol=sig);t=m.node_tree;L=t.links.new;g=next(n for n in t.nodes if n.type=='BSDF_GLASS')
    a=nodo(t,'ShaderNodeAttribute',attribute_name='ior');h=nodo(t,'ShaderNodeAttribute',attribute_name='onda');c=nodo(t,'ShaderNodeTexCoord');n=nodo(t,'ShaderNodeTexNoise',Scale=1.6,Detail=3.);q=nodo(t,'ShaderNodeMath',operation='MULTIPLY');b=nodo(t,'ShaderNodeBump',Strength=1.,Distance=1.)
    L(a.outputs['Fac'],g.inputs['IOR']);L(c.outputs['Object'],n.inputs[0]);L(n.outputs[0],q.inputs[0]);L(h.outputs['Fac'],q.inputs[1]);L(q.outputs[0],b.inputs['Height']);L(b.outputs[0],g.inputs['Normal']);m['tipi']=[x for k in tipi for x in k];return m
def unifica(o,m,tipi):
    me=o.data
    for k,nome in enumerate(('ior','onda')):
        at=me.attributes.new(nome,'FLOAT','FACE');at.data.foreach_set('value',[tipi[p.material_index][k] for p in me.polygons])
    me.materials.clear();me.materials.append(m)
    for p in me.polygons:p.material_index=0
def ogg(nome,me,mats=()):
    o=bpy.data.objects.new(nome,me);C.scene.collection.objects.link(o)
    for m in mats:me.materials.append(m)
    return o
def tornio(nome,prof,seg=256,mats=(),idx=None,via=None):
    """prof: (r,z) dal basso; idx(i)->materiale del tratto i; via(i)->tratto da togliere"""
    bm=bmesh.new();an=[]
    for r,z in prof:
        an.append([bm.verts.new((0,0,z))] if r<1e-6 else [bm.verts.new((r*math.cos(2*math.pi*k/seg),r*math.sin(2*math.pi*k/seg),z)) for k in range(seg)])
    lay=bm.faces.layers.int.new('t')
    for i in range(len(an)-1):
        a,b=an[i],an[i+1]
        for k in range(seg):
            j=(k+1)%seg
            v=[a[0],b[j],b[k]] if len(a)==1 else [a[k],a[j],b[0]] if len(b)==1 else [a[k],a[j],b[j],b[k]]
            f=bm.faces.new(v);f.smooth=True;f[lay]=i;f.material_index=idx(i) if idx else 0
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if via:bmesh.ops.delete(bm,geom=[f for f in bm.faces if via(f[lay])],context='FACES')
    me=bpy.data.meshes.new(nome);bm.to_mesh(me);bm.free();return ogg(nome,me,mats)
def curva(p,n=6):
    """addolcisce una spezzata (Chaikin), estremi fermi"""
    for _ in range(n):
        q=[p[0]]
        for a,b in zip(p,p[1:]):q+=[(a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75)]
        p=q+[p[-1]]
    return p
def booleana(a,b,op,mats):
    m=a.modifiers.new('b','BOOLEAN');m.object=b;m.operation=op;m.solver='EXACT';m.material_mode='TRANSFER'
    me=bpy.data.meshes.new_from_object(a.evaluated_get(C.evaluated_depsgraph_get()));a.modifiers.clear();a.data=me
    for p in me.polygons:p.use_smooth=True
    return a
def luce(nome,pos,verso,sx,sy,forza,col=(1,1,1),**vis):
    l=bpy.data.lights.new(nome,'AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=forza;l.color=col
    o=bpy.data.objects.new(nome,l);C.scene.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(verso)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    for k,v in vis.items():setattr(o,'visible_'+k,v)
    return o
def camera(pos,verso,mm,fst,fuoco):
    c=bpy.data.cameras.new('cam');o=bpy.data.objects.new('cam',c);C.scene.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(verso)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    c.lens=mm;c.clip_end=2000;c.dof.use_dof=True;c.dof.focus_distance=(Vector(fuoco)-Vector(pos)).length;c.dof.aperture_fstop=fst/100;C.scene.camera=o;return o
def rendi(out,w,h,spp,esp=0.):
    s=C.scene;r=s.render;r.resolution_x=w;r.resolution_y=h;r.resolution_percentage=100;y=s.cycles;y.samples=spp;y.use_adaptive_sampling=True;y.adaptive_threshold=.01;y.use_denoising=True;y.denoiser='OPENIMAGEDENOISE';y.denoising_input_passes='RGB_ALBEDO_NORMAL'
    y.max_bounces=32;y.transmission_bounces=32;y.glossy_bounces=12;y.diffuse_bounces=4;y.transparent_max_bounces=16;y.sample_clamp_indirect=12;y.blur_glossy=.2;y.caustics_refractive=True;y.caustics_reflective=True
    s.view_settings.view_transform='Khronos PBR Neutral';s.view_settings.exposure=esp
    r.image_settings.file_format='JPEG' if out.endswith('jpg') else 'PNG';r.image_settings.quality=93;r.filepath=out;bpy.ops.render.render()
    im=bpy.data.images['Render Result'];im.save_render(out)
def fondale(col,rag=30):
    m,t,o=mat('fondale');b=nodo(t,'ShaderNodeBsdfPrincipled',Roughness=.85);b.inputs['Specular IOR Level'].default_value=.15;b.inputs['Base Color'].default_value=(*col,1);t.links.new(b.outputs[0],o.inputs[0])
    n=nodo(t,'ShaderNodeTexNoise',Scale=9.,Detail=8.);u=nodo(t,'ShaderNodeBump',Strength=.25,Distance=.02);c=nodo(t,'ShaderNodeTexCoord');t.links.new(c.outputs['Object'],n.inputs[0]);t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal'])
    pr=[(-90,0)]+[(45+rag*math.sin(a*math.pi/60),rag-rag*math.cos(a*math.pi/60)) for a in range(31)]+[(45+rag,160)]
    bm=bmesh.new();v=[[bm.verts.new((x,y,z)) for x in (-200,200)] for y,z in pr]
    for a,b2 in zip(v,v[1:]):f=bm.faces.new([a[0],a[1],b2[1],b2[0]]);f.smooth=True
    me=bpy.data.meshes.new('fondale');bm.to_mesh(me);bm.free();return ogg('fondale',me,[m])
def cartoncino(y,z0,z1,larg,col,forza,minimo,centro=(-.06,.05)):
    # cartoncino chiaro dietro al drink, come fanno i fotografi. Si vede solo attraverso il liquido: servono almeno 3 passaggi vetro/liquido
    m,t,o=mat('cartoncino');L=t.links.new;e=nodo(t,'ShaderNodeEmission',Color=(*col,1));c=nodo(t,'ShaderNodeTexCoord');mp=nodo(t,'ShaderNodeMapping');mp.inputs['Location'].default_value=(centro[0]*2,centro[1]*2,0);mp.inputs['Scale'].default_value=(1.7,1.7,1)
    g=nodo(t,'ShaderNodeTexGradient',gradient_type='SPHERICAL');k=nodo(t,'ShaderNodeMapRange');k.interpolation_type='SMOOTHERSTEP';k.inputs['To Min'].default_value=minimo;k.inputs['To Max'].default_value=forza
    lp=nodo(t,'ShaderNodeLightPath');gt=nodo(t,'ShaderNodeMath',operation='GREATER_THAN');gt.inputs[1].default_value=2.5;tr=nodo(t,'ShaderNodeBsdfTransparent');mx=nodo(t,'ShaderNodeMixShader')
    L(c.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],g.inputs[0]);L(g.outputs[1],k.inputs[0]);L(k.outputs[0],e.inputs['Strength']);L(lp.outputs['Transmission Depth'],gt.inputs[0]);L(gt.outputs[0],mx.inputs[0]);L(tr.outputs[0],mx.inputs[1]);L(e.outputs[0],mx.inputs[2]);L(mx.outputs[0],o.inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,y,(z0+z1)/2),rotation=(math.pi/2,0,0));c=C.object;c.scale=(larg,z1-z0,1);c.data.materials.append(m)
    for k in ('camera','diffuse','glossy','shadow'):setattr(c,'visible_'+k,False)
def mondo(f):
    w=bpy.data.worlds.new('w');C.scene.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(f,f,f,1)
