# Kurulu skill'lerin kaynakları

24 Aralık 2026'da kaynak depolardan kopyalandı. Lisans metinleri `.claude/lisanslar/` içinde.

| Ne | Kaynak | Sürüm (commit) | Lisans |
|---|---|---|---|
| find-skills | github.com/vercel-labs/skills | cf40f6e | MIT |
| Claude Code Game Studios 1.3.0 (76 skill, 49 ajan) | github.com/Donchitos/Claude-Code-Game-Studios | abc0de7 | MIT |
| unreal-mcp, unreal-skill, create-toolset | github.com/epicgames/unreal-engine-skills-for-claude-code-plugin | 0e27bde | MIT |
| acestep ve acestep-* (6 skill) | github.com/ace-step/ACE-Step-1.5 | 2e59c9d | MIT |
| blender, audio2face, muzik-uret | Bu depo için yazıldı. muzik-uret, ACE-Step 1.5 kodunu ve modelini indirir | 2e59c9d | MIT |

## Game Studios'ta bilerek dışarıda bırakılanlar

- `settings.json`: her oturumda ve her dosya yazımında otomatik çalışan hook'ları açıyor. Hook dosyaları duruyor, çünkü skill'ler `yaml-helper.sh` dosyasını kullanıyor, ama kendiliğinden çalışmıyorlar.
- `CLAUDE.md`: bu deponun kendi kurallarının yerine geçerdi.
- `skill-test`, `skill-improve` ve `studio-tests/`: yalnızca çerçevenin kendisini test ediyor.

## find-skills güvenlik raporu (skills.sh, 22-23 Aralık 2026)

Gen Agent Trust Hub: geçti. Socket: geçti. Snyk: kaldı. Snyk'in nedeni zararlı kod değil: adsız `npx skills update` komutu, onay almadan bütün skill'leri güncelleyip elle yapılan değişiklikleri silebiliyor. Bu depoda o komutu adsız çalıştırma.
