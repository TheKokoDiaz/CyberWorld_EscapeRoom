# CYBER WORLD — Operation: System Override

A **point & click escape room** set in a synthwave world. Every scene is drawn in real time with **glowing neon lines** on an HTML canvas, like an 80s vector arcade. There are **no images, sprites or audio files**: the graphics are canvas strokes, the sound effects are synthesized with the Web Audio API, and the intercepted audio log is read by the browser's synthetic voice.

The game practices **TOEFL skills** across four firewall layers (grammar, listening, reading and written expression).

> **Play it:** open `index.html` in any modern browser, or publish the repository with GitHub Pages (see below).

---

## Story

**Year 2045.** At midnight, a digital virus called **NULLWORM** locked Neo-Valley University's main server and sealed every door in the building. You are a **Cyber-Security Analyst** trapped inside. Break through the four layers of the firewall, collect four clues and enter them in the **Admin Terminal** at the Core to restore the system.

## How to play

| Action | How |
|---|---|
| Inspect / interact | Click objects in the scene |
| Use an item | Click the item in the inventory, then click where you want to use it |
| Notes (objective + clues) | `NOTES` button or the **N** key |
| Hints (progressive) | `HINT` button (they count in your final rank) |
| Show every hotspot | 👁 button or the **H** key |
| Close a window | ✕ or **Esc** |

Progress is **saved automatically** in the browser (localStorage). The ⟲ button erases it.

## The rooms

```
                 ┌──────── FIREWALL LOBBY ────────┐
   L1 DECRYPT    L2 COMMS     CORE     L3 ARCHIVE    L4 PATCH
   (open)        blue card    chip     green card    red card
```

| Layer | Room | TOEFL skill | Clue |
|---|---|---|---|
| L1 | Decryption Lab | Grammar: possessives, pronoun reference, adjectives vs. adverbs, linking verbs | 6-digit **passkey** |
| L2 | Comms Room | Listening: topic question + order question | **coordinate** code |
| L3 | Data Archive | Reading: *where* questions (locate information) | **location** name |
| L4 | Patch Bay | Writing: edit written expression (agreement, word form, prepositions) | 3 **symbols** |
| — | The Core | Admin Terminal: enter the four clues | `SYSTEM RESTORED. ACCESS GRANTED.` |

The rooms are chained like a real escape room: each solved challenge gives you the item that opens the next door, and some clues are reused to open lockers and cabinets.

Teachers can find every answer with its explanation in [`docs/ANSWER_KEY.md`](docs/ANSWER_KEY.md).

## Project structure

```
index.html              Page layout: HUD, canvas, dialog, inventory, modal
assets/css/index.css    Synthwave / CRT styles for the interface
assets/js/draw.js       Neon vector toolkit (lines, perspective rooms, sun, grid, mountains)
assets/js/state.js      Game state, items, save system, objectives and hints
assets/js/audio.js      Synthesized sound effects + robotic voice (Web Speech API)
assets/js/scenes.js     Every room: drawing + clickable hotspots
assets/js/puzzles.js    The four TOEFL challenges, keypads and the final terminal
assets/js/index.js      Engine: render loop, input, transitions, HUD
docs/ANSWER_KEY.md      Solutions and grammar explanations
```

There is no build step and no dependencies. The scripts are classic `<script>` files, so the game also works by double-clicking `index.html` (no server needed).

### Editing the content

- **Grammar paragraph (L1):** `P1` in `assets/js/puzzles.js`
- **Audio script and questions (L2):** `LOG`, `STEPS`, `ORDER`, `Q1`
- **Technical manual (L3):** `MANUAL`, `P3Q`
- **Code sentences (L4):** `P4`
- **Final code:** `CW.SOLUTION` in `assets/js/state.js` (keep it in sync with the puzzles)
- **Hints and objectives:** `CW.HINTS` and `CW.OBJECTIVES` in `assets/js/state.js`

## Publish on GitHub Pages

1. Create a new repository on GitHub and upload all of these files (keep the folder structure).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
4. After a minute the game is live at `https://<your-user>.github.io/<repository-name>/`.

---

## Instrucciones rápidas (español)

1. **Jugar en local:** abre `index.html` con doble clic en Chrome, Edge o Firefox.
2. **Subir a GitHub:** crea un repositorio, sube todos los archivos respetando las carpetas (`assets/`, `docs/`) y activa **Settings → Pages → Deploy from a branch → main / (root)**.
3. **Cambiar preguntas o respuestas:** edita `assets/js/puzzles.js` y, si cambias alguna pista, actualiza también `CW.SOLUTION` en `assets/js/state.js`.
4. La voz del mensaje interceptado usa la voz sintética del navegador. Si no está disponible, el juego muestra la transcripción.

---

## Original project concept

The game implements the original rubric-based concept:

- **Challenge 1, The Decryption Key (Grammar Detective):** correct the "glitches" in a paragraph about a futuristic city. The fixed words release a **6-digit passkey**.
- **Challenge 2, The Surveillance Log (Listening Mystery):** an intercepted security-guard transmission with a robotic voice. A topic question and an order question give a **coordinate code** (3-1-2-4).
- **Challenge 3, Data Mining (Find the Clue):** a dense technical manual about the data center layout. The *where* questions reveal a **location**.
- **Challenge 4, Patching the Code (Fix the Evidence):** three sentences with TOEFL-style errors. Each patched sentence reveals a **symbol**.
- **Final:** the four clues are entered in the **Admin Terminal**. The screen flashes green: **"SYSTEM RESTORED. ACCESS GRANTED."**

Every answer shows a short explanation in-game (for example: *"'loudly' is an adverb describing the verb 'hums'"*), which covers the "brief explanations" requirement. The cyber vocabulary (*firewall, decrypt, breach, protocol, patch, override*) and the neon visual style cover the creativity criterion.

---

Developed by Bryan Alexis, Brandon Rocha, Alejandro Sanchez, y Julio Vázquez.
