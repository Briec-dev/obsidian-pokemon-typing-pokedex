# Pokemon Typing Pokedex

> 🇬🇧 **[English Overview](#-english-overview--installation)** | 🇫🇷 **[Documentation en Français](#-documentation-en-français)** | 🇨🇳 **[简体中文文档](#-简体中文文档)**

---

## 🇬🇧 English Overview & Installation

**Turn your writing sessions in Obsidian into a Pokémon Trainer adventure!**

Every time you type in your notes, a keystroke counter tracks your progress. Every **$X$ characters typed**, a wild Pokémon (from **Generations 1 to 9**, #001 to #1025, with a 2% natural Shiny rate) appears at the bottom of your screen, gets caught by an animated Pokéball, and is recorded in your personal **National Pokédex** with the exact date, time, and a direct link to the note where you caught it.

<img width="238" height="148" alt="catch-demo" src="https://github.com/user-attachments/assets/f9291f6e-fcf9-4e22-a875-5c58a915c752" />

### ✨ Key Features
* **Complete National Pokédex (1025 Pokémon)**: Covers all 9 Generations (Kanto to Paldea) with types and generation filters.
<img width="1596" height="874" alt="pokedex-preview" src="https://github.com/user-attachments/assets/f2aa3b53-6dfd-44c4-9d6b-6ab6c93dee8c" />
* **Minimalist Catch HUD**: Non-intrusive bottom encounter animation with Pokéball throw, wiggle, and capture celebration, plus `[N]` (New) and `[S]` (Shiny ✨) badges.
* **Chronological Catch Log & Grid View**: Track every duplicate caught, filter by generation/type/note, click on a note link to open the source document, and view separate normal (`xN`) and Shiny (`xN`) counters.
* **Synthesized 8-Bit Audio**: Optional retro victory jingle generated via the Web Audio API (no external audio files required).

### 📦 Sprites & Copyright Compliance (User-Downloaded GIFs)
> [!IMPORTANT]
> **No Pokémon sprites or GIFs are distributed in this repository.**
> To respect intellectual property rights (Nintendo / Creatures Inc. / GAME FREAK inc.) and keep the plugin lightweight:
> 1. **1-Click Offline Pack Downloader**: Open the Pokédex view or **Settings → Pokémon Typing Pokédex** and click **`📥 Télécharger les 2050 GIFs`** to download all 2050 sprites (1025 Normal + 1025 Shiny) directly from [PokéAPI](https://github.com/PokeAPI/sprites) / *Pokémon Showdown* into your local plugin folder (`sprites/`). Supports pause and resume!
> 2. **Automatic Online Fallback**: Before downloading the offline pack, the plugin seamlessly loads sprites on the fly from PokéAPI.

---

## 🇫🇷 Documentation en Français

> **Transformez vos sessions d'écriture dans Obsidian en une véritable aventure de dresseur Pokémon !**

Chaque fois que vous écrivez dans vos notes, un compteur enregistre vos frappes. Tous les **$X$ caractères** saisis, un Pokémon sauvage apparaît au bas de votre écran, est capturé par une Pokéball animée, et est immédiatement enregistré dans votre **Pokédex National** personnel avec la date, l'heure et un lien direct vers votre document source.

<img width="238" height="148" alt="catch-demo" src="https://github.com/user-attachments/assets/f9291f6e-fcf9-4e22-a875-5c58a915c752" />

---

## 📥 Installation & Téléchargement des Sprites (Important)

> [!IMPORTANT]
> **Respect des droits d'auteur (Nintendo / The Pokémon Company) :**
> Pour des raisons de propriété intellectuelle et de légèreté du dépôt GitHub, **aucun fichier GIF de Pokémon n'est distribué dans ce dépôt**. Le plugin inclut un **gestionnaire de téléchargement intégré en 1 clic** permettant à chaque utilisateur de récupérer les **2050 animations** directement depuis [PokéAPI](https://github.com/PokeAPI/sprites) / *Pokémon Showdown* sur sa propre machine.

### Étape 1 : Installer le plugin dans Obsidian

#### Via BRAT (ou Catalogue Communautaire)
1. Installez le plugin communautaire **BRAT** dans Obsidian.
2. Ajoutez le dépôt bêta : `Briec-dev/obsidian-pokemon-typing-pokedex`.
3. Activez **Pokémon Typing Pokédex** dans **Paramètres (`⚙️`) → Modules complémentaires**.

#### Installation Manuelle
1. Téléchargez les 3 fichiers de la dernière [Release GitHub](https://github.com/Briec-dev/obsidian-pokemon-typing-pokedex/releases) (`main.js`, `manifest.json`, `styles.css`) ou clonez ce dépôt dans le dossier des plugins de votre coffre Obsidian :
   ```bash
   cd /chemin/vers/VotreCoffre/.obsidian/plugins/
   git clone https://github.com/Briec-dev/obsidian-pokemon-typing-pokedex.git pokemon-typing-pokedex
   ```
2. Dans Obsidian, ouvrez **Paramètres (`⚙️`) → Modules complémentaires (Community plugins)**.
3. Rechargez la liste des plugins et activez **Pokémon Typing Pokédex**.

### Étape 2 : Télécharger les 2050 animations GIF en local (3 options au choix)

#### 🌟 Option A — En 1 clic directement dans Obsidian *(Recommandé)*
1. Ouvrez le **Pokédex** (icône Pokéball dans la barre latérale gauche) ou allez dans **Paramètres → Pokémon Typing Pokédex**.
2. Cliquez sur le bouton **`📥 Télécharger les 2050 GIFs`**.
3. Une barre de progression télécharge automatiquement les **1025 Pokémon normaux** et les **1025 versions Shiny** dans le dossier `sprites/` du plugin.
4. Si vous mettez en pause ou fermez Obsidian, le téléchargement pourra reprendre exactement là où il s'était arrêté !

#### 💻 Option B — Via le script autonome en ligne de commande *(Optionnel)*
Si Node.js (v18+) est installé sur votre ordinateur, vous pouvez lancer le script fourni à la racine du plugin :
```bash
node download-sprites.mjs
```

#### 🌐 Option C — Mode en ligne automatique (Sans téléchargement)
Si vous ne téléchargez pas le pack hors-ligne, le plugin fonctionne quand même immédiatement ! Il chargera automatiquement les sprites à la volée via Internet depuis le dépôt officiel de PokéAPI.

---

## ✨ Fonctionnalités Principales

### 1. 🌐 Pokédex National Intégral (1025 Pokémon)
* Couvre l'intégralité des **9 Générations** de Pokémon :
  * **Gen 1 — Kanto** : #001 Bulbizarre à #151 Mew
  * **Gen 2 — Johto** : #152 Germignon à #251 Celebi
  * **Gen 3 — Hoenn** : #252 Arcko à #386 Deoxys
  * **Gen 4 — Sinnoh** : #387 Tortipouss à #493 Arceus
  * **Gen 5 — Unys** : #494 Victini à #649 Genesect
  * **Gen 6 — Kalos** : #650 Marisson à #721 Volcanion
  * **Gen 7 — Alola** : #722 Brindibou à #809 Melmetal
  * **Gen 8 — Galar** : #810 Ouistempo à #905 Amovénus
  * **Gen 9 — Paldea** : #906 Poussacha à #1025 Pêchaminus
* Noms officiels français et types traduits pour l'ensemble des 1025 espèces.
<img width="1596" height="874" alt="pokedex-preview" src="https://github.com/user-attachments/assets/f2aa3b53-6dfd-44c4-9d6b-6ab6c93dee8c" />

---

### 2. ⚡ Mode 100% Hors-Ligne & Zéro Latence
* Une fois téléchargés via le bouton intégré, les **2050 fichiers d'animation** (1025 normaux + 1025 Shiny) sont stockés localement dans `sprites/`.
* **Zéro latence** : les sprites se chargent instantanément depuis votre disque sans solliciter votre connexion Internet.
* **Fallback intelligent** : si un fichier local est manquant, le plugin bascule automatiquement sur la ressource en ligne sans jamais afficher d'image brisée.

---

### 3. 🎯 Interface de Capture Ultra-Épurée (HUD Minimaliste)
* **Design discret et compact** : positionné en bas de l'écran, il ne distrait pas votre rédaction.
* **Animation complète** :
  1. Apparition du Pokémon en sautillant.
  2. Lancer de la Pokéball qui absorbe le Pokémon dans un halo lumineux rouge.
  3. Trois secousses au sol (*wiggle-wiggle-wiggle*) avec clignotement rouge du bouton central.
  4. Clic victorieux et explosion d'étoiles scintillantes !
* **Informations affichées** :
  * Le Pokémon animé et la Pokéball.
  * Le nom suivi du numéro (ex: `Pikachu #025`).
  * Les **badges d'état côte à côte** :
    * **`[N]`** (bleu) : Nouveau Pokémon jamais attrapé auparavant.
    * **`[S]`** (rouge) : Pokémon Chromatique (✨ Shiny, 2% de chance naturelle).
    * Si le Pokémon est **nouveau ET shiny**, les deux badges apparaissent côte à côte : **`[N] [S]`**.
* **Raccourci direct** : cliquer n'importe où sur la vignette ouvre immédiatement le Pokédex.

---

### 4. 📊 Pokédex Complet avec Gestion des Doublons
Accessible en cliquant sur la **Pokéball dans le ruban latéral gauche**, via la palette de commandes (`Ctrl + P`), ou depuis le HUD de capture :

#### A. Le Journal des Captures (Historique Chronologique)
* **Prise en charge intégrale des doublons** : chaque capture forme une nouvelle ligne dans le tableau, même si vous attrapez 10 fois le même Pokémon.
* **Colonnes détaillées** :
  * Miniature animée.
  * N° Pokédex et Nom avec badge Shiny si applicable.
  * Badges de Types colorés (Feu, Eau, Plante, Électrik, Dragon, Fée, Ténèbres...).
  * Date et heure exacte de la capture.
  * **Document source avec lien direct** : cliquer sur le nom du document ouvre instantanément la note correspondante dans l'éditeur d'Obsidian !
  * Bouton corbeille pour supprimer une entrée si souhaité.

#### B. La Grille du Pokédex (1025 Pokémon)
* Cartes visuelles ordonnées de #001 à #1025.
* **Silhouette sombre `???`** pour les Pokémon non encore découverts.
* **Carte colorée et animée** dès qu'une espèce est capturée au moins une fois.
* **Double badge de comptage** :
  * **Badge Bleu (`xN`)** : nombre de captures en version **normale**.
  * **Badge Rouge (`xN`)** : nombre de captures en version **Shiny ✨**.
* **Filtre par Génération** : menu déroulant permettant d'isoler une région (Kanto, Johto, Hoenn, Sinnoh, Unys, Kalos, Alola, Galar, Paldea) ou d'afficher la totalité des 1025 Pokémon.
* **Remise à zéro automatique** : cliquer sur l'onglet *Grille Pokédex* efface automatiquement la barre de recherche pour visualiser toute la grille.

#### C. Statistiques du Dresseur
* **Total Capturés** : nombre total de Pokémon attrapés (doublons inclus).
* **Pokémon Uniques** : progression globale sur les 1025 espèces (ex: `142 / 1025`).
* **Complétion Pokédex** : pourcentage de complétion du Pokédex National.
* **Pokémon Shiny** : total de créatures chromatiques rares trouvées.

---

### 5. ⚙️ Barre d'État & Options de Configuration

* **Barre d'état discrète** : en bas de fenêtre, formatée en `Pokemon : y/x` (ex : `Pokemon : 14/150`).
* **Options dans les Paramètres d'Obsidian** :
  * **Téléchargement / Vérification des GIFs** : installe ou répare les 2050 animations locales en un clic avec barre de progression.
  * **Fréquence d'apparition** : réglez le nombre de caractères requis ($X$) via curseur ou champ numérique (de 20 à 500+).
  * **Position de la capture** : en bas à droite, en bas au centre ou en bas à gauche.
  * **Effets sonores 8-bit** : jingle rétro synthétisé via l'API Web Audio (aucun fichier MP3/WAV externe requis).
  * **Bouton Tester normale** : simule instantanément une capture standard.
  * **Gestion des données** : réinitialiser le compteur de frappe ou vider l'historique du Pokédex.

---

## ⌨️ Raccourcis & Palette de Commandes (`Ctrl + P`)

| Commande | Action |
| :--- | :--- |
| `Ouvrir le Pokédex` | Ouvre la vue dédiée du Pokédex dans un onglet |
| `Télécharger les 2050 sprites Pokémon (Hors-Ligne)` | Télécharge et installe les 2050 GIFs dans `sprites/` |
| `Tester une apparition de Pokémon` | Déclenche une capture de test normale |

---

## 📁 Architecture du Projet

```text
pokemon-typing-pokedex/
├── manifest.json                  # Métadonnées du plugin Obsidian
├── versions.json                  # Correspondance des versions pour Obsidian Community
├── main.js                        # Script principal (Logique, Pokédex, Téléchargeur de GIFs, 1025 Pokémon)
├── styles.css                     # Styles, animations Pokéball et thème adaptatif clair/sombre
├── download-sprites.mjs           # Script CLI optionnel pour télécharger les 2050 GIFs via Node.js
├── .github/workflows/release.yml  # Publication automatique des Releases GitHub (main.js, manifest.json, styles.css)
├── .gitignore                     # Exclut sprites/ et data.json du dépôt GitHub
├── LICENSE                        # Licence MIT du code & mentions légales
└── sprites/                       # (Ignoré par Git — généré au téléchargement par l'utilisateur)
    ├── 1.gif ... 1025.gif         # Sprites normaux
    └── shiny/
        ├── 1.gif ... 1025.gif     # Sprites chromatiques Shiny
```

---

## ⚖️ Mentions Légales & Crédits

* **Code source du plugin** : Distribué sous licence [MIT](LICENSE).
* **Propriété Intellectuelle Pokémon** : *Pokémon* ainsi que les noms et visuels de toutes les créatures sont des marques déposées et © de **Nintendo**, **Creatures Inc.** et **GAME FREAK inc.** (1995–2026). Ce projet est un module non officiel, gratuit et à but non lucratif créé par un fan, et n'est ni affilié, ni approuvé par Nintendo ou The Pokémon Company.
* **Aucun asset graphique Pokémon n'est hébergé dans ce dépôt GitHub.** Les sprites sont téléchargés par l'utilisateur final depuis les dépôts publics communautaires [PokéAPI Sprites](https://github.com/PokeAPI/sprites) et [Pokémon Showdown](https://play.pokemonshowdown.com/sprites/).

---

## 🇨🇳 简体中文文档

> **把你在 Obsidian 里的写作过程，变成一场真正的宝可梦训练家冒险！**

每当你往笔记里敲字，输入计数器都会记录你的进度。每输入 **$X$ 个字符**，就会有一只野生宝可梦出现在屏幕底部，被动画精灵球捕获，并立刻记录进你的个人**全国图鉴**，附带准确的日期、时间，以及指向来源笔记的直达链接。

<img width="238" height="148" alt="catch-demo" src="https://github.com/user-attachments/assets/f9291f6e-fcf9-4e22-a875-5c58a915c752" />

---

## 📥 安装与精灵图下载（重要）

> [!IMPORTANT]
> **版权声明（任天堂 / The Pokémon Company）：**
> 出于知识产权保护以及保持 GitHub 仓库轻量的考虑，**本仓库不包含任何宝可梦 GIF 文件**。插件内置**一键下载管理器**，每位用户都可以在自己的电脑上直接从 [PokéAPI](https://github.com/PokeAPI/sprites) / *Pokémon Showdown* 获取全部 **2050 个动画**。

### 第 1 步：在 Obsidian 中安装插件

#### 通过 BRAT（或社区插件目录）
1. 在 Obsidian 中安装社区插件 **BRAT**。
2. 添加测试仓库：`Briec-dev/obsidian-pokemon-typing-pokedex`。
3. 在**设置（`⚙️`）→ 第三方插件**中启用 **Pokémon Typing Pokédex**。

#### 手动安装
1. 从最新的 [GitHub Release](https://github.com/Briec-dev/obsidian-pokemon-typing-pokedex/releases) 下载 3 个文件（`main.js`、`manifest.json`、`styles.css`），或者把本仓库克隆到你的 Obsidian 库的插件文件夹：
   ```bash
   cd /你的库路径/.obsidian/plugins/
   git clone https://github.com/Briec-dev/obsidian-pokemon-typing-pokedex.git pokemon-typing-pokedex
   ```
2. 在 Obsidian 中打开**设置（`⚙️`）→ 第三方插件（Community plugins）**。
3. 刷新插件列表并启用 **Pokémon Typing Pokédex**。

### 第 2 步：在本地下载 2050 个 GIF 动画（三种方式任选其一）

#### 🌟 方式 A — 在 Obsidian 内一键下载 *（推荐）*
1. 打开**图鉴**（左侧边栏的精灵球图标），或进入**设置 → Pokémon Typing Pokédex**。
2. 点击 **`📥 下载 2050 个 GIF`** 按钮。
3. 进度条会自动把 **1025 只普通宝可梦**和 **1025 个闪光版本**下载到插件的 `sprites/` 文件夹。
4. 即使你暂停或关闭了 Obsidian，下载也能从上次中断的位置精确续传！

#### 💻 方式 B — 通过独立的命令行脚本 *（可选）*
如果你的电脑已经安装了 Node.js（v18+），可以运行插件根目录附带的脚本：
```bash
node download-sprites.mjs
```

#### 🌐 方式 C — 自动在线模式（无需下载）
即使不下载离线包，插件也能立刻使用！它会通过互联网，自动从 PokéAPI 官方仓库按需加载精灵图。

---

## ✨ 主要功能

### 1. 🌐 完整的全国图鉴（1025 只宝可梦）
* 覆盖全部 **9 个世代**的宝可梦：
  * **第 1 世代 — 关都**：#001 妙蛙种子 到 #151 梦幻
  * **第 2 世代 — 城都**：#152 菊草叶 到 #251 时拉比
  * **第 3 世代 — 丰缘**：#252 木守宫 到 #386 代欧奇希斯
  * **第 4 世代 — 神奥**：#387 草苗龟 到 #493 阿尔宙斯
  * **第 5 世代 — 合众**：#494 比克提尼 到 #649 盖诺赛克特
  * **第 6 世代 — 卡洛斯**：#650 哈力栗 到 #721 波尔凯尼恩
  * **第 7 世代 — 阿罗拉**：#722 木木枭 到 #809 美录梅塔
  * **第 8 世代 — 伽勒尔**：#810 敲音猴 到 #905 眷恋云
  * **第 9 世代 — 帕底亚**：#906 新叶喵 到 #1025 桃歹郎
* 全部 1025 种宝可梦都配有官方中文名与属性翻译。
<img width="1596" height="874" alt="pokedex-preview" src="https://github.com/user-attachments/assets/f2aa3b53-6dfd-44c4-9d6b-6ab6c93dee8c" />

---

### 2. ⚡ 100% 离线模式与零延迟
* 通过内置按钮下载后，**2050 个动画文件**（1025 个普通 + 1025 个闪光）都会保存在本地 `sprites/` 目录。
* **零延迟**：精灵图直接从硬盘瞬间加载，完全不占用网络。
* **智能回退**：如果本地缺少某个文件，插件会自动改用在线资源，绝不会出现裂图。

---

### 3. 🎯 极简捕获界面（极简 HUD）
* **低调紧凑的设计**：位于屏幕底部，不会打扰你写作。
* **完整动画**：
  1. 宝可梦蹦跳着出现。
  2. 精灵球飞出，在红色光芒中把宝可梦吸入球内。
  3. 落地后摇晃三下（*wiggle-wiggle-wiggle*），中间的按钮同时闪红光。
  4. 胜利的点击，伴随闪烁星光爆发！
* **显示信息**：
  * 正在播放动画的宝可梦和精灵球。
  * 名字和编号（例如：`皮卡丘 #025`）。
  * **并排显示的状态徽章**：
    * **`[N]`**（蓝色）：此前从未捕获过的新宝可梦。
    * **`[S]`**（红色）：异色宝可梦（✨ 闪光，2% 自然概率）。
    * 如果这只宝可梦**既是新宝可梦又是异色**，两个徽章会并排显示：**`[N] [S]`**。
* **快捷入口**：点击小窗的任意位置，立刻打开图鉴。

---

### 4. 📊 完整图鉴与重复捕获管理
可以通过点击**左侧边栏的精灵球**、命令面板（`Ctrl + P`），或捕获 HUD 打开：

#### A. 捕获日志（按时间顺序）
* **完整支持重复捕获**：每次捕获都会在表格中新增一行，哪怕你把同一只宝可梦抓了 10 次。
* **详细的列**：
  * 动画缩略图。
  * 图鉴编号和名字（如适用则带闪光徽章）。
  * 彩色属性徽章（火、水、草、电、龙、妖精、恶……）。
  * 捕获的准确日期和时间。
  * **带直达链接的来源笔记**：点击笔记名称，立刻在 Obsidian 编辑器中打开对应笔记！
  * 每行都有一个垃圾桶按钮，可随时删除该条记录。

#### B. 图鉴网格（1025 只宝可梦）
* 从 #001 到 #1025 按顺序排列的视觉卡片。
* 尚未发现的宝可梦显示为**深色剪影 `???`**。
* 某个物种一旦被捕获过至少一次，**卡片就会点亮并播放动画**。
* **双重计数徽章**：
  * **蓝色徽章（`xN`）**：**普通**版本的捕获次数。
  * **红色徽章（`xN`）**：**闪光 ✨** 版本的捕获次数。
* **按世代筛选**：下拉菜单可以只看某个地区（关都、城都、丰缘、神奥、合众、卡洛斯、阿罗拉、伽勒尔、帕底亚），或显示全部 1025 只宝可梦。
* **自动清空**：点击*图鉴网格*标签页会自动清空搜索栏，显示整个网格。

#### C. 训练家统计
* **总捕获数**：捕获的宝可梦总数（含重复）。
* **不重复种类**：在 1025 个物种中的总体进度（例如：`142 / 1025`）。
* **图鉴完成度**：全国图鉴的完成百分比。
* **闪光宝可梦**：找到的稀有异色宝可梦总数。

---

### 5. ⚙️ 状态栏与设置选项

* **低调的状态栏**：位于窗口底部，格式为 `宝可梦：y/x`（例如：`宝可梦：14/150`）。
* **Obsidian 设置中的选项**：
  * **下载 / 检查 GIF**：一键安装或修复 2050 个本地动画，带进度条。
  * **出现频率**：通过滑块或数字输入框调整所需的字符数（$X$）（20 到 500 以上）。
  * **捕获提示位置**：右下角、底部居中或左下角。
  * **8-bit 音效**：通过 Web Audio API 合成的复古胜利音效（无需任何外部 MP3/WAV 文件）。
  * **测试普通捕获按钮**：立刻模拟一次普通捕获。
  * **数据管理**：重置打字计数器，或清空图鉴历史。

---

## ⌨️ 快捷键与命令面板（`Ctrl + P`）

| 命令 | 作用 |
| :--- | :--- |
| `打开图鉴` | 在新标签页中打开专属的图鉴视图 |
| `下载全部 2050 个宝可梦精灵动画（离线包）` | 把 2050 个 GIF 下载并安装到 `sprites/` |
| `测试一次宝可梦出现` | 触发一次测试用的普通捕获 |

---

## 📁 项目结构

```text
pokemon-typing-pokedex/
├── manifest.json                  # Obsidian 插件元数据
├── versions.json                  # Obsidian 社区目录的版本对应关系
├── main.js                        # 主脚本（逻辑、图鉴、GIF 下载器、1025 只宝可梦）
├── styles.css                     # 样式、精灵球动画与明/暗自适应主题
├── download-sprites.mjs           # 可选的命令行脚本，用 Node.js 下载 2050 个 GIF
├── .github/workflows/release.yml  # 自动发布 GitHub Release（main.js、manifest.json、styles.css）
├── .gitignore                     # 从 GitHub 仓库中排除 sprites/ 和 data.json
├── LICENSE                        # MIT 代码许可与法律声明
└── sprites/                       # （被 Git 忽略——由用户下载时生成）
    ├── 1.gif ... 1025.gif         # 普通精灵图
    └── shiny/
        ├── 1.gif ... 1025.gif     # 闪光精灵图
```

---

## ⚖️ 法律声明与致谢

* **插件源代码**：基于 [MIT](LICENSE) 许可发布。
* **宝可梦知识产权**：*Pokémon*（宝可梦）以及所有生物的名称与形象，均为 **任天堂**、**Creatures Inc.** 和 **GAME FREAK inc.** 的注册商标与版权（1995–2026）。本项目是由粉丝制作的非官方、免费、非营利插件，与任天堂或 The Pokémon Company 没有任何隶属或认可关系。
* **本 GitHub 仓库不托管任何宝可梦图像素材。** 精灵图由最终用户从公开社区仓库 [PokéAPI Sprites](https://github.com/PokeAPI/sprites) 和 [Pokémon Showdown](https://play.pokemonshowdown.com/sprites/) 自行下载。
