<div align="center">

# ☢️ Sektör-12

**Five days. One gate. Not everyone out there is human.**

<sub>🇹🇷 Beş gün. Bir kapı. Dışarıdakilerin hepsi insan değil. Karantina gişesinde geçen birinci şahıs gerilim oyunu.</sub>

<p>
<img src="https://img.shields.io/badge/JavaScript-no%20framework-F7DF1E?style=for-the-badge" alt="JavaScript no%20framework" />
<img src="https://img.shields.io/badge/WebGL-2-990000?style=for-the-badge&logo=webgl&logoColor=white" alt="WebGL 2" />
<img src="https://img.shields.io/badge/Language-Turkish-18181B?style=for-the-badge" alt="Language Turkish" />
</p>

<img src="docs/screenshots/booth.jpg" width="100%" alt="A visitor waiting at the booth window" />

</div>

## The game
November 1991. A reactor has blown up and people keep walking out of the fog. You run the quarantine booth. Question each visitor, check their papers against the archive, look at their hands and mouth, then pull a lever: let them in, turn them away, or lock them up. Some of them are only wearing a human face.

## Screens
<table><tr>
<td align="center" width="33%"><img src="docs/screenshots/menu.jpg" width="100%" alt="Main menu" /><br /><sub><b>Main menu</b></sub></td>
<td align="center" width="33%"><img src="docs/screenshots/desk.jpg" width="100%" alt="The booth" /><br /><sub><b>The booth</b></sub></td>
<td align="center" width="33%"><img src="docs/screenshots/day-one.jpg" width="100%" alt="Day one" /><br /><sub><b>Day one</b></sub></td>
</tr></table>

## Highlights
- **Own 3D engine.** Written on raw WebGL 2 with no library: shadows, volumetric light, glass, object physics and baked lighting.
- **10 inspection tools**, from binoculars and UV light to a Geiger counter and the phone.
- **10 endings, 20 events, 6 ranks**, hidden notes, a quick shift and a daily shift that is the same for everyone.
- **Voiced dialogue** in Turkish and sound effects generated in code.
- **Balance checked by simulation.** A test plays thousands of games with different player types.
- Works with touch or mouse. Without WebGL 2 it falls back to a pixel-art booth.

## Play it
```bash
python3 -m http.server 8712 --directory www
```
Then open `http://localhost:8712`. To check the rules and balance:
```bash
node test/sim.js
```

## Layout
`www/` is the whole game. `arac/` holds the tools that build scenes, people and voices. Raw source models (1.7 GB) are not in this repository. Developer notes, in Turkish: [docs/GELISTIRME.md](docs/GELISTIRME.md).

## Credits
Characters and motion: Microsoft Rocketbox (MIT). Voices: kaanhgunay/pocket-tts-tr and Kyutai Pocket TTS (CC BY 4.0), VCTK. Motion data: mocap.cs.cmu.edu, Carnegie Mellon University. Also MakeHuman and Poly Haven (CC0), Mindfront, Elvaerwyn and Punkduck (CC BY). The full list is in the developer notes and inside the game.
