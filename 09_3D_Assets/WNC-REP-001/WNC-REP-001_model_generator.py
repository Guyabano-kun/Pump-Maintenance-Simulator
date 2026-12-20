"""Generate WNC-REP-001 representative pump train GLB.

All geometry is SIMULATOR-ASSUMPTIONS. This is not an OEM or drawing-derived model.
Units: metres. X: shaft axis; Y: vertical; Z: transverse.
Requires: trimesh, numpy.
"""
import os
import numpy as np
import trimesh
from trimesh.transformations import rotation_matrix

SCENE = trimesh.Scene()
COLORS = {
    "concrete": [145,151,153,255], "base": [62,73,79,255],
    "pump": [55,103,128,255], "pump_hi": [90,137,157,255],
    "motor": [48,57,65,255], "steel": [170,180,184,255],
    "dark": [30,36,40,255], "brass": [190,150,75,255],
    "seal": [75,83,89,255], "yellow": [224,177,55,255]
}

def material(key):
    metallic = 0.65 if key in ("steel","base","pump","motor","pump_hi","dark") else 0.12
    return trimesh.visual.material.PBRMaterial(
        baseColorFactor=COLORS[key], metallicFactor=metallic, roughnessFactor=0.38
    )

def add(mesh, name, color):
    mesh.visual = trimesh.visual.TextureVisuals(material=material(color))
    SCENE.add_geometry(mesh, geom_name=name, node_name=name)

def box(name, size, position, color):
    mesh = trimesh.creation.box(extents=size)
    mesh.apply_translation(position)
    add(mesh, name, color)

def cylinder_x(name, radius, length, x, y, z, color, sections=64):
    mesh = trimesh.creation.cylinder(radius=radius, height=length, sections=sections)
    mesh.apply_transform(rotation_matrix(np.pi/2, [0,1,0]))
    mesh.apply_translation([x,y,z])
    add(mesh, name, color)

def cylinder_y(name, radius, height, x, y, z, color, sections=48):
    mesh = trimesh.creation.cylinder(radius=radius, height=height, sections=sections)
    mesh.apply_translation([x,y,z])
    add(mesh, name, color)

# Concrete foundation, grout and common baseplate.
box("FOUNDATION_CONCRETE", (6.4,.62,2.55), (0,.31,0), "concrete")
box("NON_SHRINK_GROUT", (5.65,.08,1.95), (0,.66,0), "steel")
box("COMMON_BASEPLATE", (5.55,.22,1.82), (0,.81,0), "base")
for z in (-.68,.68):
    box("BASEPLATE_LONGITUDINAL_RAIL", (5.35,.18,.18), (0,.99,z), "base")
for x in (-2.25,-1.1,0,1.1,2.25):
    box("BASEPLATE_CROSS_MEMBER", (.16,.16,1.42), (x,.99,0), "base")

# Foundation anchor bolts, washers and nuts.
for x in (-2.45,2.45):
    for z in (-.78,.78):
        cylinder_y("FOUNDATION_ANCHOR_BOLT", .035,.76,x,.65,z,"steel",16)
        cylinder_y("ANCHOR_WASHER", .095,.035,x,1.025,z,"steel",24)
        cylinder_y("ANCHOR_NUT", .07,.075,x,1.075,z,"brass",6)

# Representative horizontal BB5 barrel pump body and end flanges.
for x in (-1.75,0.0):
    for z in (-.48,.48):
        box("PUMP_FOOT", (.42,.16,.34), (x,1.17,z), "pump")
cylinder_x("PUMP_OUTER_BARREL_CASING", .48,1.72,-.95,1.72,0,"pump")
for x in (-1.82,-.08):
    cylinder_x("BARREL_END_FLANGE", .535,.12,x,1.72,0,"pump_hi")
    for i in range(12):
        a = 2*np.pi*i/12
        cylinder_x("BARREL_FLANGE_STUD", .025,.16,x,1.72+.49*np.sin(a),.49*np.cos(a),"steel",12)
cylinder_x("CARTRIDGE_END_COVER", .40,.20,-1.92,1.72,0,"pump_hi")
cylinder_x("BEARING_HOUSING_PUMP_END", .27,.42,-2.18,1.72,0,"seal")
cylinder_x("BEARING_HOUSING_DRIVE_END", .29,.38,.05,1.72,0,"seal")
for x in (-2.36,.22):
    cylinder_x("BEARING_COVER", .22,.10,x,1.72,0,"steel")

# Representative upward radial nozzles. Orientation is an explicit assumption.
for x,z,r,h in ((-1.35,-.16,.20,.50),(-.48,.16,.18,.43)):
    cylinder_y("PUMP_NOZZLE_NECK",r,h,x,2.13,z,"pump_hi")
    cylinder_y("PUMP_NOZZLE_FLANGE",r*1.45,.10,x,2.42,z,"steel")
    cylinder_y("NOZZLE_BORE_DARK",r*.73,.012,x,2.477,z,"dark")

# Pump feet / supports, shaft, spacer coupling and guard.
for x in (-1.72,-.15):
    for z in (-.42,.42):
        box("PUMP_SUPPORT_STAND",(.22,.22,.22),(x,1.08,z),"pump")
cylinder_x("PUMP_SHAFT_VISIBLE",.085,.55,.38,1.72,0,"steel")
cylinder_x("FLEXIBLE_SPACER_COUPLING",.20,.40,.72,1.72,0,"brass")
cylinder_x("COUPLING_HUB_PUMP",.14,.16,.48,1.72,0,"steel")
cylinder_x("COUPLING_HUB_MOTOR",.14,.16,.96,1.72,0,"steel")
box("COUPLING_GUARD_TOP",(.78,.36,.72),(.72,2.05,0),"yellow")
box("COUPLING_GUARD_SIDE_NEAR",(.78,.42,.045),(.72,1.80,-.37),"yellow")
box("COUPLING_GUARD_SIDE_FAR",(.78,.42,.045),(.72,1.80,.37),"yellow")

# Generic motor, explicitly not a selected OEM motor frame.
for x in (1.45,2.85):
    for z in (-.48,.48):
        box("MOTOR_FOOT",(.34,.14,.28),(x,1.16,z),"motor")
cylinder_x("ELECTRIC_MOTOR_STATOR_FRAME",.46,1.65,2.18,1.72,0,"motor")
for x in np.linspace(1.48,2.85,15):
    cylinder_x("MOTOR_COOLING_FIN",.485,.035,x,1.72,0,"steel",48)
box("MOTOR_TERMINAL_BOX",(.55,.38,.48),(2.35,2.22,-.48),"motor")
box("MOTOR_TERMINAL_BOX_COVER",(.58,.06,.51),(2.35,2.44,-.48),"steel")
cylinder_x("MOTOR_FAN_COVER",.39,.34,3.12,1.72,0,"motor")
cylinder_x("MOTOR_FAN_GRILLE",.31,.045,3.31,1.72,0,"steel")
for x in (1.45,2.85):
    for z in (-.48,.48):
        box("MOTOR_SHIM_PACK",(.28,.035,.24),(x,1.095,z),"steel")

# Lifting lugs and identification plates.
for x in (-1.2,2.1):
    box("LIFTING_LUG_BLOCK",(.22,.18,.22),(x,2.22,0),"pump_hi")
    ring = trimesh.creation.annulus(r_min=.075,r_max=.13,height=.06,sections=32)
    ring.apply_transform(rotation_matrix(np.pi/2,[1,0,0]))
    ring.apply_translation([x,2.36,0])
    add(ring,"LIFTING_EYE","steel")
box("PUMP_NAMEPLATE",(.32,.20,.018),(-.95,2.04,-.485),"brass")
box("MOTOR_NAMEPLATE",(.30,.16,.018),(2.2,2.02,-.47),"brass")

if __name__ == "__main__":
    output = os.path.join(os.path.dirname(__file__), "WNC-REP-001_pump_train_on_baseplate.glb")
    SCENE.export(output)
    print(f"Exported {output}; meshes={len(SCENE.geometry)}")
