# RAINBREAK  /  斩雨

**Can you kill the first enemy without firing a shot?**

Wait for the red projectile to fill your crosshair. Right-click. Watch what happens to the drone that fired it.

### [▶ Play in your browser](https://yyhiko10-boop.github.io/rainbreak/)  ·  [Download the single HTML file](https://github.com/yyhiko10-boop/rainbreak/raw/refs/heads/main/docs/index.html)

[![A perfect parry summons a blue shadow fighter in Rainbreak](parry.jpg)](https://yyhiko10-boop.github.io/rainbreak/)

One **4.1 MiB HTML file** holds a neon city, three guns, a plasma katana, nine fights, a mechanical dragon and the soundtrack. No install, account or game server. Save the file and play offline.

## Skip straight to the dragon

Select **Dragon Hunt**, the gold button below the red one. You start with four upgrades and a charged ultimate. Aim for the head. When the shield goes up, break the three golden locks or send the dragon’s own shots back at them.

![A mechanical dragon flies over the rooftops during an eclipse](dragon.jpg)

## Your first run

Use a desktop browser with WebGL 2, a keyboard and a mouse. English is the default. Select **中文** on the title screen to switch languages. Pick **Campaign** (red button) for the campaign, **Boss Rush** or **Endless** for the other modes. Difficulty goes from casual to standard to extreme, left to right.

| Input | Action |
| --- | --- |
| WASD · Mouse | Move · Aim |
| Hold Q · R | Track a target · Turn around |
| Left click / J | Fire |
| Right click / F | Lunge toward a nearby target or parry an incoming shot |
| Shift · Space | Dash · Jump twice |
| 1 / 2 / 3 | Switch between SMG, shotgun and railgun, or choose an upgrade between fights |
| E | Unleash a screen-wide slash at full charge |
| P · M | Pause and release the cursor · Mute |

A perfect parry summons a shadow fighter. Five consecutive kills do it too. If a train is coming, try keeping an enemy on the tracks until the last second.

## How did it fit?

The skyline, weapons and enemies are built from geometry at runtime. The dragon follows a trail of positions sampled behind its head. A second camera renders the wet rooftop reflections at reduced resolution. Web Audio synthesizes the combat effects. The cover and instrumental track are embedded in the HTML.

This started as an experiment in how far an AI coding agent could take an open-ended game brief. I gave feedback on the first prototype and asked for something more fun. Codex designed, implemented and tested this version. The screenshots come from scripted gameplay runs. The cover was generated with ImageGen and the music with Sound.

## Build it yourself

With Node.js and npm installed, run the following from the repository root.

```sh
cd src
npm install
npm run build
```

Open **src/Rainbreak.html** locally. The playable build lives in **docs/index.html**. Settings and high scores use local browser storage.

Start with [combat.js](src/combat.js) for parries, [director.js](src/director.js) for boss phases or [models.js](src/models.js) for procedural modeling.

## License

The project code is available under the [MIT License](LICENSE). Three.js retains its [own MIT notice](src/LICENSE-THREE.txt). The cover images and music, including their embedded copies, are excluded from the code license. No separate license to reuse those assets is granted here.

If you play, [tell me which fight made you want one more run](https://github.com/yyhiko10-boop/rainbreak/issues).

