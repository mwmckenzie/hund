# Hund

A small dog sim: look after a Shiba with a mind of his own. Feed him, walk him, let him out in time. Look after him and he comes when you call. Forget him and he stops listening, makes a mess and falls asleep wherever he stands.

**[Play with Hund](https://mwmckenzie.github.io/hund/)** (runs in your browser, about 46 MB to load)

![A low-poly house without a roof, seen from above, with a fenced yard and a Shiba](docs/hund.png)

## Controls

| | Mouse | Keyboard | Touch |
| --- | --- | --- | --- |
| **Call Hund** | right-click a spot, or hold to lead him around | **C** calls him to the middle | tap a spot |
| **Use things** | click a door, a bowl, the ball, a mess, or Hund himself | | tap it |
| **Move the camera** | drag, or click a spot | **W** **A** **S** **D** | drag |
| **Zoom** | **Ctrl** + scroll | **+** and **−** | pinch |
| **Show and hide cards** | the buttons at the bottom | **1** to **7**, **H** for all | the buttons at the bottom |
| **Sound** on, off, volume | the last button at the bottom | **M** | the last button at the bottom |

In full screen, the wheel zooms without **Ctrl** and the arrow keys move the camera too.

## What Hund does

- **Eight needs:** food, water, rest, exercise, bladder, bowel, fun and company. Each runs down at its own speed. When one is low, that's a hint for you. When it's critical, he acts on it himself. When it's empty, he can't wait any longer.
- **Listening:** the more he needs, the more often he ignores your calls. He always comes if you call him to what he needs most.
- **Doors:** he can't open them. He stands in front of a closed one and barks, howls and scratches.
- **Food, water and sleep:** you fill the bowls, he empties them. When he's tired, he sleeps in his bed in the bedroom.
- **Accidents:** if nobody lets him out, he leaves puddles and piles. You clean up, the screen keeps count.
- **Exercise:** only running outside helps. One lap around the house is worth about half the bar.
- **A life of his own:** after a call he stays with you for 30 to 60 seconds. Then he explores, follows scents, patrols the fence, digs, plays with his ball or gets the zoomies.
- **Movement:** he walks or runs with his own steps, and each paw stays where it lands.
- **Sound:** his voice and paws come from where he is, quieter from far away. He whines at a closed door, and more urgently when he can't wait.

The page has a small model of these rules to play with.

## About this repository

Made with Unity 6. This repository holds the web version, not the Unity project. The app is in `Build/`; the page around it is `index.html` and `page/`, plain HTML, CSS and JavaScript. It grew out of the [Hund prototype](https://github.com/mwmckenzie/hund-sim-prototype) from October 2024 ([live](https://mwmckenzie.github.io/hund-sim-prototype/)).

`page/app.js` starts the app and connects it to the page: it keeps Unity from taking the mouse, wheel and keys of the whole page, and calls these methods of the app.

| Object | Method | |
| --- | --- | --- |
| `Raycaster` | `CallToCenter()` | calls Hund to the middle of the view |
| `Raycaster` | `GlideTo("x,z")` | moves the camera to a spot on the ground |
| `Raycaster` | `SetPointerInside(0 or 1)` | hides or shows the orange ring |
| `ComposerZoom` | `Zoom(notches)` | above 0 zooms in, below 0 zooms out |
| `Sounds` | `Wake()` | allows sound; a browser needs a click or a key first |

To run it on your own computer:

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

Created by Matthew McKenzie. The dog, house, furniture and yard are from the POLYGON packs by [Synty Studios](https://syntystore.com/). The sounds are from Unity Asset Store packs and public domain (CC0) recordings on [Freesound](https://freesound.org/). The emojis are [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft, under the MIT License. The font is [Fredoka](https://github.com/hafontia/Fredoka-One), under the SIL Open Font License.
