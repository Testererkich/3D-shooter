# 3D Shooter - Design Brief (FPS Singleplayer)

## Vision
Et realistisk, militært **singleplayer FPS** til PC med en kort campaign på **3-5 missioner**.
Spilleren skal neutralisere fjender og beskytte allierede, så missionens mål nås uden unødige tab.

## Core Pillars
1. **Militær realisme i stemning**
2. **Tung bevægelse og våbenfølelse**
3. **Arkade-præget hit detection** for responsivt gunplay
4. **Avanceret fjende-AI** med taktisk adfærd

## Scope (MVP)
- Genre: Militær FPS
- Mode: Singleplayer campaign
- Platform: PC
- Perspective: First-person
- Art style: Realistisk
- Progression: Ingen XP/rank/battle pass
- Multiplayer/ranked/leaderboards: Ikke inkluderet

## Campaign Structure
Planlagt campaign med 3 hovedmissioner (kan udvides til 5):

1. **Mission 1 - Desert Contact (Ørken)**
   - Introduktion til controls, bandage-system og basic combat.
   - Semi-open ruter til objective.
2. **Mission 2 - London Safehouse (Hus i London)**
   - Tæt CQB med rum-clearing.
   - Interaktive småobjekter (borde/stole/kopper) kan påvirkes.
3. **Mission 3 - Moscow Endgame (Moskva, final mission)**
   - Større kampzone med flere indgange til objective.
   - Sværere AI og boss-lignende encounter.

## Gameplay Requirements

### Combat
- Spilleren vælger selv våben loadout.
- Våbenmodifikationer skal understøtte:
  - Sigtekorn (optics)
  - Laser
  - Suppressor
- Granater er tilladt og skal opføre sig realistisk.
- Hit model: arkade/hitbox-fokuseret for godt tempo.

### Movement
- Tung, realistisk movement (ingen arkade mobility).
- Ingen slide/wall-run/super-hop mekanikker.

### Health & Damage
- Ingen auto-regeneration.
- Healing via bandage.
- Chestplate reducerer skade ved torso-træf.

### Enemies
- Kun menneskelige fjender.
- AI skal være avanceret, inkl. flanking/suppressive pressure/positionering.

### Level Design
- Semi-open mission flow:
  - Spilleren følger campaignens overordnede vej.
  - Flere taktiske tilgange pr. objective.
- Destruktion begrænses til småobjekter:
  - fx borde, stole, kopper.
  - Ikke vægge eller store strukturer.

### Failure/Respawn
- Ved død i singleplayer kan spilleren respawne fra checkpoint.

## Reference Tone
Gameplaymål: "Call of Duty: Modern Warfare II"-inspireret pacing og feel,
men scoped til en mindre, fokuseret singleplayer oplevelse.

## Suggested Next Implementation Steps
1. Byg vertical slice af Mission 1 (én mindre kampzone i ørken).
2. Implementér core systems: shooting, damage, bandage, AI states.
3. Tilføj loadout + attachments pipeline.
4. Opsæt checkpoint/respawn flow.
5. Udvid til Mission 2 og Mission 3 med stigende kompleksitet.
