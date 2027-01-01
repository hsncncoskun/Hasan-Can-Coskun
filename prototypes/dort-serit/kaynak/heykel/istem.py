# PROTOTYPE - NOT FOR PRODUCTION
# Çizim istemleri (FLUX.2 klein 4B). python istem.py <klasör>: her boy için işler dosyası yazar
import json, sys
K = "Full body video game character concept, single character, front view, standing in a relaxed A-pose with both arms held clearly away from the body, legs apart, whole figure visible from head to feet with margin."
N = "Single game asset, whole object visible with margin, centered."
S = "High-end AAA game art, semi-realistic, cinematic detail, believable worn metal, chipped paint, rust, grease and scratches, crisp physically based materials, strong readable silhouette, rich saturated colors, soft even studio light, plain flat light grey background, no floor, no shadow, no text, no letters."
F = {  # kişiler ve yürüyen robotlar
 'isci': "Heroic armored highway repair trooper, adult, athletic proportions slightly large head and boots, bright orange armored vest with wide reflective silver stripes, yellow hard hat with headlamp, dark goggles and respirator mask, navy cargo trousers with knee pads, heavy boots, tool belt, empty hands in black gloves",
 'teneke': "Menacing small hunched combat robot built from a dented galvanized steel trash can, lid as angry brow, single glowing red eye in the dark gap, thin piston arms with sharp clawed hands, short strong piston legs, orange warning stripe",
 'varil': "Massive bulky combat robot built from a dark blue oil drum, riveted steel bands, two glowing red eyes, grinning grille mouth, thick hydraulic arms ending in heavy iron fists, short thick legs, rust streaks",
 'dolap': "Heavy combat robot built from an old white refrigerator, door slightly open showing glowing red core and two red eyes, pipes and cables, strong mechanical arms, short heavy legs, chipped enamel and rust",
 'camasirci': "Artillery combat robot built from a white washing machine, round glass door glowing fierce orange like a furnace, short mortar cannon barrel on top of its back, four-fingered mechanical arms, sturdy digitigrade legs, chipped enamel",
 'tup': "Unstable suicide robot built from a bright red gas cylinder wrapped with yellow black hazard tape, valve head with burning fuse pipe, two furious glowing yellow eyes, skinny arms with open claws, skinny running legs",
 'taksi': "Giant hulking transformer robot built from a yellow taxi cab, car hood and windshield as chest, glowing white headlights as eyes, car doors as shoulder plates, wheels on forearms, huge fists, black and white checker stripe, battle damaged",
 'kral': "Colossal scrap king robot, towering broad titan built of crushed cars, engine blocks, girders and exhaust pipes, glowing orange furnace core in the chest, crown made of bent rebar and traffic signs, angry glowing orange eyes, enormous mismatched arms, one fist is a wrecking ball",
}
G = {  # araçlar, patronlar, yoldakiler
 'lastik': ("Aggressive monowheel robot, one huge knobby black truck tire with glowing orange hub, a small armored motorcycle robot head with red eyes and handlebar horns above it, two saw blade arms, blue and steel plates", "front view"),
 'kepce': ("Monstrous possessed yellow excavator robot on black crawler tracks, cabin is a fanged skull-like face with glowing red eyes, hydraulic arm raised over its right side with a huge toothed bucket jaw, rusted armor plates", "front three-quarter view slightly from above"),
 'orumcek': ("Monstrous giant mechanical spider built from a red construction tower crane, six long yellow lattice steel legs spread wide, armored red body, cluster of glowing red eyes, steel mandibles, hook hanging from a short crane boom on its back", "front three-quarter view slightly from above"),
 'tir': ("Monstrous possessed semi truck front, black and dark purple armored big rig cab, radiator grille is a huge mouth full of steel fangs, angry glowing red headlight eyes, chrome exhaust stacks, spiked bumper, big wheels", "front three-quarter view slightly from above"),
 'silindir': ("Monstrous possessed green road roller machine, one enormous steel drum with spikes in front, armored cabin with glowing red eyes behind it, exhaust pipes, hazard stripes, rust", "front three-quarter view slightly from above"),
 'kamyon': ("Heroic heavy orange highway dump truck with a huge yellow-black striped steel snow plough blade in front, armored cab, roof light bar, big wheels, full of gravel, clean and powerful", "front three-quarter view slightly from above"),
 'enkaz0': ("Wrecked crushed burnt blue sedan car, smashed windshield, missing wheel, crumpled hood, rust and soot", "front three-quarter view from above"),
 'enkaz1': ("Wrecked overturned rusty red delivery van lying destroyed, broken windows, dented panels", "three-quarter view from above"),
 'sandik': ("Military supply crate, dark green steel reinforced box with glowing amber light strips, yellow hazard corners, heavy latches", "front three-quarter view slightly from above"),
 'sil_percin': ("Futuristic heavy pneumatic rivet gun rifle, orange and black body, steel barrel, air hose", "exact side view, barrel pointing right"),
 'sil_pompali': ("Chunky heavy double barrel pump shotgun made from pipes, steel and orange grip tape", "exact side view, barrel pointing right"),
 'sil_makineli': ("Heavy rotary minigun with six barrels, yellow body, ammo drum, carrying handle", "exact side view, barrel pointing right"),
 'sil_roket': ("Shoulder rocket launcher tube, olive and orange, big red warhead at the front, sight and grip", "exact side view, rocket pointing right"),
 'sil_kaynak': ("Plasma welding torch rifle, white and orange body, glowing cyan coils and cyan nozzle, gas tank", "exact side view, nozzle pointing right"),
 'ev_sahil': ("Mediterranean two storey white stucco seaside house, blue shutters and door, terracotta tile roof, bougainvillea, balcony", "front three-quarter view slightly from above"),
 'ev_bozkir': ("Abandoned Anatolian stone farmhouse with timber beams, clay roof tiles, small wooden shed, weathered", "front three-quarter view slightly from above"),
 'ev_dag': ("Snow covered wooden mountain chalet, thick snow on the steep roof, warm glowing yellow windows, stone base, icicles", "front three-quarter view slightly from above"),
 'ev_sehir': ("Tall narrow futuristic city apartment tower at night, many lit warm and cyan windows, neon strips, rooftop antennas and tanks, dark concrete and glass", "front three-quarter view slightly from above"),
 'yigin': ("Huge pile of crushed rusty cars and scrap metal, girders, pipes, tires", "front three-quarter view slightly from above"),
 'baca': ("Rusty industrial factory tower with chimney, pipes, tanks and glowing orange furnace windows", "front three-quarter view slightly from above"),
 'palmiye': ("Coconut palm tree with thick curved trunk and dense thick green fronds", "front view"),
 'cam': ("Tall dense snow covered fir tree, thick layered branches heavy with snow", "front view"),
 'agac': ("Lush round leafy oak tree with thick trunk, dense clustered foliage", "front view"),
 'kaya': ("Cluster of large weathered cliff rocks with moss", "front three-quarter view"),
}
Z = "Seamless tileable texture, flat top-down orthographic view, evenly lit, no perspective, no objects, fills the whole frame, photorealistic high detail game texture"
D = {
 'z_asfalt': "worn dark grey highway asphalt with fine aggregate, hairline cracks, subtle tar repair seams and faint oil stains", 'z_sahil': "lush short green grass with small dry patches, pebbles and tiny flowers", 'z_kum': "fine golden beach sand with soft wind ripples, few shells", 'z_bozkir': "dry golden steppe grass and cracked ochre earth with small stones",
 'z_dag': "fresh white snow with soft bluish dunes, a few grey stones and animal tracks", 'z_sehir': "dark wet city concrete paving slabs with puddles and grime", 'z_hurda': "rust red dirt ground mixed with metal scraps, bolts, oil stains and ash",
}
P = "Wide cinematic landscape matte painting, AAA game sky backdrop, horizon line exactly at the lower quarter of the image, no road, no people, no text, highly detailed, dramatic light"
M = {
 'g_sahil': "deep vivid azure blue summer sky, sparkling turquoise Mediterranean sea and green headlands with white villages, towering bright white cumulus clouds with crisp edges, clear air, saturated colors, midday sun", 'g_bozkir': "endless golden steppe with distant purple mesa mountains and wind turbines, huge orange sunset sky with streaked clouds",
 'g_dag': "gigantic jagged snowy mountain peaks, cold blue morning, sun rays breaking through storm clouds, pine forests far below", 'g_sehir': "vast futuristic night city skyline with thousands of lights, neon purple and cyan glow, moon behind clouds, light haze", 'g_hurda': "apocalyptic scrapyard horizon with silhouettes of cranes and burning factories, smoke columns, deep red and orange burning sky",
}
J = {'640_640': [dict(ad=a + '_1', istem=f"{t}. {K} {S}", tohum=3) for a, t in F.items()] + [dict(ad=a + '_1', istem=f"{t}. {b}. {N} {S}", tohum=3) for a, (t, b) in G.items()], '768_768': [dict(ad=a, istem=f"{Z}: {t}. No text.", tohum=2) for a, t in D.items()], '1280_640': [dict(ad=a, istem=f"{P}: {t}.", tohum=2) for a, t in M.items()]}
if __name__ == '__main__':
    for k, l in J.items(): json.dump(l, open(f'{sys.argv[1]}/is_{k}.json', 'w'), ensure_ascii=False, indent=1); print(k, len(l))
