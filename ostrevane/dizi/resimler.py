"""Dizinin resim planı: karakter portreleri, mekân örnekleri ve 93 çekimin istemi. python resimler.py portre|1|2|... > isler.json   (R=<resim klasörü>)"""
import json, os, sys
from senaryo import BOLUMLER
TARZ = "Cinematic film still from an epic original fantasy series, shot on 35mm, photorealistic, real human skin texture, handmade historical costumes, natural dramatic light, volumetric haze, rich muted color, highly detailed. No text, no lettering, no watermark, no modern clothing, no buttons, no lapels, medieval hand-sewn garments with laces and brooches."
NH = "of the Nhal people: very pale porcelain skin with a faint lilac tint, large light-grey eyes, snow-white hair"
# kimlik: (nasıl anılacağı, görünüş)
KIM = {
 'sunniva': ('the woman tracker', "a 34-year-old woman tracker, fair weathered freckled skin, two copper-blond braids, handwoven slate-blue medieval wool tunic laced at the neck, a rough white sheepskin draped over her shoulders and tied with a leather cord, crossed leather straps, a small hatchet on her belt"),
 'haldis': ('the old northern chief', "a sturdy 60-year-old woman chief, fair weathered skin, silver hair in a tight bun, stern eyes, long steel-blue medieval wool robe, a heavy cloak of grey ram fleece over both shoulders fastened with a big iron ram-head brooch"),
 'joruk': ('the dam builder', "a big broad 50-year-old man, fair skin, short brown hair and a full brown beard streaked with grey, tired guilty eyes, medieval charcoal wool tunic under a sleeveless stonemason's leather jerkin with laces, a rough grey wool cloak, dusted with stone powder"),
 'ilvane': ('the noble lady', "an elegant 52-year-old noblewoman, fair skin, brown hair in a high coil, calm unreadable face, deep emerald gown with a tall pleated fan collar, silver heron brooch"),
 'corwen': ('the exiled heir', "a 27-year-old man, lightly tanned, wavy dark-brown hair, short stubble, kind restless eyes, moss-green hooded travel cloak over a worn leather jerkin"),
 'temuva': ('the blind old woman', "an 80-year-old woman, brown skin with deep wrinkles, long loose white hair, clouded blind pale eyes, saffron and cream layered shawls hung with tiny brass wind chimes"),
 'dzhera': ('the woman general', "a 38-year-old woman general of the steppe, brown skin, black hair shaved at the sides and tied in a high topknot, burnt-orange embroidered steppe kaftan crossed over the chest and tied with a wide leather sash, wide yellow scarf, round brass wind goggles pushed up on her forehead"),
 'denizci': ('the old sailor', "a 72-year-old sailor, olive sun-worn skin, bald, huge white beard, faded grey-purple hooded wool tunic, a coil of rope over his shoulder"),
 'maelis': ('the honey lady', "a 45-year-old noblewoman, honey-tan skin, dark brown hair sculpted into a tall beehive-shaped coil, sweet cold smile, golden amber silk gown with a stiff honeycomb-patterned collar, amber beads"),
 'dovrel': ('the archivist', "a 35-year-old archivist, olive skin, short dark hair, round brass spectacles, ochre robe with ink-stained sleeves"),
 'nessa': ('the red-haired girl', "a 16-year-old girl, fair freckled skin, two copper-red braids, brave wide eyes, mustard-yellow wool dress with long sleeves, brown hooded cloak"),
 'zahirel': ('the old glass lord', "a 62-year-old lord, olive-brown skin, grey beard, cream turban, crimson robe with an orange mantle, very thick round crystal spectacles"),
 'ruvian': ('the young observer', "a 26-year-old man, olive-brown skin, wavy black hair, curious eyes, terracotta wrapped wool tunic tied with a cloth sash, sand-colored scarf, a brass spyglass on his sash"),
 'ishket': ('the glass master', "a broad 50-year-old glassblower, brown skin, bald, thick forearms with old burn marks, terracotta linen shirt, heavy brown leather apron"),
 'morrigane': ('the island queen', "a 42-year-old woman, brown skin, long black hair, proud amused look, deep purple velvet robe with wide embroidered sleeves and a corset belt of fish leather, wide black hat with a white feather, strings of pearls"),
 'bastien': ('the nervous envoy', "a thin 33-year-old man, fair skin, short sandy blond hair, anxious raised eyebrows, lavender doublet with a high collar"),
 'pell': ('the old prisoner', "a gaunt 65-year-old man, pale skin, long grey hair and long grey beard, calm deep eyes, ragged grey linen tunic"),
 'vestine': ('the bell keeper', "a 68-year-old woman, lightly tanned lined face, one long white braid, teal wool cloak over a white linen robe, small bronze bell pendant"),
 'caldus': ('the councillor', "a 60-year-old man, short grey hair and grey beard, dark teal councillor's robe with a black sash"),
 'thibault': ('the clerk', "a thin 40-year-old man, pale skin, black hair slicked straight back, narrow cold eyes, black-green coat with a tall stiff collar, ink-stained fingers"),
 'uunsael': ('the Nhal elder', f"a tall dignified 60-year-old woman {NH} coiled in spirals like a seashell, dusty-rose robe sewn with small shells, dark mauve shawl"),
 'ithra': ('the white-haired young woman', f"a 19-year-old woman {NH} cut short and uneven, dusty-pink linen tunic with small shells at the collar, a mauve cloak pinned at one shoulder with a seashell"),
 'ithrayasli': ('the old storyteller', f"an 81-year-old woman {NH} in a low bun, face full of gentle wrinkles, warm wise eyes, a big rose handwoven shawl wrapped around her shoulders and pinned with a seashell, mauve linen robe"),
}
CAN = "a colossal old bronze bell with one long jagged crack down its side, hanging in an open stone bell tower with a teal tiled roof"
SEHIR = "a hidden city of huge rose-pink domes built of polished shell, shaped like nautilus shells and sea urchins, crowded together like a medieval town with round windows, bridges and slim shell spires, standing on a dry seabed"
DIP = "the bare drained seabed: cracked grey mud, pools of leftover water, bleached coral, ribs of old shipwrecks"
MEKAN = {
 'm_can': (f"{CAN}, low angle from below, golden dusk light, a thick hanging rope", 11),
 'm_sehir': (f"Wide shot of {SEHIR}, soft pale morning light, tiny figures for scale", 12),
 'm_gemi': ("A two-hundred-year-old wooden sailing ship with a tall carved stern, green with age and barnacles, sitting upright on dry mud beside an ancient stone quay of a drained sunken harbor, moonlight, one clean new rope tied from its bow to a stone bollard", 13),
 'm_bent': ("A gigantic ancient medieval wall of rough hand-cut black stone blocks with watchtowers and battlements closes a snowy mountain gorge, seen from below from a drained seabed, two huge iron-bound wooden sluice gates at its foot, moss and icicles, grey cold light", 14),
 'm_meclis': ("A round stone council hall with seven tall banners in blue, green, orange, gold, red, purple and teal without symbols, a ring-shaped table under a high oculus with a shaft of light, dark galleries full of people", 15),
}
# çekim: (resimdeki kişiler/mekân örnekleri, istem, kamera, efekt, tohum)
C = {}
def c(ad, kim, istem, kam='ic', ef='', t=1): C[ad] = (kim.split(), istem, kam, ef, t)
# 1
c('gelgit', '', "Aerial view at dawn of a vast teal inland sea pulling back from the land, a long white line of retreating surf, wet shining sand and dark rocks emerging, snowy mountains far away, tiny stranded boats", 'geri', 'sis')
c('dip', '', f"Epic wide shot of {DIP}; an ancient stone road and a long arched bridge covered in seaweed lead to the ruined towers of a sunken city, morning mist, one tiny traveler", 'ic', 'sis')
c('donus', '', "Terrified villagers in old linen and wool clothes run straight toward the viewer over a dry muddy seabed, faces visible, mouths open, carrying bundles; right behind them a towering wall of dark teal sea water with white foam fills the whole sky, spray and storm light, terrifying scale", 'ic', 'su')
c('can', 'm_can', f"{CAN}, seen from inside the tower at sunset, a thick rope hanging straight down in the middle, the drained coast far below", 'ic', 'toz')
c('buz', 'sunniva', "walks alone at night on an endless cracked frozen sea, holding up a glowing brass lantern, dark blue mountains behind, light snow falling, full body, seen from the front", 'ic', 'kar')
c('buzalti', 'sunniva', "kneels on the ice at night, hatchet in hand, staring down into a jagged dark hole in the thick ice; below the ice there is only a deep empty dry cavern, lantern light from the side", 'yukari', 'kar')
c('erken', 'sunniva', "close-up of her shocked face at night, breath steaming, lantern glow on one cheek, frozen sea blurred behind", 'ic', 'kar')
c('kesikip', 'vestine m_can', "stands in the stone bell tower at night under the giant cracked bronze bell, one hand on her mouth, staring at the short cut end of a rope swinging above her, moonlight", 'yukari', 'toz')
c('caldus', 'caldus', "lies still on his back with closed eyes on moonlit wet cobblestones at the foot of a tall stone tower, as if asleep, white seashells spilled from his robe pocket around his open hand, high angle, somber, no blood", 'ic', 'sis')
c('ipyakin', 'vestine', "close-up at night: she holds the end of a thick rope up to the moonlight in both hands and studies it with narrowed suspicious eyes; the rope end is cut perfectly clean and straight", 'ic', 'toz')
c('isik', 'm_sehir', f"Night, very wide shot of {SEHIR}, everything black and sleeping except one single warm golden light shining in the top window of the tallest dome, stars above, mist on the seabed", 'ic', 'isik')
# 2
c('yarishar', '', "Riders on horseback with colored banners in blue, green, orange and red gallop down from a green cliff road onto a huge drained seabed at sunrise, dust and spray, wide epic shot", 'sag', 'toz')
c('morrigane', 'morrigane', "stands proudly on the bow of a big wooden warship that stands on giant wooden wheels in the mud, dozens of tall ships on wheels behind her, sailors hauling ropes, bright windy day, low angle", 'yukari', 'toz')
c('dzhera', 'dzhera', "drives a fast wooden land-yacht, a sail wagon with tall orange sails and big wheels, racing down a slope onto the dry seabed, scarf flying, fierce grin, more sail wagons behind her, dust", 'sag', 'toz')
c('batak', '', "A wooden sail wagon with torn orange sails half swallowed by a black bog on the drained seabed, people pulling on ropes, thick grey fog closing in, gloomy", 'sol', 'sis')
c('rihtim', 'm_gemi', "Night, wide shot: small group of travelers with torches seen from behind on an ancient stone quay in a drained sunken harbor, looking up at a big ancient wooden ship that stands upright on the mud, moored by a rope", 'ic', 'kivilcim')
c('dugum', '', "Extreme close-up: a strange beautiful looped knot in a clean pale new hemp rope tied around an ancient barnacle-covered stone bollard, torchlight, old wet ship hull blurred behind", 'ic', 'kivilcim')
c('denizci', 'denizci', "at night by torchlight, touches a looped rope knot on a stone bollard with trembling fingers, eyes wet with memory, close medium shot", 'ic', 'kivilcim')
c('meridanegiris', 'dzhera', "stands on a dusty sail wagon rolling through the gate of a pale stone harbor city with teal roofs, chin raised, exhausted and proud, a silent crowd staring from both sides", 'ic', 'toz')
c('kubbeler', 'm_sehir', f"Seen from behind a lone sail wagon with an orange sail stopped on the dry seabed: {SEHIR}, glowing in pink dawn light, enormous", 'ic', 'sis')
c('kapi', 'dzhera m_sehir', "seen from behind, holding an orange flag on a pole, faces a giant round pearl-white shell-shaped gate in a pink dome wall; the gate is opening from the inside and warm golden light pours out over her", 'ic', 'isik')
c('bayrak', 'uunsael ithra', f"stand in a glowing round gateway at the head of a quiet crowd {NH}, dressed in rose and mauve, all looking straight at the viewer; an orange flag lies fallen on the ground in front", 'ic', 'isik')
# 3
c('ruvian', 'ruvian', "leans to the eyepiece of a gigantic brass telescope on the terrace of a red-stone mountain fortress at night, pointing down to a dark drained sea, starry sky", 'sag', 'toz')
c('fener', 'ruvian', "stands at the parapet of a red-stone fortress at night, raising a bright lantern with a shutter to signal; far below in the dark drained sea one tiny golden light answers", 'ic', 'isik')
c('zahirel', 'zahirel ruvian', "in a hall full of crystal lenses and colored glass, warm sunset light: the old lord nods politely while facing the wrong way, toward an empty chair; the young man stands on the other side, confused", 'sag', 'toz')
c('ruvianyol', 'ithra', "seen from far, stands alone in the middle of an endless field of snow-white dry coral trees on the seabed, face lifted to a huge blue sky, a small male traveler with a terracotta coat approaching at the edge", 'ic', 'toz')
c('ithra', 'ithra', "close-up, head tilted back, looking at the open sky for the first time in her life, lips parted in wonder, sunlight on her pale face, white coral blurred behind, a tear on her cheek", 'ic', 'isik')
c('geciktiniz', 'ithra', "close portrait among white coral, now looking straight into the viewer's eyes, hurt and serious, wind moving her short hair", 'ic', 'toz')
c('kurulus', '', f"Two hundred years ago, golden light: hundreds of white-haired pale people building a city of rose-pink shell domes on a dry sunny seabed, wooden scaffolds, ropes, children carrying shells, hopeful", 'geri', 'toz')
c('soz', '', "Seven nobles in rich blue, green, orange, gold, red, purple and teal robes each lay a hand on one sealed letter with golden wax on a stone table, in front of pale white-haired people, solemn candlelight, hands in focus", 'ic', 'toz')
c('sugeldi', '', "A giant dark wave rises above rose-pink shell domes on the seabed at dusk, a few pale white-haired people on a terrace seen from behind, looking up at it, no ships anywhere, tragic", 'yukari', 'su')
c('karanlik', '', "Inside a huge dim shell-shaped dome deep under water, blue light from small round windows with fish passing outside, families of pale white-haired people around small oil lamps, tall copper air pipes rising to the ceiling", 'geri', 'isik')
c('uunsael', 'uunsael', "inside a dim dome beside a tall copper air pipe crusted with white salt crystals, her hand on the pipe, worried, one lamp, people coughing in the shadow behind her", 'ic', 'toz')
c('soru', 'uunsael', "frontal close portrait in darkness lit by one golden lamp, looking straight at the viewer, proud and waiting", 'ic', 'isik')
# 4
c('saray', '', "A palace grown among giant oak trees, honey-colored walls full of real honeycomb cells dripping with golden honey, bees in the sunbeams, an elegant empty corridor, golden light", 'ic', 'isik')
c('nessa', 'nessa', "sits at a workshop desk at night full of wax sticks, seals and candles, holding an old yellowed letter close to a candle and reading it, eyes widening in shock", 'ic', 'kivilcim')
c('mektup', '', "Extreme close-up of an ancient yellowed letter with two short lines of faded illegible brown ink handwriting and a cracked golden wax seal, held in a girl's hands with wax-stained fingers, candlelight", 'ic', 'kivilcim')
c('arsiv', 'nessa dovrel', "inside a gigantic hollow oak tree lined with thousands of letter shelves and hanging lanterns: the archivist hands a second old paper to the girl across a round table, both tense", 'ic', 'toz')
c('altin', '', "Two hundred years ago: a noblewoman in amber silk with rings on her fingers pulls a chest overflowing with gold coins toward herself on a dark table, a candle, an unused model ship covered in dust beside it, close-up on hands", 'ic', 'kivilcim')
c('maelis', 'maelis', "stands before a wall of hundreds of glowing honey jars, one hand gently pushing a jar back into its place, sweet cold smile over her shoulder, amber light", 'ic', 'isik')
c('kacis', 'nessa', "runs through a dark misty forest at night with her cloak flying, looking back over her shoulder, three groups of torches between the trees behind her", 'sag', 'sis')
c('temuva', 'temuva nessa', "inside a round felt tent on the steppe with hanging brass wind chimes: the blind old woman sits and holds an old letter under her nose, smelling it with closed eyes, the girl kneels before her, warm light", 'ic', 'toz')
c('koku', 'temuva', "close-up, an old yellowed letter near her face, clouded eyes open, a knowing sad half smile, warm light", 'ic', 'toz')
c('tekerlek', '', "An entire city on wheels on the golden steppe: hundreds of huge wooden wagon-houses with orange sails and towers, all turning together, thousands of big wheels raising dust at sunset, epic wide shot", 'sol', 'toz')
c('thibault', 'thibault', "writes with a feather quill in a big ledger at a dark desk by a single candle, a thin satisfied smile, window with rainy night behind him", 'ic', 'yagmur')
c('yolda', 'nessa', "rides on the front of a rolling wooden wagon at dawn, holding the letter against her chest, looking far ahead with determination, golden steppe", 'ic', 'toz')
# 5
c('corwen', 'corwen', "walks on a muddy road through rainy green plains, carrying a small young willow sapling with its roots wrapped in cloth in his arms like a child, full body, grey sky", 'ic', 'yagmur')
c('ilvane', 'ilvane', "stands high on a grey stone palace balcony wrapped in ivy, looking down coldly with folded hands, willow trees below, overcast light, low angle", 'yukari', 'yagmur')
c('sis', 'corwen', "seen from behind, alone, walks into a wall of thick white fog on a wooden path through marsh, holding a small willow sapling, silhouettes of crooked houses with dim lanterns ahead", 'ic', 'sis')
c('ses', 'corwen', "stands frozen in dense fog, turning his head toward a faint human-shaped shadow in the mist, frightened, pale light, close medium shot", 'ic', 'sis')
c('ithriel', '', "A single colossal ancient stone arch standing alone on the misty drained seabed, covered in shells and seaweed, faint blue light shimmering inside the arch like sound waves, one tiny person in front of it", 'ic', 'isik')
c('itiraf', 'caldus', "alive, stands under a colossal stone arch at night speaking into the darkness, one hand on the wet stone, guilt on his face, faint blue light", 'ic', 'isik')
c('kirkgun', '', "Pale white-haired people and one old man in a dark teal robe push together at the spokes of a huge ancient bronze wheel under a dome, turning it, water pouring from old stone gates, lamplight, effort", 'ic', 'su')
c('uyari', 'm_bent', "A thin jet of water bursts from a crack in a gigantic dark-stone dam in a snowy gorge, small villages with lit windows in the valley below, ominous storm light", 'ic', 'su')
c('guven', 'caldus thibault', "at night in a candlelit office: the councillor puts his hand trustingly on the clerk's shoulder; the clerk smiles, but his eyes are cold, his other hand hides a small knife-like quill cutter behind his back", 'ic', 'toz')
c('onalti', 'corwen', "kneels in the fog and scratches rows of tally marks on a flat stone, looks up in alarm, the willow sapling beside him, close medium shot", 'ic', 'sis')
# 6
c('bentyol', 'ithra', "walks up a snowy mountain road toward a gigantic dark-stone dam in a gorge, seen from behind, mauve cloak in the wind, tiny against the wall", 'yukari', 'kar')
c('joruk', 'joruk', "on top of a stone dam in light snow, tears running into his beard, one hand over his heart, looking at someone out of frame, close medium shot", 'ic', 'kar')
c('defter', 'joruk', "twelve years younger with darker beard, at a rough desk by candlelight scratches out a line in a thick account book with a quill, ashamed, few coins and dam drawings on the desk", 'ic', 'kivilcim')
c('catlak', 'joruk ithra', "beside a wet dark-stone wall with a long deep crack: the big man holds a lantern to the crack, water trickling out, the young woman touches the wet stone, worried", 'ic', 'su')
c('haldis', 'haldis', "sits on a carved stone chair in a mountain hall with braziers, turning her head aside to show her right ear with a hand behind it, unimpressed look", 'ic', 'kivilcim')
c('duvar', 'ithra', "points silently at a huge old stone wall covered with thousands of carved tally marks and one carved nautilus shell symbol, torchlight, inside a mountain fortress hall, seen from the side", 'sag', 'kivilcim')
c('kulak', 'haldis ithra', "in a mountain stone hall by firelight: the old chief leans forward from her chair, listening closely with a softened face to the young woman who stands near and speaks", 'ic', 'kivilcim')
c('tokmak', 'morrigane', "on the muddy seabed among shipwrecks, crouches with two scavengers over a big bronze bell clapper half buried in mud, its wooden handle freshly cut clean, she touches the cut", 'ic', 'toz')
c('dumen', 'morrigane', "at the big wooden steering wheel of her ship turning it hard, jaw set, wind in her black hair, bronze bell clapper tied on the deck beside her, dramatic sky", 'ic', 'toz')
c('herkes', '', "Epic aerial shot at stormy sunset: three huge columns of people cross the drained seabed toward one island city with a tall bell tower: wagons with orange sails, ships on wheels, marching northerners; far behind them on the horizon a thin white line of sea", 'geri', 'sis')
# 7
c('meclis', 'm_meclis', "The round council hall crowded with arguing nobles in blue, green, orange, gold, red, purple and teal, standing, pointing at a big map of the seabed on the ring-shaped table, shaft of light from the oculus", 'geri', 'toz')
c('okuma', 'nessa maelis', "in a round stone council hall: the girl stands in a shaft of light reading an old letter aloud; behind her the honey lady smiles mockingly, crowd in shadow", 'ic', 'toz')
c('tutanak', 'vestine thibault', "at a council table: the clerk slides an open ledger forward with a thin smile; the bell keeper presses her fingertip on the ink on the page and looks at it", 'ic', 'toz')
c('yakalandi', 'vestine', "points her finger at someone out of frame with fierce calm anger, a shaft of light on her white braid, council hall crowd gasping behind her", 'ic', 'toz')
c('bastien', 'morrigane bastien', "in the council hall: the island queen turns and looks at the nervous envoy with one raised eyebrow; he sweats and pulls at his collar", 'ic', 'toz')
c('taniklik', 'bastien', "stands in the shaft of light in a council hall, pale and shaking but honest, his arm stretched out pointing at someone out of frame", 'ic', 'toz')
c('ihanet', 'thibault', "at night on the stairs of a stone bell tower, looks back over his shoulder with a lantern and a short curved blade in his hand, a heavy pouch of gold coins on his belt, cold face, cut rope behind him", 'ic', 'toz')
c('altigun', 'corwen', "bursts through the tall doors of a council hall, soaked and muddy, exhausted, holding the small willow sapling, bright light behind him", 'ic', 'isik')
c('ishket', 'ishket m_can', "stands under the giant cracked bronze bell, his palm on the crack, looking up at it with a craftsman's calm confidence, morning light", 'yukari', 'toz')
c('ocak', 'ishket', "pours glowing orange molten glass from a long ladle into the long jagged crack of a colossal bronze bell at night, sparks flying, furnace fire, sweat, helpers in the shadow", 'ic', 'kivilcim')
c('vestine', 'vestine', "pulls a thick new rope down with both hands and her whole weight inside a stone bell tower, eyes closed, face lifted, tears of joy, golden sunrise light", 'yukari', 'isik')
c('caldi', 'm_can', "The giant bronze bell swings in the open tower at sunrise, its long crack now filled with glowing amber glass like a vein of light, sun rays shine through the glass, birds fly away, the drained sea below", 'geri', 'isik')
# 8
c('ucgun', '', "Thousands of people on the drained seabed stop and turn their heads toward a distant bell tower on an island, golden morning, long shadows, wide shot", 'ic', 'toz')
c('arabalar', 'dzhera', "drives a sail wagon with a big orange sail full of laughing pale white-haired children in rose clothes, racing across the bright seabed, dozens of sail wagons behind, joyful", 'sag', 'toz')
c('kalan', 'uunsael', "alone inside a huge dim shell dome, both hands on a great bronze lever wheel beside a round sea gate, calm and brave, water dripping, one lamp", 'ic', 'su')
c('beyazcizgi', '', "Dawn over the endless flat drained seabed, on the whole horizon a thin bright white line of approaching sea foam under a dark sky, a lone abandoned wagon wheel in the foreground, ominous silence", 'ic', 'sis')
c('pell', 'pell', "walks calmly alone toward a far white wall of incoming sea on the drained seabed, seen from behind at an angle, while a crowd with carts runs past him in the opposite direction", 'ic', 'sis')
c('nefes', 'pell', "under dark green water in a stone prison cell with bars, floats upright with closed eyes, perfectly calm, long hair and beard drifting, small bubbles, light rays from above", 'yukari', 'kabarcik')
c('bentac', 'joruk', "turns a huge iron wheel on top of a stone dam with all his strength, behind him giant gates open and a roaring white torrent rushes safely into an old rocky river bed, spray", 'ic', 'su')
c('kurtulus', 'pell uunsael', "at golden sunset the old prisoner walks out of shallow sea waves onto the beach, dripping, carrying the exhausted Nhal elder wrapped in her shawl in his arms, both alive, people running to help", 'ic', 'su')
c('dusundum', 'ilvane uunsael', "on a green shore plain at evening: the noble lady stretches out her open hand to the Nhal elder, behind them thousands of pale white-haired refugees with small lamps, soft light", 'ic', 'isik')
c('fidan', 'corwen ithra', "kneel together on a green plain by the sea and press earth around a small newly planted willow sapling, sunlight, smiling quietly", 'ic', 'toz')
c('gemi', 'm_gemi', "The ancient tall wooden ship now floats free on calm shining sea water beside the old stone quay at sunrise, its rope loose, gentle waves", 'geri', 'isik')
c('cozdum', '', "Extreme close-up: pale young hands with a faint lilac tint untie a looped knot of hemp rope on an old stone bollard, sunrise light sparkling on water behind", 'ic', 'isik')
c('benithra', 'ithrayasli', "sits by a small fire at night under a very old giant willow tree by the sea, looking warmly straight at the viewer, firelight on her face, lanterns in the branches", 'ic', 'kivilcim')
c('yazi', '', "Close-up inside a colossal old bronze bell: a long vein of glowing amber glass runs through the metal like lightning, warm light shines through it, dust in the beams", 'yukari', 'isik')
c('son', 'ithrayasli', "seen from behind, stands under a giant old willow on a cliff at night with a walking stick, a group of children beside her, looking at the moonlit sea pulling back far from the shore, a bell tower with a golden glow on an island", 'geri', 'isik')
R = os.environ.get('R', 'r')
def istem(ad):
    kim, soz, *_ = C[ad]; K = [k for k in kim if k in KIM]; M = [k for k in kim if k in MEKAN]; p = []
    if K:
        kim_ = ' and '.join(f"{KIM[k][0]} from image {i + 1} ({KIM[k][1]})" for i, k in enumerate(K)); p.append(f"{kim_[0].upper()}{kim_[1:]} {soz if len(K) == 1 else ('' if soz.startswith('stand') or soz.startswith('kneel') else ', ') + soz}.")
        p.append('Keep exactly the same face, hair and clothes as in the reference image' + ('s.' if len(K) > 1 else '.'))
    else: p.append(soz + '.')
    if M: p.append(f"The place looks like image {len(K) + 1}.")
    return ' '.join(p) + ' ' + TARZ
if __name__ == '__main__':
    n = sys.argv[1]
    if n == 'portre': J = [{'ad': k, 'istem': f"Waist-up portrait of {g}. Neutral plain dark stone background, soft window light, looking at the camera, calm. {TARZ}", 'tohum': 3} for k, (_, g) in KIM.items()] + [{'ad': k, 'istem': f'{g}. {TARZ}', 'tohum': t} for k, (g, t) in MEKAN.items()]
    else: J = [{'ad': f'{int(n)}_{i:02d}_{a}', 'istem': istem(a), 'tohum': C[a][4], 'ref': [f'{R}/{k}.png' for k in C[a][0]]} for i, (a, _) in enumerate(BOLUMLER[int(n) - 1][1])]
    json.dump(J, sys.stdout, ensure_ascii=False, indent=1)
