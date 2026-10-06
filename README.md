# 🎮 Web Games Suite

A collection of web-based games, 3D simulation prototypes, educational challenges for kids, and browser arcade games.

---

## 📂 Repository Structure & Quick Overview

| Game / Project | Category | Tech Stack | Main Features | Directory |
| :--- | :--- | :--- | :--- | :--- |
| **Civic Skyline** | 3D City Builder | Three.js, TypeScript, Vite, Rapier | 96x96 grid, R/C/I zoning, 5 service overlays, economic simulation, save/load | [`Sim City/`](file:///Users/rajesh/IdeaProjects/games/Sim%20City) |
| **City Builder** | 3D Campaign | Three.js, JavaScript, HTML5/CSS3 | 10-level campaign, Kenney CC0 3D models, zone management, road connectivity | [`city-builder/`](file:///Users/rajesh/IdeaProjects/games/city-builder) |
| **Farm Simulator** | 2.5D Farming | HTML5 Canvas, JS, Vanilla CSS | 10 levels, 10 crop varieties, weather/rain engine, pseudo-3D graphics, particles | [`farm-simulator/`](file:///Users/rajesh/IdeaProjects/games/farm-simulator) |
| **Farm Simulator 2** | 2.5D Farming | HTML5 Canvas, JS, Vanilla CSS | Enhanced farming sim, expanded visual effects, soil moisture, guided walkthrough | [`farm-simulator 2/`](file:///Users/rajesh/IdeaProjects/games/farm-simulator%202) |
| **Kids Games Suite** | Educational & Arcade | HTML5 Canvas, JS, Speech Synthesis | Word scrambles, math quizzes, streak badges, 2D arcade racing, multi-theme UI | [`kids/`](file:///Users/rajesh/IdeaProjects/games/kids) |
| **Game Dev Skills** | AI & Templates | Markdown, JSON | Game creation prompts, design workflows, and AI agent skills | [`skills/`](file:///Users/rajesh/IdeaProjects/games/skills) |

---

## 🏙️ 1. Civic Skyline (Sim City 3D Prototype)

**Directory:** [`Sim City/`](file:///Users/rajesh/IdeaProjects/games/Sim%20City)

A feature-complete 3D SimCity-style simulation prototype built with modern web technologies.

### Key Features
- **Grid & Expansion:** 96x96 tile world with an initial 32x32 unlocked district ring (`U` key to expand).
- **Zoning & Construction:** Residential (R), Commercial (C), Industrial (I) zones, power plant, water pump, hospital, park, police station, fire station, school, power lines, and pipes.
- **Economic Simulation:** Monthly simulation engine tracking population growth, R/C/I demand, tax rate sliders, treasury balance, and maintenance upkeep.
- **Service Overlays:** Press `F1`-`F5` to toggle Power, Water, Land Value, and Traffic heatmaps.
- **Physics & Models:** Uses **Rapier** collision detection for placement validation and Kenney CC0 GLB 3D assets.
- **Save/Load:** Local save and load support (`slot 1`) using a versioned JSON contract (`S` to save, `L` to load).

### How to Run
```bash
cd "Sim City"
npm install
npm run dev
```

---

## 🏗️ 2. City Builder (10-Level Campaign)

**Directory:** [`city-builder/`](file:///Users/rajesh/IdeaProjects/games/city-builder)

An isometric 3D city builder strategy game featuring a 10-level progressive campaign mode.

### Key Features
- **Campaign Mode:** 10 levels with specific population, treasury, and happiness goals.
- **Zone & Building Roster:**
  - 🏠 Residential (+15 Pop, $400)
  - 🏪 Commercial (+20 Jobs, $600)
  - 🏭 Industrial (+35 Jobs, $700)
  - 🛣 Road (+50% productivity bonus for adjacent buildings, $80)
  - ⚡ Power Plant (Radius 6 coverage, $1,500)
  - 🏫 School, 🌳 Park, 🏛 Gov. Office, 🚔 Police Station, 🚒 Fire Station
- **Mechanics:** Energy grid requirements, job balance (unemployment impacts happiness), and emergency risk management.

### How to Run
```bash
cd city-builder
npm start
# Or open index.html directly in a browser
```

---

## 🌾 3. Browser Farm Simulator

**Directory:** [`farm-simulator/`](file:///Users/rajesh/IdeaProjects/games/farm-simulator)

A colorful, interactive 2.5D farming simulation game built on HTML5 Canvas.

### Key Features
- **10 Campaign Levels:** Manage farm budget, daily action energy, water tank capacity, and seasonal crop quotas.
- **10 Crop Varieties:** Turnip, Carrot, Tomato, Corn, Cabbage, Pumpkin, Strawberry, Grape, Pepper, and Watermelon.
- **Tools & Controls:** Hoe (`1`), Seed (`2`), Water (`3`), Harvest (`4`), Seed pack cycling (`Q`/`E`), Buy seed (`B`).
- **Visuals & Audio:** Animated weather overlays (Rain), particle explosions, plant sway animations, interactive seed selection cards, and pseudo-3D farm structures (farmhouse, windmill, tractor, silo).

### How to Run
```bash
cd farm-simulator
python3 -m http.server 8080
# Open http://localhost:8080 or open index.html directly in browser
```

---

## 🚜 4. Browser Farm Simulator 2

**Directory:** [`farm-simulator 2/`](file:///Users/rajesh/IdeaProjects/games/farm-simulator%202)

An upgraded iteration of the Browser Farm Simulator with enriched visual fidelity and package management setup.

### Key Features
- Extended crop dynamics with soil moisture retention algorithms.
- Onboarding walkthrough overlay and interactive hint system.
- Enhanced lighting filters, sun rays, cloud shadows, and particle effects.

### How to Run
```bash
cd "farm-simulator 2"
python3 -m http.server 8080
# Or open index.html directly in browser
```

---

## 🎮 5. Kids Educational & Arcade Mini-Games Suite

**Directory:** [`kids/`](file:///Users/rajesh/IdeaProjects/games/kids)

A collection of standalone, single-file HTML5 web games crafted for children, focusing on literacy, mathematics, and reflex skills.

| Game File | Name | Description |
| :--- | :--- | :--- |
| [`animal-scramble.html`](file:///Users/rajesh/IdeaProjects/games/kids/animal-scramble.html) | **Animal Scramble / Farm Market Pro** | 60-second timed challenge alternating between farm word unscrambling and addition math questions with sound effects. |
| [`daily-streak-scholar.html`](file:///Users/rajesh/IdeaProjects/games/kids/daily-streak-scholar.html) | **Daily Streak Scholar** | Educational trivia with customizable themes (Space 🚀, Farm 🚜, Ocean 🌊), streak badges, and player naming. |
| [`farm-market.html`](file:///Users/rajesh/IdeaProjects/games/kids/farm-market.html) | **Farm Market Fun Facts Scholar** | Trivia game with 6 themes (Space, Farm, Ocean, Jungle, Vehicles, Food) providing fun facts after correct answers. |
| [`scholar-adventure.html`](file:///Users/rajesh/IdeaProjects/games/kids/scholar-adventure.html) | **Scholar Adventure Final** | Choose between Word Puzzle and Math Puzzle modes with life counters (❤️) and score tracking. |
| [`scholar-adventure-game1.html`](file:///Users/rajesh/IdeaProjects/games/kids/scholar-adventure-game1.html) | **Scholar Adventure 7.0 (Personal Voice)** | Features browser SpeechSynthesis for voice guidance and interactive level progression bars. |
| [`scholar-adventure-game2.html`](file:///Users/rajesh/IdeaProjects/games/kids/scholar-adventure-game2.html) | **Scholar Adventure 9.0 (Arcade Bonus)** | Unlocks HTML5 canvas arcade mini-games upon completing educational quiz thresholds. |
| [`speed-racer.html`](file:///Users/rajesh/IdeaProjects/games/kids/speed-racer.html) | **Canvas Racing Game** | 2D top-down driving game with car selection (Red 🚗 / Blue 🚙), obstacle dodge mechanics, and restart screen. |
| [`speed_racer_html_game.html`](file:///Users/rajesh/IdeaProjects/games/kids/speed_racer_html_game.html) | **Speed Racer Ultimate** | 3-lane highway arcade racer with enemy cars, police pursuers, crash audio effects, and explosive particle physics. |

---

## 🛠️ 6. Game Development Skills & AI Prompts

**Directories:** [`create-browser-based-games/`](file:///Users/rajesh/IdeaProjects/games/create-browser-based-games) & [`skills/`](file:///Users/rajesh/IdeaProjects/games/skills)

Contains AI skill definitions and instructions for generating interactive browser games:
- `SKILL.md`: Comprehensive guide for creating HTML5, Canvas, and Three.js browser games.
- References and workflow templates for rapid prototyping of web applications.

---

## ⚡ Quick Start Guide

To launch any web game:
1. Navigate to the game folder in your terminal or file explorer.
2. For standalone single-page games (in `kids/`, `farm-simulator/`, `city-builder/`), double-click the `.html` file to open it in any web browser.
3. For Node/Vite based games (such as `Sim City`), run:
   ```bash
   npm install
   npm run dev
   ```
