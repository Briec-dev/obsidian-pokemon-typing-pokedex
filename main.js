const {
  Plugin,
  PluginSettingTab,
  Setting,
  ItemView,
  WorkspaceLeaf,
  Modal,
  Notice,
  addIcon,
  setIcon,
  requestUrl,
  getLanguage
} = require("obsidian");

const VIEW_TYPE_POKEDEX = "pokemon-pokedex-view";
const TOTAL_POKEMON = 1025;

const POKEBALL_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M 50 10 A 40 40 0 0 1 90 50 L 68 50 A 18 18 0 0 0 50 32 A 18 18 0 0 0 32 50 L 10 50 A 40 40 0 0 1 50 10 Z" fill="#EE1515"/>
  <path d="M 50 90 A 40 40 0 0 1 10 50 L 32 50 A 18 18 0 0 0 50 68 A 18 18 0 0 0 68 50 L 90 50 A 40 40 0 0 1 50 90 Z" fill="#F0F0F0"/>
  <circle cx="50" cy="50" r="14" fill="#222224"/>
  <circle cx="50" cy="50" r="8" fill="#FFFFFF"/>
  <circle cx="50" cy="50" r="40" stroke="#222224" stroke-width="6"/>
  <line x1="10" y1="50" x2="32" y2="50" stroke="#222224" stroke-width="6"/>
  <line x1="68" y1="50" x2="90" y2="50" stroke="#222224" stroke-width="6"/>
</svg>`;

const DEFAULT_SETTINGS = {
  language: "auto",
  charactersPerPokemon: 150,
  showCatchAnimation: true,
  dynamicSpawnAnimation: true,
  use24HourFormat: true,
  allowDeletePokemon: false,
  soundEnabled: false,
  notificationDurationMs: 4000,
  notificationPosition: "pos-bottom-right",
  currentKeystrokeCount: 0,
  totalCharactersTyped: 0,
  shinyRate: 0.02
};

// Database of all 1025 Pokemon (Generations 1 to 9 with French names & types)
const POKEMON_DATABASE = [{"id":1,"name":"Bulbizarre","nameEn":"Bulbasaur","types":["Plante","Poison"],"rarity":"uncommon"},{"id":2,"name":"Herbizarre","nameEn":"Ivysaur","types":["Plante","Poison"],"rarity":"uncommon"},{"id":3,"name":"Florizarre","nameEn":"Venusaur","types":["Plante","Poison"],"rarity":"rare"},{"id":4,"name":"Salamèche","nameEn":"Charmander","types":["Feu"],"rarity":"uncommon"},{"id":5,"name":"Reptincel","nameEn":"Charmeleon","types":["Feu"],"rarity":"uncommon"},{"id":6,"name":"Dracaufeu","nameEn":"Charizard","types":["Feu","Vol"],"rarity":"rare"},{"id":7,"name":"Carapuce","nameEn":"Squirtle","types":["Eau"],"rarity":"uncommon"},{"id":8,"name":"Carabaffe","nameEn":"Wartortle","types":["Eau"],"rarity":"uncommon"},{"id":9,"name":"Tortank","nameEn":"Blastoise","types":["Eau"],"rarity":"rare"},{"id":10,"name":"Chenipan","nameEn":"Caterpie","types":["Insecte"],"rarity":"common"},{"id":11,"name":"Chrysacier","nameEn":"Metapod","types":["Insecte"],"rarity":"uncommon"},{"id":12,"name":"Papilusion","nameEn":"Butterfree","types":["Insecte","Vol"],"rarity":"uncommon"},{"id":13,"name":"Aspicot","nameEn":"Weedle","types":["Insecte","Poison"],"rarity":"common"},{"id":14,"name":"Coconfort","nameEn":"Kakuna","types":["Insecte","Poison"],"rarity":"uncommon"},{"id":15,"name":"Dardargnan","nameEn":"Beedrill","types":["Insecte","Poison"],"rarity":"uncommon"},{"id":16,"name":"Roucool","nameEn":"Pidgey","types":["Normal","Vol"],"rarity":"common"},{"id":17,"name":"Roucoups","nameEn":"Pidgeotto","types":["Normal","Vol"],"rarity":"uncommon"},{"id":18,"name":"Roucarnage","nameEn":"Pidgeot","types":["Normal","Vol"],"rarity":"rare"},{"id":19,"name":"Rattata","nameEn":"Rattata","types":["Normal"],"rarity":"common"},{"id":20,"name":"Rattatac","nameEn":"Raticate","types":["Normal"],"rarity":"uncommon"},{"id":21,"name":"Piafabec","nameEn":"Spearow","types":["Normal","Vol"],"rarity":"common"},{"id":22,"name":"Rapasdepic","nameEn":"Fearow","types":["Normal","Vol"],"rarity":"uncommon"},{"id":23,"name":"Abo","nameEn":"Ekans","types":["Poison"],"rarity":"common"},{"id":24,"name":"Arbok","nameEn":"Arbok","types":["Poison"],"rarity":"uncommon"},{"id":25,"name":"Pikachu","nameEn":"Pikachu","types":["Électrik"],"rarity":"common"},{"id":26,"name":"Raichu","nameEn":"Raichu","types":["Électrik"],"rarity":"uncommon"},{"id":27,"name":"Sabelette","nameEn":"Sandshrew","types":["Sol"],"rarity":"common"},{"id":28,"name":"Sablaireau","nameEn":"Sandslash","types":["Sol"],"rarity":"uncommon"},{"id":29,"name":"Nidoran♀","nameEn":"Nidoran♀","types":["Poison"],"rarity":"common"},{"id":30,"name":"Nidorina","nameEn":"Nidorina","types":["Poison"],"rarity":"uncommon"},{"id":31,"name":"Nidoqueen","nameEn":"Nidoqueen","types":["Poison","Sol"],"rarity":"rare"},{"id":32,"name":"Nidoran♂","nameEn":"Nidoran♂","types":["Poison"],"rarity":"common"},{"id":33,"name":"Nidorino","nameEn":"Nidorino","types":["Poison"],"rarity":"uncommon"},{"id":34,"name":"Nidoking","nameEn":"Nidoking","types":["Poison","Sol"],"rarity":"rare"},{"id":35,"name":"Mélofée","nameEn":"Clefairy","types":["Fée"],"rarity":"common"},{"id":36,"name":"Mélodelfe","nameEn":"Clefable","types":["Fée"],"rarity":"uncommon"},{"id":37,"name":"Goupix","nameEn":"Vulpix","types":["Feu"],"rarity":"common"},{"id":38,"name":"Feunard","nameEn":"Ninetales","types":["Feu"],"rarity":"uncommon"},{"id":39,"name":"Rondoudou","nameEn":"Jigglypuff","types":["Normal","Fée"],"rarity":"common"},{"id":40,"name":"Grodoudou","nameEn":"Wigglytuff","types":["Normal","Fée"],"rarity":"uncommon"},{"id":41,"name":"Nosferapti","nameEn":"Zubat","types":["Poison","Vol"],"rarity":"common"},{"id":42,"name":"Nosferalto","nameEn":"Golbat","types":["Poison","Vol"],"rarity":"uncommon"},{"id":43,"name":"Mystherbe","nameEn":"Oddish","types":["Plante","Poison"],"rarity":"common"},{"id":44,"name":"Ortide","nameEn":"Gloom","types":["Plante","Poison"],"rarity":"uncommon"},{"id":45,"name":"Rafflesia","nameEn":"Vileplume","types":["Plante","Poison"],"rarity":"rare"},{"id":46,"name":"Paras","nameEn":"Paras","types":["Insecte","Plante"],"rarity":"common"},{"id":47,"name":"Parasect","nameEn":"Parasect","types":["Insecte","Plante"],"rarity":"uncommon"},{"id":48,"name":"Mimitoss","nameEn":"Venonat","types":["Insecte","Poison"],"rarity":"common"},{"id":49,"name":"Aéromite","nameEn":"Venomoth","types":["Insecte","Poison"],"rarity":"uncommon"},{"id":50,"name":"Taupiqueur","nameEn":"Diglett","types":["Sol"],"rarity":"common"},{"id":51,"name":"Triopikeur","nameEn":"Dugtrio","types":["Sol"],"rarity":"uncommon"},{"id":52,"name":"Miaouss","nameEn":"Meowth","types":["Normal"],"rarity":"common"},{"id":53,"name":"Persian","nameEn":"Persian","types":["Normal"],"rarity":"uncommon"},{"id":54,"name":"Psykokwak","nameEn":"Psyduck","types":["Eau"],"rarity":"common"},{"id":55,"name":"Akwakwak","nameEn":"Golduck","types":["Eau"],"rarity":"uncommon"},{"id":56,"name":"Férosinge","nameEn":"Mankey","types":["Combat"],"rarity":"common"},{"id":57,"name":"Colossinge","nameEn":"Primeape","types":["Combat"],"rarity":"uncommon"},{"id":58,"name":"Caninos","nameEn":"Growlithe","types":["Feu"],"rarity":"common"},{"id":59,"name":"Arcanin","nameEn":"Arcanine","types":["Feu"],"rarity":"rare"},{"id":60,"name":"Ptitard","nameEn":"Poliwag","types":["Eau"],"rarity":"common"},{"id":61,"name":"Têtarte","nameEn":"Poliwhirl","types":["Eau"],"rarity":"uncommon"},{"id":62,"name":"Tartard","nameEn":"Poliwrath","types":["Eau","Combat"],"rarity":"uncommon"},{"id":63,"name":"Abra","nameEn":"Abra","types":["Psy"],"rarity":"common"},{"id":64,"name":"Kadabra","nameEn":"Kadabra","types":["Psy"],"rarity":"uncommon"},{"id":65,"name":"Alakazam","nameEn":"Alakazam","types":["Psy"],"rarity":"rare"},{"id":66,"name":"Machoc","nameEn":"Machop","types":["Combat"],"rarity":"common"},{"id":67,"name":"Machopeur","nameEn":"Machoke","types":["Combat"],"rarity":"uncommon"},{"id":68,"name":"Mackogneur","nameEn":"Machamp","types":["Combat"],"rarity":"rare"},{"id":69,"name":"Chétiflor","nameEn":"Bellsprout","types":["Plante","Poison"],"rarity":"common"},{"id":70,"name":"Boustiflor","nameEn":"Weepinbell","types":["Plante","Poison"],"rarity":"uncommon"},{"id":71,"name":"Empiflor","nameEn":"Victreebel","types":["Plante","Poison"],"rarity":"rare"},{"id":72,"name":"Tentacool","nameEn":"Tentacool","types":["Eau","Poison"],"rarity":"common"},{"id":73,"name":"Tentacruel","nameEn":"Tentacruel","types":["Eau","Poison"],"rarity":"common"},{"id":74,"name":"Racaillou","nameEn":"Geodude","types":["Roche","Sol"],"rarity":"common"},{"id":75,"name":"Gravalanch","nameEn":"Graveler","types":["Roche","Sol"],"rarity":"uncommon"},{"id":76,"name":"Grolem","nameEn":"Golem","types":["Roche","Sol"],"rarity":"rare"},{"id":77,"name":"Ponyta","nameEn":"Ponyta","types":["Feu"],"rarity":"common"},{"id":78,"name":"Galopa","nameEn":"Rapidash","types":["Feu"],"rarity":"uncommon"},{"id":79,"name":"Ramoloss","nameEn":"Slowpoke","types":["Eau","Psy"],"rarity":"common"},{"id":80,"name":"Flagadoss","nameEn":"Slowbro","types":["Eau","Psy"],"rarity":"uncommon"},{"id":81,"name":"Magnéti","nameEn":"Magnemite","types":["Électrik","Acier"],"rarity":"common"},{"id":82,"name":"Magnéton","nameEn":"Magneton","types":["Électrik","Acier"],"rarity":"uncommon"},{"id":83,"name":"Canarticho","nameEn":"Farfetch'd","types":["Normal","Vol"],"rarity":"common"},{"id":84,"name":"Doduo","nameEn":"Doduo","types":["Normal","Vol"],"rarity":"common"},{"id":85,"name":"Dodrio","nameEn":"Dodrio","types":["Normal","Vol"],"rarity":"uncommon"},{"id":86,"name":"Otaria","nameEn":"Seel","types":["Eau"],"rarity":"common"},{"id":87,"name":"Lamantine","nameEn":"Dewgong","types":["Eau","Glace"],"rarity":"uncommon"},{"id":88,"name":"Tadmorv","nameEn":"Grimer","types":["Poison"],"rarity":"common"},{"id":89,"name":"Grotadmorv","nameEn":"Muk","types":["Poison"],"rarity":"uncommon"},{"id":90,"name":"Kokiyas","nameEn":"Shellder","types":["Eau"],"rarity":"uncommon"},{"id":91,"name":"Crustabri","nameEn":"Cloyster","types":["Eau","Glace"],"rarity":"uncommon"},{"id":92,"name":"Fantominus","nameEn":"Gastly","types":["Spectre","Poison"],"rarity":"common"},{"id":93,"name":"Spectrum","nameEn":"Haunter","types":["Spectre","Poison"],"rarity":"uncommon"},{"id":94,"name":"Ectoplasma","nameEn":"Gengar","types":["Spectre","Poison"],"rarity":"rare"},{"id":95,"name":"Onix","nameEn":"Onix","types":["Roche","Sol"],"rarity":"common"},{"id":96,"name":"Soporifik","nameEn":"Drowzee","types":["Psy"],"rarity":"common"},{"id":97,"name":"Hypnomade","nameEn":"Hypno","types":["Psy"],"rarity":"uncommon"},{"id":98,"name":"Krabby","nameEn":"Krabby","types":["Eau"],"rarity":"common"},{"id":99,"name":"Krabboss","nameEn":"Kingler","types":["Eau"],"rarity":"uncommon"},{"id":100,"name":"Voltorbe","nameEn":"Voltorb","types":["Électrik"],"rarity":"common"},{"id":101,"name":"Électrode","nameEn":"Electrode","types":["Électrik"],"rarity":"uncommon"},{"id":102,"name":"Noeunoeuf","nameEn":"Exeggcute","types":["Plante","Psy"],"rarity":"common"},{"id":103,"name":"Noadkoko","nameEn":"Exeggutor","types":["Plante","Psy"],"rarity":"rare"},{"id":104,"name":"Osselait","nameEn":"Cubone","types":["Sol"],"rarity":"common"},{"id":105,"name":"Ossatueur","nameEn":"Marowak","types":["Sol"],"rarity":"uncommon"},{"id":106,"name":"Kicklee","nameEn":"Hitmonlee","types":["Combat"],"rarity":"uncommon"},{"id":107,"name":"Tygnon","nameEn":"Hitmonchan","types":["Combat"],"rarity":"uncommon"},{"id":108,"name":"Excelangue","nameEn":"Lickitung","types":["Normal"],"rarity":"common"},{"id":109,"name":"Smogo","nameEn":"Koffing","types":["Poison"],"rarity":"uncommon"},{"id":110,"name":"Smogogo","nameEn":"Weezing","types":["Poison"],"rarity":"uncommon"},{"id":111,"name":"Rhinocorne","nameEn":"Rhyhorn","types":["Sol","Roche"],"rarity":"common"},{"id":112,"name":"Rhinoféros","nameEn":"Rhydon","types":["Sol","Roche"],"rarity":"uncommon"},{"id":113,"name":"Leveinard","nameEn":"Chansey","types":["Normal"],"rarity":"rare"},{"id":114,"name":"Saquedeneu","nameEn":"Tangela","types":["Plante"],"rarity":"common"},{"id":115,"name":"Kangourex","nameEn":"Kangaskhan","types":["Normal"],"rarity":"rare"},{"id":116,"name":"Hypotrempe","nameEn":"Horsea","types":["Eau"],"rarity":"common"},{"id":117,"name":"Hypocéan","nameEn":"Seadra","types":["Eau"],"rarity":"uncommon"},{"id":118,"name":"Poissirène","nameEn":"Goldeen","types":["Eau"],"rarity":"common"},{"id":119,"name":"Poissoroy","nameEn":"Seaking","types":["Eau"],"rarity":"uncommon"},{"id":120,"name":"Stari","nameEn":"Staryu","types":["Eau"],"rarity":"common"},{"id":121,"name":"Staross","nameEn":"Starmie","types":["Eau","Psy"],"rarity":"uncommon"},{"id":122,"name":"M. Mime","nameEn":"Mr. Mime","types":["Psy","Fée"],"rarity":"common"},{"id":123,"name":"Insécateur","nameEn":"Scyther","types":["Insecte","Vol"],"rarity":"common"},{"id":124,"name":"Lippoutou","nameEn":"Jynx","types":["Glace","Psy"],"rarity":"uncommon"},{"id":125,"name":"Élektek","nameEn":"Electabuzz","types":["Électrik"],"rarity":"uncommon"},{"id":126,"name":"Magmar","nameEn":"Magmar","types":["Feu"],"rarity":"uncommon"},{"id":127,"name":"Scarabrute","nameEn":"Pinsir","types":["Insecte"],"rarity":"common"},{"id":128,"name":"Tauros","nameEn":"Tauros","types":["Normal"],"rarity":"common"},{"id":129,"name":"Magicarpe","nameEn":"Magikarp","types":["Eau"],"rarity":"common"},{"id":130,"name":"Léviator","nameEn":"Gyarados","types":["Eau","Vol"],"rarity":"rare"},{"id":131,"name":"Lokhlass","nameEn":"Lapras","types":["Eau","Glace"],"rarity":"rare"},{"id":132,"name":"Métamorph","nameEn":"Ditto","types":["Normal"],"rarity":"rare"},{"id":133,"name":"Évoli","nameEn":"Eevee","types":["Normal"],"rarity":"common"},{"id":134,"name":"Aquali","nameEn":"Vaporeon","types":["Eau"],"rarity":"uncommon"},{"id":135,"name":"Voltali","nameEn":"Jolteon","types":["Électrik"],"rarity":"uncommon"},{"id":136,"name":"Pyroli","nameEn":"Flareon","types":["Feu"],"rarity":"uncommon"},{"id":137,"name":"Porygon","nameEn":"Porygon","types":["Normal"],"rarity":"uncommon"},{"id":138,"name":"Amonita","nameEn":"Omanyte","types":["Roche","Eau"],"rarity":"rare"},{"id":139,"name":"Amonistar","nameEn":"Omastar","types":["Roche","Eau"],"rarity":"rare"},{"id":140,"name":"Kabuto","nameEn":"Kabuto","types":["Roche","Eau"],"rarity":"rare"},{"id":141,"name":"Kabutops","nameEn":"Kabutops","types":["Roche","Eau"],"rarity":"rare"},{"id":142,"name":"Ptéra","nameEn":"Aerodactyl","types":["Roche","Vol"],"rarity":"rare"},{"id":143,"name":"Ronflex","nameEn":"Snorlax","types":["Normal"],"rarity":"rare"},{"id":144,"name":"Artikodin","nameEn":"Articuno","types":["Glace","Vol"],"rarity":"legendary"},{"id":145,"name":"Électhor","nameEn":"Zapdos","types":["Électrik","Vol"],"rarity":"legendary"},{"id":146,"name":"Sulfura","nameEn":"Moltres","types":["Feu","Vol"],"rarity":"legendary"},{"id":147,"name":"Minidraco","nameEn":"Dratini","types":["Dragon"],"rarity":"epic"},{"id":148,"name":"Draco","nameEn":"Dragonair","types":["Dragon"],"rarity":"epic"},{"id":149,"name":"Dracolosse","nameEn":"Dragonite","types":["Dragon","Vol"],"rarity":"epic"},{"id":150,"name":"Mewtwo","nameEn":"Mewtwo","types":["Psy"],"rarity":"legendary"},{"id":151,"name":"Mew","nameEn":"Mew","types":["Psy"],"rarity":"legendary"},{"id":152,"name":"Germignon","nameEn":"Chikorita","types":["Plante"],"rarity":"uncommon"},{"id":153,"name":"Macronium","nameEn":"Bayleef","types":["Plante"],"rarity":"uncommon"},{"id":154,"name":"Méganium","nameEn":"Meganium","types":["Plante"],"rarity":"rare"},{"id":155,"name":"Héricendre","nameEn":"Cyndaquil","types":["Feu"],"rarity":"uncommon"},{"id":156,"name":"Feurisson","nameEn":"Quilava","types":["Feu"],"rarity":"uncommon"},{"id":157,"name":"Typhlosion","nameEn":"Typhlosion","types":["Feu"],"rarity":"rare"},{"id":158,"name":"Kaiminus","nameEn":"Totodile","types":["Eau"],"rarity":"uncommon"},{"id":159,"name":"Crocrodil","nameEn":"Croconaw","types":["Eau"],"rarity":"uncommon"},{"id":160,"name":"Aligatueur","nameEn":"Feraligatr","types":["Eau"],"rarity":"rare"},{"id":161,"name":"Fouinette","nameEn":"Sentret","types":["Normal"],"rarity":"common"},{"id":162,"name":"Fouinar","nameEn":"Furret","types":["Normal"],"rarity":"uncommon"},{"id":163,"name":"Hoothoot","nameEn":"Hoothoot","types":["Normal","Vol"],"rarity":"common"},{"id":164,"name":"Noarfang","nameEn":"Noctowl","types":["Normal","Vol"],"rarity":"uncommon"},{"id":165,"name":"Coxy","nameEn":"Ledyba","types":["Insecte","Vol"],"rarity":"common"},{"id":166,"name":"Coxyclaque","nameEn":"Ledian","types":["Insecte","Vol"],"rarity":"uncommon"},{"id":167,"name":"Mimigal","nameEn":"Spinarak","types":["Insecte","Poison"],"rarity":"common"},{"id":168,"name":"Migalos","nameEn":"Ariados","types":["Insecte","Poison"],"rarity":"uncommon"},{"id":169,"name":"Nostenfer","nameEn":"Crobat","types":["Poison","Vol"],"rarity":"rare"},{"id":170,"name":"Loupio","nameEn":"Chinchou","types":["Eau","Électrik"],"rarity":"common"},{"id":171,"name":"Lanturn","nameEn":"Lanturn","types":["Eau","Électrik"],"rarity":"uncommon"},{"id":172,"name":"Pichu","nameEn":"Pichu","types":["Électrik"],"rarity":"common"},{"id":173,"name":"Mélo","nameEn":"Cleffa","types":["Fée"],"rarity":"common"},{"id":174,"name":"Toudoudou","nameEn":"Igglybuff","types":["Normal","Fée"],"rarity":"common"},{"id":175,"name":"Togepi","nameEn":"Togepi","types":["Fée"],"rarity":"common"},{"id":176,"name":"Togetic","nameEn":"Togetic","types":["Fée","Vol"],"rarity":"uncommon"},{"id":177,"name":"Natu","nameEn":"Natu","types":["Psy","Vol"],"rarity":"common"},{"id":178,"name":"Xatu","nameEn":"Xatu","types":["Psy","Vol"],"rarity":"uncommon"},{"id":179,"name":"Wattouat","nameEn":"Mareep","types":["Électrik"],"rarity":"common"},{"id":180,"name":"Lainergie","nameEn":"Flaaffy","types":["Électrik"],"rarity":"uncommon"},{"id":181,"name":"Pharamp","nameEn":"Ampharos","types":["Électrik"],"rarity":"rare"},{"id":182,"name":"Joliflor","nameEn":"Bellossom","types":["Plante"],"rarity":"rare"},{"id":183,"name":"Marill","nameEn":"Marill","types":["Eau","Fée"],"rarity":"common"},{"id":184,"name":"Azumarill","nameEn":"Azumarill","types":["Eau","Fée"],"rarity":"uncommon"},{"id":185,"name":"Simularbre","nameEn":"Sudowoodo","types":["Roche"],"rarity":"uncommon"},{"id":186,"name":"Tarpaud","nameEn":"Politoed","types":["Eau"],"rarity":"rare"},{"id":187,"name":"Granivol","nameEn":"Hoppip","types":["Plante","Vol"],"rarity":"common"},{"id":188,"name":"Floravol","nameEn":"Skiploom","types":["Plante","Vol"],"rarity":"uncommon"},{"id":189,"name":"Cotovol","nameEn":"Jumpluff","types":["Plante","Vol"],"rarity":"rare"},{"id":190,"name":"Capumain","nameEn":"Aipom","types":["Normal"],"rarity":"common"},{"id":191,"name":"Tournegrin","nameEn":"Sunkern","types":["Plante"],"rarity":"common"},{"id":192,"name":"Héliatronc","nameEn":"Sunflora","types":["Plante"],"rarity":"uncommon"},{"id":193,"name":"Yanma","nameEn":"Yanma","types":["Insecte","Vol"],"rarity":"common"},{"id":194,"name":"Axoloto","nameEn":"Wooper","types":["Eau","Sol"],"rarity":"common"},{"id":195,"name":"Maraiste","nameEn":"Quagsire","types":["Eau","Sol"],"rarity":"uncommon"},{"id":196,"name":"Mentali","nameEn":"Espeon","types":["Psy"],"rarity":"uncommon"},{"id":197,"name":"Noctali","nameEn":"Umbreon","types":["Ténèbres"],"rarity":"uncommon"},{"id":198,"name":"Cornèbre","nameEn":"Murkrow","types":["Ténèbres","Vol"],"rarity":"common"},{"id":199,"name":"Roigada","nameEn":"Slowking","types":["Eau","Psy"],"rarity":"rare"},{"id":200,"name":"Feuforêve","nameEn":"Misdreavus","types":["Spectre"],"rarity":"uncommon"},{"id":201,"name":"Zarbi","nameEn":"Unown","types":["Psy"],"rarity":"common"},{"id":202,"name":"Qulbutoké","nameEn":"Wobbuffet","types":["Psy"],"rarity":"common"},{"id":203,"name":"Girafarig","nameEn":"Girafarig","types":["Normal","Psy"],"rarity":"uncommon"},{"id":204,"name":"Pomdepik","nameEn":"Pineco","types":["Insecte"],"rarity":"common"},{"id":205,"name":"Foretress","nameEn":"Forretress","types":["Insecte","Acier"],"rarity":"uncommon"},{"id":206,"name":"Insolourdo","nameEn":"Dunsparce","types":["Normal"],"rarity":"common"},{"id":207,"name":"Scorplane","nameEn":"Gligar","types":["Sol","Vol"],"rarity":"uncommon"},{"id":208,"name":"Steelix","nameEn":"Steelix","types":["Acier","Sol"],"rarity":"rare"},{"id":209,"name":"Snubbull","nameEn":"Snubbull","types":["Fée"],"rarity":"common"},{"id":210,"name":"Granbull","nameEn":"Granbull","types":["Fée"],"rarity":"uncommon"},{"id":211,"name":"Qwilfish","nameEn":"Qwilfish","types":["Eau","Poison"],"rarity":"uncommon"},{"id":212,"name":"Cizayox","nameEn":"Scizor","types":["Insecte","Acier"],"rarity":"rare"},{"id":213,"name":"Caratroc","nameEn":"Shuckle","types":["Insecte","Roche"],"rarity":"common"},{"id":214,"name":"Scarhino","nameEn":"Heracross","types":["Insecte","Combat"],"rarity":"rare"},{"id":215,"name":"Farfuret","nameEn":"Sneasel","types":["Ténèbres","Glace"],"rarity":"common"},{"id":216,"name":"Teddiursa","nameEn":"Teddiursa","types":["Normal"],"rarity":"common"},{"id":217,"name":"Ursaring","nameEn":"Ursaring","types":["Normal"],"rarity":"uncommon"},{"id":218,"name":"Limagma","nameEn":"Slugma","types":["Feu"],"rarity":"common"},{"id":219,"name":"Volcaropod","nameEn":"Magcargo","types":["Feu","Roche"],"rarity":"uncommon"},{"id":220,"name":"Marcacrin","nameEn":"Swinub","types":["Glace","Sol"],"rarity":"common"},{"id":221,"name":"Cochignon","nameEn":"Piloswine","types":["Glace","Sol"],"rarity":"uncommon"},{"id":222,"name":"Corayon","nameEn":"Corsola","types":["Eau","Roche"],"rarity":"uncommon"},{"id":223,"name":"Rémoraid","nameEn":"Remoraid","types":["Eau"],"rarity":"common"},{"id":224,"name":"Octillery","nameEn":"Octillery","types":["Eau"],"rarity":"uncommon"},{"id":225,"name":"Cadoizo","nameEn":"Delibird","types":["Glace","Vol"],"rarity":"common"},{"id":226,"name":"Démanta","nameEn":"Mantine","types":["Eau","Vol"],"rarity":"common"},{"id":227,"name":"Airmure","nameEn":"Skarmory","types":["Acier","Vol"],"rarity":"rare"},{"id":228,"name":"Malosse","nameEn":"Houndour","types":["Ténèbres","Feu"],"rarity":"common"},{"id":229,"name":"Démolosse","nameEn":"Houndoom","types":["Ténèbres","Feu"],"rarity":"rare"},{"id":230,"name":"Hyporoi","nameEn":"Kingdra","types":["Eau","Dragon"],"rarity":"rare"},{"id":231,"name":"Phanpy","nameEn":"Phanpy","types":["Sol"],"rarity":"common"},{"id":232,"name":"Donphan","nameEn":"Donphan","types":["Sol"],"rarity":"rare"},{"id":233,"name":"Porygon2","nameEn":"Porygon2","types":["Normal"],"rarity":"uncommon"},{"id":234,"name":"Cerfrousse","nameEn":"Stantler","types":["Normal"],"rarity":"uncommon"},{"id":235,"name":"Queulorior","nameEn":"Smeargle","types":["Normal"],"rarity":"uncommon"},{"id":236,"name":"Debugant","nameEn":"Tyrogue","types":["Combat"],"rarity":"common"},{"id":237,"name":"Kapoera","nameEn":"Hitmontop","types":["Combat"],"rarity":"rare"},{"id":238,"name":"Lippouti","nameEn":"Smoochum","types":["Glace","Psy"],"rarity":"common"},{"id":239,"name":"Élekid","nameEn":"Elekid","types":["Électrik"],"rarity":"common"},{"id":240,"name":"Magby","nameEn":"Magby","types":["Feu"],"rarity":"common"},{"id":241,"name":"Écrémeuh","nameEn":"Miltank","types":["Normal"],"rarity":"uncommon"},{"id":242,"name":"Leuphorie","nameEn":"Blissey","types":["Normal"],"rarity":"rare"},{"id":243,"name":"Raikou","nameEn":"Raikou","types":["Électrik"],"rarity":"legendary"},{"id":244,"name":"Entei","nameEn":"Entei","types":["Feu"],"rarity":"legendary"},{"id":245,"name":"Suicune","nameEn":"Suicune","types":["Eau"],"rarity":"legendary"},{"id":246,"name":"Embrylex","nameEn":"Larvitar","types":["Roche","Sol"],"rarity":"epic"},{"id":247,"name":"Ymphect","nameEn":"Pupitar","types":["Roche","Sol"],"rarity":"epic"},{"id":248,"name":"Tyranocif","nameEn":"Tyranitar","types":["Roche","Ténèbres"],"rarity":"epic"},{"id":249,"name":"Lugia","nameEn":"Lugia","types":["Psy","Vol"],"rarity":"legendary"},{"id":250,"name":"Ho-Oh","nameEn":"Ho-Oh","types":["Feu","Vol"],"rarity":"legendary"},{"id":251,"name":"Celebi","nameEn":"Celebi","types":["Psy","Plante"],"rarity":"legendary"},{"id":252,"name":"Arcko","nameEn":"Treecko","types":["Plante"],"rarity":"uncommon"},{"id":253,"name":"Massko","nameEn":"Grovyle","types":["Plante"],"rarity":"uncommon"},{"id":254,"name":"Jungko","nameEn":"Sceptile","types":["Plante"],"rarity":"rare"},{"id":255,"name":"Poussifeu","nameEn":"Torchic","types":["Feu"],"rarity":"uncommon"},{"id":256,"name":"Galifeu","nameEn":"Combusken","types":["Feu","Combat"],"rarity":"uncommon"},{"id":257,"name":"Braségali","nameEn":"Blaziken","types":["Feu","Combat"],"rarity":"rare"},{"id":258,"name":"Gobou","nameEn":"Mudkip","types":["Eau"],"rarity":"uncommon"},{"id":259,"name":"Flobio","nameEn":"Marshtomp","types":["Eau","Sol"],"rarity":"uncommon"},{"id":260,"name":"Laggron","nameEn":"Swampert","types":["Eau","Sol"],"rarity":"rare"},{"id":261,"name":"Medhyèna","nameEn":"Poochyena","types":["Ténèbres"],"rarity":"common"},{"id":262,"name":"Grahyèna","nameEn":"Mightyena","types":["Ténèbres"],"rarity":"uncommon"},{"id":263,"name":"Zigzaton","nameEn":"Zigzagoon","types":["Normal"],"rarity":"common"},{"id":264,"name":"Linéon","nameEn":"Linoone","types":["Normal"],"rarity":"uncommon"},{"id":265,"name":"Chenipotte","nameEn":"Wurmple","types":["Insecte"],"rarity":"common"},{"id":266,"name":"Armulys","nameEn":"Silcoon","types":["Insecte"],"rarity":"uncommon"},{"id":267,"name":"Charmillon","nameEn":"Beautifly","types":["Insecte","Vol"],"rarity":"rare"},{"id":268,"name":"Blindalys","nameEn":"Cascoon","types":["Insecte"],"rarity":"uncommon"},{"id":269,"name":"Papinox","nameEn":"Dustox","types":["Insecte","Poison"],"rarity":"rare"},{"id":270,"name":"Nénupiot","nameEn":"Lotad","types":["Eau","Plante"],"rarity":"common"},{"id":271,"name":"Lombre","nameEn":"Lombre","types":["Eau","Plante"],"rarity":"uncommon"},{"id":272,"name":"Ludicolo","nameEn":"Ludicolo","types":["Eau","Plante"],"rarity":"rare"},{"id":273,"name":"Grainipiot","nameEn":"Seedot","types":["Plante"],"rarity":"common"},{"id":274,"name":"Pifeuil","nameEn":"Nuzleaf","types":["Plante","Ténèbres"],"rarity":"uncommon"},{"id":275,"name":"Tengalice","nameEn":"Shiftry","types":["Plante","Ténèbres"],"rarity":"rare"},{"id":276,"name":"Nirondelle","nameEn":"Taillow","types":["Normal","Vol"],"rarity":"common"},{"id":277,"name":"Hélédelle","nameEn":"Swellow","types":["Normal","Vol"],"rarity":"uncommon"},{"id":278,"name":"Goélise","nameEn":"Wingull","types":["Eau","Vol"],"rarity":"common"},{"id":279,"name":"Bekipan","nameEn":"Pelipper","types":["Eau","Vol"],"rarity":"uncommon"},{"id":280,"name":"Tarsal","nameEn":"Ralts","types":["Psy","Fée"],"rarity":"common"},{"id":281,"name":"Kirlia","nameEn":"Kirlia","types":["Psy","Fée"],"rarity":"uncommon"},{"id":282,"name":"Gardevoir","nameEn":"Gardevoir","types":["Psy","Fée"],"rarity":"rare"},{"id":283,"name":"Arakdo","nameEn":"Surskit","types":["Insecte","Eau"],"rarity":"common"},{"id":284,"name":"Maskadra","nameEn":"Masquerain","types":["Insecte","Vol"],"rarity":"uncommon"},{"id":285,"name":"Balignon","nameEn":"Shroomish","types":["Plante"],"rarity":"common"},{"id":286,"name":"Chapignon","nameEn":"Breloom","types":["Plante","Combat"],"rarity":"uncommon"},{"id":287,"name":"Parecool","nameEn":"Slakoth","types":["Normal"],"rarity":"common"},{"id":288,"name":"Vigoroth","nameEn":"Vigoroth","types":["Normal"],"rarity":"uncommon"},{"id":289,"name":"Monaflèmit","nameEn":"Slaking","types":["Normal"],"rarity":"rare"},{"id":290,"name":"Ningale","nameEn":"Nincada","types":["Insecte","Sol"],"rarity":"common"},{"id":291,"name":"Ninjask","nameEn":"Ninjask","types":["Insecte","Vol"],"rarity":"uncommon"},{"id":292,"name":"Munja","nameEn":"Shedinja","types":["Insecte","Spectre"],"rarity":"uncommon"},{"id":293,"name":"Chuchmur","nameEn":"Whismur","types":["Normal"],"rarity":"uncommon"},{"id":294,"name":"Ramboum","nameEn":"Loudred","types":["Normal"],"rarity":"rare"},{"id":295,"name":"Brouhabam","nameEn":"Exploud","types":["Normal"],"rarity":"uncommon"},{"id":296,"name":"Makuhita","nameEn":"Makuhita","types":["Combat"],"rarity":"common"},{"id":297,"name":"Hariyama","nameEn":"Hariyama","types":["Combat"],"rarity":"uncommon"},{"id":298,"name":"Azurill","nameEn":"Azurill","types":["Normal","Fée"],"rarity":"common"},{"id":299,"name":"Tarinor","nameEn":"Nosepass","types":["Roche"],"rarity":"common"},{"id":300,"name":"Skitty","nameEn":"Skitty","types":["Normal"],"rarity":"common"},{"id":301,"name":"Delcatty","nameEn":"Delcatty","types":["Normal"],"rarity":"uncommon"},{"id":302,"name":"Ténéfix","nameEn":"Sableye","types":["Ténèbres","Spectre"],"rarity":"common"},{"id":303,"name":"Mysdibule","nameEn":"Mawile","types":["Acier","Fée"],"rarity":"common"},{"id":304,"name":"Galekid","nameEn":"Aron","types":["Acier","Roche"],"rarity":"common"},{"id":305,"name":"Galegon","nameEn":"Lairon","types":["Acier","Roche"],"rarity":"uncommon"},{"id":306,"name":"Galeking","nameEn":"Aggron","types":["Acier","Roche"],"rarity":"rare"},{"id":307,"name":"Méditikka","nameEn":"Meditite","types":["Combat","Psy"],"rarity":"common"},{"id":308,"name":"Charmina","nameEn":"Medicham","types":["Combat","Psy"],"rarity":"uncommon"},{"id":309,"name":"Dynavolt","nameEn":"Electrike","types":["Électrik"],"rarity":"common"},{"id":310,"name":"Élecsprint","nameEn":"Manectric","types":["Électrik"],"rarity":"uncommon"},{"id":311,"name":"Posipi","nameEn":"Plusle","types":["Électrik"],"rarity":"common"},{"id":312,"name":"Négapi","nameEn":"Minun","types":["Électrik"],"rarity":"common"},{"id":313,"name":"Muciole","nameEn":"Volbeat","types":["Insecte"],"rarity":"common"},{"id":314,"name":"Lumivole","nameEn":"Illumise","types":["Insecte"],"rarity":"common"},{"id":315,"name":"Rosélia","nameEn":"Roselia","types":["Plante","Poison"],"rarity":"common"},{"id":316,"name":"Gloupti","nameEn":"Gulpin","types":["Poison"],"rarity":"common"},{"id":317,"name":"Avaltout","nameEn":"Swalot","types":["Poison"],"rarity":"uncommon"},{"id":318,"name":"Carvanha","nameEn":"Carvanha","types":["Eau","Ténèbres"],"rarity":"common"},{"id":319,"name":"Sharpedo","nameEn":"Sharpedo","types":["Eau","Ténèbres"],"rarity":"uncommon"},{"id":320,"name":"Wailmer","nameEn":"Wailmer","types":["Eau"],"rarity":"common"},{"id":321,"name":"Wailord","nameEn":"Wailord","types":["Eau"],"rarity":"uncommon"},{"id":322,"name":"Chamallot","nameEn":"Numel","types":["Feu","Sol"],"rarity":"common"},{"id":323,"name":"Camérupt","nameEn":"Camerupt","types":["Feu","Sol"],"rarity":"uncommon"},{"id":324,"name":"Chartor","nameEn":"Torkoal","types":["Feu"],"rarity":"common"},{"id":325,"name":"Spoink","nameEn":"Spoink","types":["Psy"],"rarity":"common"},{"id":326,"name":"Groret","nameEn":"Grumpig","types":["Psy"],"rarity":"uncommon"},{"id":327,"name":"Spinda","nameEn":"Spinda","types":["Normal"],"rarity":"common"},{"id":328,"name":"Kraknoix","nameEn":"Trapinch","types":["Sol"],"rarity":"common"},{"id":329,"name":"Vibraninf","nameEn":"Vibrava","types":["Sol","Dragon"],"rarity":"uncommon"},{"id":330,"name":"Libégon","nameEn":"Flygon","types":["Sol","Dragon"],"rarity":"rare"},{"id":331,"name":"Cacnea","nameEn":"Cacnea","types":["Plante"],"rarity":"common"},{"id":332,"name":"Cacturne","nameEn":"Cacturne","types":["Plante","Ténèbres"],"rarity":"uncommon"},{"id":333,"name":"Tylton","nameEn":"Swablu","types":["Normal","Vol"],"rarity":"common"},{"id":334,"name":"Altaria","nameEn":"Altaria","types":["Dragon","Vol"],"rarity":"rare"},{"id":335,"name":"Mangriff","nameEn":"Zangoose","types":["Normal"],"rarity":"common"},{"id":336,"name":"Séviper","nameEn":"Seviper","types":["Poison"],"rarity":"common"},{"id":337,"name":"Séléroc","nameEn":"Lunatone","types":["Roche","Psy"],"rarity":"common"},{"id":338,"name":"Solaroc","nameEn":"Solrock","types":["Roche","Psy"],"rarity":"common"},{"id":339,"name":"Barloche","nameEn":"Barboach","types":["Eau","Sol"],"rarity":"common"},{"id":340,"name":"Barbicha","nameEn":"Whiscash","types":["Eau","Sol"],"rarity":"uncommon"},{"id":341,"name":"Écrapince","nameEn":"Corphish","types":["Eau"],"rarity":"common"},{"id":342,"name":"Colhomard","nameEn":"Crawdaunt","types":["Eau","Ténèbres"],"rarity":"uncommon"},{"id":343,"name":"Balbuto","nameEn":"Baltoy","types":["Sol","Psy"],"rarity":"common"},{"id":344,"name":"Kaorine","nameEn":"Claydol","types":["Sol","Psy"],"rarity":"uncommon"},{"id":345,"name":"Lilia","nameEn":"Lileep","types":["Roche","Plante"],"rarity":"rare"},{"id":346,"name":"Vacilys","nameEn":"Cradily","types":["Roche","Plante"],"rarity":"rare"},{"id":347,"name":"Anorith","nameEn":"Anorith","types":["Roche","Insecte"],"rarity":"rare"},{"id":348,"name":"Armaldo","nameEn":"Armaldo","types":["Roche","Insecte"],"rarity":"rare"},{"id":349,"name":"Barpau","nameEn":"Feebas","types":["Eau"],"rarity":"common"},{"id":350,"name":"Milobellus","nameEn":"Milotic","types":["Eau"],"rarity":"rare"},{"id":351,"name":"Morphéo","nameEn":"Castform","types":["Normal"],"rarity":"common"},{"id":352,"name":"Kecleon","nameEn":"Kecleon","types":["Normal"],"rarity":"common"},{"id":353,"name":"Polichombr","nameEn":"Shuppet","types":["Spectre"],"rarity":"common"},{"id":354,"name":"Branette","nameEn":"Banette","types":["Spectre"],"rarity":"uncommon"},{"id":355,"name":"Skelénox","nameEn":"Duskull","types":["Spectre"],"rarity":"common"},{"id":356,"name":"Téraclope","nameEn":"Dusclops","types":["Spectre"],"rarity":"uncommon"},{"id":357,"name":"Tropius","nameEn":"Tropius","types":["Plante","Vol"],"rarity":"common"},{"id":358,"name":"Éoko","nameEn":"Chimecho","types":["Psy"],"rarity":"common"},{"id":359,"name":"Absol","nameEn":"Absol","types":["Ténèbres"],"rarity":"rare"},{"id":360,"name":"Okéoké","nameEn":"Wynaut","types":["Psy"],"rarity":"common"},{"id":361,"name":"Stalgamin","nameEn":"Snorunt","types":["Glace"],"rarity":"common"},{"id":362,"name":"Oniglali","nameEn":"Glalie","types":["Glace"],"rarity":"uncommon"},{"id":363,"name":"Obalie","nameEn":"Spheal","types":["Glace","Eau"],"rarity":"common"},{"id":364,"name":"Phogleur","nameEn":"Sealeo","types":["Glace","Eau"],"rarity":"uncommon"},{"id":365,"name":"Kaimorse","nameEn":"Walrein","types":["Glace","Eau"],"rarity":"rare"},{"id":366,"name":"Coquiperl","nameEn":"Clamperl","types":["Eau"],"rarity":"common"},{"id":367,"name":"Serpang","nameEn":"Huntail","types":["Eau"],"rarity":"uncommon"},{"id":368,"name":"Rosabyss","nameEn":"Gorebyss","types":["Eau"],"rarity":"uncommon"},{"id":369,"name":"Relicanth","nameEn":"Relicanth","types":["Eau","Roche"],"rarity":"common"},{"id":370,"name":"Lovdisc","nameEn":"Luvdisc","types":["Eau"],"rarity":"common"},{"id":371,"name":"Draby","nameEn":"Bagon","types":["Dragon"],"rarity":"epic"},{"id":372,"name":"Drackhaus","nameEn":"Shelgon","types":["Dragon"],"rarity":"epic"},{"id":373,"name":"Drattak","nameEn":"Salamence","types":["Dragon","Vol"],"rarity":"epic"},{"id":374,"name":"Terhal","nameEn":"Beldum","types":["Acier","Psy"],"rarity":"epic"},{"id":375,"name":"Métang","nameEn":"Metang","types":["Acier","Psy"],"rarity":"epic"},{"id":376,"name":"Métalosse","nameEn":"Metagross","types":["Acier","Psy"],"rarity":"epic"},{"id":377,"name":"Regirock","nameEn":"Regirock","types":["Roche"],"rarity":"legendary"},{"id":378,"name":"Regice","nameEn":"Regice","types":["Glace"],"rarity":"legendary"},{"id":379,"name":"Registeel","nameEn":"Registeel","types":["Acier"],"rarity":"legendary"},{"id":380,"name":"Latias","nameEn":"Latias","types":["Dragon","Psy"],"rarity":"legendary"},{"id":381,"name":"Latios","nameEn":"Latios","types":["Dragon","Psy"],"rarity":"legendary"},{"id":382,"name":"Kyogre","nameEn":"Kyogre","types":["Eau"],"rarity":"legendary"},{"id":383,"name":"Groudon","nameEn":"Groudon","types":["Sol"],"rarity":"legendary"},{"id":384,"name":"Rayquaza","nameEn":"Rayquaza","types":["Dragon","Vol"],"rarity":"legendary"},{"id":385,"name":"Jirachi","nameEn":"Jirachi","types":["Acier","Psy"],"rarity":"legendary"},{"id":386,"name":"Deoxys","nameEn":"Deoxys","types":["Psy"],"rarity":"legendary"},{"id":387,"name":"Tortipouss","nameEn":"Turtwig","types":["Plante"],"rarity":"uncommon"},{"id":388,"name":"Boskara","nameEn":"Grotle","types":["Plante"],"rarity":"uncommon"},{"id":389,"name":"Torterra","nameEn":"Torterra","types":["Plante","Sol"],"rarity":"rare"},{"id":390,"name":"Ouisticram","nameEn":"Chimchar","types":["Feu"],"rarity":"uncommon"},{"id":391,"name":"Chimpenfeu","nameEn":"Monferno","types":["Feu","Combat"],"rarity":"uncommon"},{"id":392,"name":"Simiabraz","nameEn":"Infernape","types":["Feu","Combat"],"rarity":"rare"},{"id":393,"name":"Tiplouf","nameEn":"Piplup","types":["Eau"],"rarity":"uncommon"},{"id":394,"name":"Prinplouf","nameEn":"Prinplup","types":["Eau"],"rarity":"uncommon"},{"id":395,"name":"Pingoléon","nameEn":"Empoleon","types":["Eau","Acier"],"rarity":"rare"},{"id":396,"name":"Étourmi","nameEn":"Starly","types":["Normal","Vol"],"rarity":"common"},{"id":397,"name":"Étourvol","nameEn":"Staravia","types":["Normal","Vol"],"rarity":"uncommon"},{"id":398,"name":"Étouraptor","nameEn":"Staraptor","types":["Normal","Vol"],"rarity":"rare"},{"id":399,"name":"Keunotor","nameEn":"Bidoof","types":["Normal"],"rarity":"common"},{"id":400,"name":"Castorno","nameEn":"Bibarel","types":["Normal","Eau"],"rarity":"uncommon"},{"id":401,"name":"Crikzik","nameEn":"Kricketot","types":["Insecte"],"rarity":"common"},{"id":402,"name":"Mélokrik","nameEn":"Kricketune","types":["Insecte"],"rarity":"uncommon"},{"id":403,"name":"Lixy","nameEn":"Shinx","types":["Électrik"],"rarity":"common"},{"id":404,"name":"Luxio","nameEn":"Luxio","types":["Électrik"],"rarity":"uncommon"},{"id":405,"name":"Luxray","nameEn":"Luxray","types":["Électrik"],"rarity":"rare"},{"id":406,"name":"Rozbouton","nameEn":"Budew","types":["Plante","Poison"],"rarity":"common"},{"id":407,"name":"Roserade","nameEn":"Roserade","types":["Plante","Poison"],"rarity":"rare"},{"id":408,"name":"Kranidos","nameEn":"Cranidos","types":["Roche"],"rarity":"rare"},{"id":409,"name":"Charkos","nameEn":"Rampardos","types":["Roche"],"rarity":"rare"},{"id":410,"name":"Dinoclier","nameEn":"Shieldon","types":["Roche","Acier"],"rarity":"rare"},{"id":411,"name":"Bastiodon","nameEn":"Bastiodon","types":["Roche","Acier"],"rarity":"rare"},{"id":412,"name":"Cheniti","nameEn":"Burmy","types":["Insecte"],"rarity":"common"},{"id":413,"name":"Cheniselle","nameEn":"Wormadam","types":["Insecte","Plante"],"rarity":"uncommon"},{"id":414,"name":"Papilord","nameEn":"Mothim","types":["Insecte","Vol"],"rarity":"uncommon"},{"id":415,"name":"Apitrini","nameEn":"Combee","types":["Insecte","Vol"],"rarity":"common"},{"id":416,"name":"Apireine","nameEn":"Vespiquen","types":["Insecte","Vol"],"rarity":"uncommon"},{"id":417,"name":"Pachirisu","nameEn":"Pachirisu","types":["Électrik"],"rarity":"common"},{"id":418,"name":"Mustébouée","nameEn":"Buizel","types":["Eau"],"rarity":"common"},{"id":419,"name":"Mustéflott","nameEn":"Floatzel","types":["Eau"],"rarity":"uncommon"},{"id":420,"name":"Ceribou","nameEn":"Cherubi","types":["Plante"],"rarity":"common"},{"id":421,"name":"Ceriflor","nameEn":"Cherrim","types":["Plante"],"rarity":"uncommon"},{"id":422,"name":"Sancoki","nameEn":"Shellos","types":["Eau"],"rarity":"common"},{"id":423,"name":"Tritosor","nameEn":"Gastrodon","types":["Eau","Sol"],"rarity":"uncommon"},{"id":424,"name":"Capidextre","nameEn":"Ambipom","types":["Normal"],"rarity":"uncommon"},{"id":425,"name":"Baudrive","nameEn":"Drifloon","types":["Spectre","Vol"],"rarity":"common"},{"id":426,"name":"Grodrive","nameEn":"Drifblim","types":["Spectre","Vol"],"rarity":"uncommon"},{"id":427,"name":"Laporeille","nameEn":"Buneary","types":["Normal"],"rarity":"common"},{"id":428,"name":"Lockpin","nameEn":"Lopunny","types":["Normal"],"rarity":"uncommon"},{"id":429,"name":"Magirêve","nameEn":"Mismagius","types":["Spectre"],"rarity":"uncommon"},{"id":430,"name":"Corboss","nameEn":"Honchkrow","types":["Ténèbres","Vol"],"rarity":"uncommon"},{"id":431,"name":"Chaglam","nameEn":"Glameow","types":["Normal"],"rarity":"common"},{"id":432,"name":"Chaffreux","nameEn":"Purugly","types":["Normal"],"rarity":"uncommon"},{"id":433,"name":"Korillon","nameEn":"Chingling","types":["Psy"],"rarity":"common"},{"id":434,"name":"Moufouette","nameEn":"Stunky","types":["Poison","Ténèbres"],"rarity":"common"},{"id":435,"name":"Moufflair","nameEn":"Skuntank","types":["Poison","Ténèbres"],"rarity":"uncommon"},{"id":436,"name":"Archéomire","nameEn":"Bronzor","types":["Acier","Psy"],"rarity":"common"},{"id":437,"name":"Archéodong","nameEn":"Bronzong","types":["Acier","Psy"],"rarity":"uncommon"},{"id":438,"name":"Manzaï","nameEn":"Bonsly","types":["Roche"],"rarity":"common"},{"id":439,"name":"Mime Jr.","nameEn":"Mime Jr.","types":["Psy","Fée"],"rarity":"common"},{"id":440,"name":"Ptiravi","nameEn":"Happiny","types":["Normal"],"rarity":"common"},{"id":441,"name":"Pijako","nameEn":"Chatot","types":["Normal","Vol"],"rarity":"common"},{"id":442,"name":"Spiritomb","nameEn":"Spiritomb","types":["Spectre","Ténèbres"],"rarity":"epic"},{"id":443,"name":"Griknot","nameEn":"Gible","types":["Dragon","Sol"],"rarity":"epic"},{"id":444,"name":"Carmache","nameEn":"Gabite","types":["Dragon","Sol"],"rarity":"epic"},{"id":445,"name":"Carchacrok","nameEn":"Garchomp","types":["Dragon","Sol"],"rarity":"epic"},{"id":446,"name":"Goinfrex","nameEn":"Munchlax","types":["Normal"],"rarity":"common"},{"id":447,"name":"Riolu","nameEn":"Riolu","types":["Combat"],"rarity":"epic"},{"id":448,"name":"Lucario","nameEn":"Lucario","types":["Combat","Acier"],"rarity":"epic"},{"id":449,"name":"Hippopotas","nameEn":"Hippopotas","types":["Sol"],"rarity":"common"},{"id":450,"name":"Hippodocus","nameEn":"Hippowdon","types":["Sol"],"rarity":"uncommon"},{"id":451,"name":"Rapion","nameEn":"Skorupi","types":["Poison","Insecte"],"rarity":"common"},{"id":452,"name":"Drascore","nameEn":"Drapion","types":["Poison","Ténèbres"],"rarity":"uncommon"},{"id":453,"name":"Cradopaud","nameEn":"Croagunk","types":["Poison","Combat"],"rarity":"common"},{"id":454,"name":"Coatox","nameEn":"Toxicroak","types":["Poison","Combat"],"rarity":"uncommon"},{"id":455,"name":"Vortente","nameEn":"Carnivine","types":["Plante"],"rarity":"common"},{"id":456,"name":"Écayon","nameEn":"Finneon","types":["Eau"],"rarity":"common"},{"id":457,"name":"Luminéon","nameEn":"Lumineon","types":["Eau"],"rarity":"uncommon"},{"id":458,"name":"Babimanta","nameEn":"Mantyke","types":["Eau","Vol"],"rarity":"common"},{"id":459,"name":"Blizzi","nameEn":"Snover","types":["Plante","Glace"],"rarity":"common"},{"id":460,"name":"Blizzaroi","nameEn":"Abomasnow","types":["Plante","Glace"],"rarity":"rare"},{"id":461,"name":"Dimoret","nameEn":"Weavile","types":["Ténèbres","Glace"],"rarity":"rare"},{"id":462,"name":"Magnézone","nameEn":"Magnezone","types":["Électrik","Acier"],"rarity":"rare"},{"id":463,"name":"Coudlangue","nameEn":"Lickilicky","types":["Normal"],"rarity":"common"},{"id":464,"name":"Rhinastoc","nameEn":"Rhyperior","types":["Sol","Roche"],"rarity":"rare"},{"id":465,"name":"Bouldeneu","nameEn":"Tangrowth","types":["Plante"],"rarity":"rare"},{"id":466,"name":"Élekable","nameEn":"Electivire","types":["Électrik"],"rarity":"rare"},{"id":467,"name":"Maganon","nameEn":"Magmortar","types":["Feu"],"rarity":"rare"},{"id":468,"name":"Togekiss","nameEn":"Togekiss","types":["Fée","Vol"],"rarity":"rare"},{"id":469,"name":"Yanmega","nameEn":"Yanmega","types":["Insecte","Vol"],"rarity":"common"},{"id":470,"name":"Phyllali","nameEn":"Leafeon","types":["Plante"],"rarity":"rare"},{"id":471,"name":"Givrali","nameEn":"Glaceon","types":["Glace"],"rarity":"rare"},{"id":472,"name":"Scorvol","nameEn":"Gliscor","types":["Sol","Vol"],"rarity":"rare"},{"id":473,"name":"Mammochon","nameEn":"Mamoswine","types":["Glace","Sol"],"rarity":"rare"},{"id":474,"name":"Porygon-Z","nameEn":"Porygon-Z","types":["Normal"],"rarity":"rare"},{"id":475,"name":"Gallame","nameEn":"Gallade","types":["Psy","Combat"],"rarity":"rare"},{"id":476,"name":"Tarinorme","nameEn":"Probopass","types":["Roche","Acier"],"rarity":"common"},{"id":477,"name":"Noctunoir","nameEn":"Dusknoir","types":["Spectre"],"rarity":"rare"},{"id":478,"name":"Momartik","nameEn":"Froslass","types":["Glace","Spectre"],"rarity":"common"},{"id":479,"name":"Motisma","nameEn":"Rotom","types":["Électrik","Spectre"],"rarity":"epic"},{"id":480,"name":"Créhelf","nameEn":"Uxie","types":["Psy"],"rarity":"legendary"},{"id":481,"name":"Créfollet","nameEn":"Mesprit","types":["Psy"],"rarity":"legendary"},{"id":482,"name":"Créfadet","nameEn":"Azelf","types":["Psy"],"rarity":"legendary"},{"id":483,"name":"Dialga","nameEn":"Dialga","types":["Acier","Dragon"],"rarity":"legendary"},{"id":484,"name":"Palkia","nameEn":"Palkia","types":["Eau","Dragon"],"rarity":"legendary"},{"id":485,"name":"Heatran","nameEn":"Heatran","types":["Feu","Acier"],"rarity":"legendary"},{"id":486,"name":"Regigigas","nameEn":"Regigigas","types":["Normal"],"rarity":"legendary"},{"id":487,"name":"Giratina","nameEn":"Giratina","types":["Spectre","Dragon"],"rarity":"legendary"},{"id":488,"name":"Cresselia","nameEn":"Cresselia","types":["Psy"],"rarity":"legendary"},{"id":489,"name":"Phione","nameEn":"Phione","types":["Eau"],"rarity":"legendary"},{"id":490,"name":"Manaphy","nameEn":"Manaphy","types":["Eau"],"rarity":"legendary"},{"id":491,"name":"Darkrai","nameEn":"Darkrai","types":["Ténèbres"],"rarity":"legendary"},{"id":492,"name":"Shaymin","nameEn":"Shaymin","types":["Plante"],"rarity":"legendary"},{"id":493,"name":"Arceus","nameEn":"Arceus","types":["Normal"],"rarity":"legendary"},{"id":494,"name":"Victini","nameEn":"Victini","types":["Psy","Feu"],"rarity":"legendary"},{"id":495,"name":"Vipélierre","nameEn":"Snivy","types":["Plante"],"rarity":"uncommon"},{"id":496,"name":"Lianaja","nameEn":"Servine","types":["Plante"],"rarity":"uncommon"},{"id":497,"name":"Majaspic","nameEn":"Serperior","types":["Plante"],"rarity":"rare"},{"id":498,"name":"Gruikui","nameEn":"Tepig","types":["Feu"],"rarity":"uncommon"},{"id":499,"name":"Grotichon","nameEn":"Pignite","types":["Feu","Combat"],"rarity":"uncommon"},{"id":500,"name":"Roitiflam","nameEn":"Emboar","types":["Feu","Combat"],"rarity":"rare"},{"id":501,"name":"Moustillon","nameEn":"Oshawott","types":["Eau"],"rarity":"uncommon"},{"id":502,"name":"Mateloutre","nameEn":"Dewott","types":["Eau"],"rarity":"uncommon"},{"id":503,"name":"Clamiral","nameEn":"Samurott","types":["Eau"],"rarity":"rare"},{"id":504,"name":"Ratentif","nameEn":"Patrat","types":["Normal"],"rarity":"common"},{"id":505,"name":"Miradar","nameEn":"Watchog","types":["Normal"],"rarity":"uncommon"},{"id":506,"name":"Ponchiot","nameEn":"Lillipup","types":["Normal"],"rarity":"common"},{"id":507,"name":"Ponchien","nameEn":"Herdier","types":["Normal"],"rarity":"common"},{"id":508,"name":"Mastouffe","nameEn":"Stoutland","types":["Normal"],"rarity":"uncommon"},{"id":509,"name":"Chacripan","nameEn":"Purrloin","types":["Ténèbres"],"rarity":"common"},{"id":510,"name":"Léopardus","nameEn":"Liepard","types":["Ténèbres"],"rarity":"uncommon"},{"id":511,"name":"Feuillajou","nameEn":"Pansage","types":["Plante"],"rarity":"common"},{"id":512,"name":"Feuiloutan","nameEn":"Simisage","types":["Plante"],"rarity":"uncommon"},{"id":513,"name":"Flamajou","nameEn":"Pansear","types":["Feu"],"rarity":"common"},{"id":514,"name":"Flamoutan","nameEn":"Simisear","types":["Feu"],"rarity":"uncommon"},{"id":515,"name":"Flotajou","nameEn":"Panpour","types":["Eau"],"rarity":"common"},{"id":516,"name":"Flotoutan","nameEn":"Simipour","types":["Eau"],"rarity":"uncommon"},{"id":517,"name":"Munna","nameEn":"Munna","types":["Psy"],"rarity":"common"},{"id":518,"name":"Mushana","nameEn":"Musharna","types":["Psy"],"rarity":"uncommon"},{"id":519,"name":"Poichigeon","nameEn":"Pidove","types":["Normal","Vol"],"rarity":"common"},{"id":520,"name":"Colombeau","nameEn":"Tranquill","types":["Normal","Vol"],"rarity":"uncommon"},{"id":521,"name":"Déflaisan","nameEn":"Unfezant","types":["Normal","Vol"],"rarity":"rare"},{"id":522,"name":"Zébibron","nameEn":"Blitzle","types":["Électrik"],"rarity":"common"},{"id":523,"name":"Zéblitz","nameEn":"Zebstrika","types":["Électrik"],"rarity":"uncommon"},{"id":524,"name":"Nodulithe","nameEn":"Roggenrola","types":["Roche"],"rarity":"common"},{"id":525,"name":"Géolithe","nameEn":"Boldore","types":["Roche"],"rarity":"uncommon"},{"id":526,"name":"Gigalithe","nameEn":"Gigalith","types":["Roche"],"rarity":"rare"},{"id":527,"name":"Chovsourir","nameEn":"Woobat","types":["Psy","Vol"],"rarity":"common"},{"id":528,"name":"Rhinolove","nameEn":"Swoobat","types":["Psy","Vol"],"rarity":"uncommon"},{"id":529,"name":"Rototaupe","nameEn":"Drilbur","types":["Sol"],"rarity":"common"},{"id":530,"name":"Minotaupe","nameEn":"Excadrill","types":["Sol","Acier"],"rarity":"uncommon"},{"id":531,"name":"Nanméouïe","nameEn":"Audino","types":["Normal"],"rarity":"common"},{"id":532,"name":"Charpenti","nameEn":"Timburr","types":["Combat"],"rarity":"common"},{"id":533,"name":"Ouvrifier","nameEn":"Gurdurr","types":["Combat"],"rarity":"uncommon"},{"id":534,"name":"Bétochef","nameEn":"Conkeldurr","types":["Combat"],"rarity":"rare"},{"id":535,"name":"Tritonde","nameEn":"Tympole","types":["Eau"],"rarity":"common"},{"id":536,"name":"Batracné","nameEn":"Palpitoad","types":["Eau","Sol"],"rarity":"uncommon"},{"id":537,"name":"Crapustule","nameEn":"Seismitoad","types":["Eau","Sol"],"rarity":"rare"},{"id":538,"name":"Judokrak","nameEn":"Throh","types":["Combat"],"rarity":"common"},{"id":539,"name":"Karaclée","nameEn":"Sawk","types":["Combat"],"rarity":"uncommon"},{"id":540,"name":"Larveyette","nameEn":"Sewaddle","types":["Insecte","Plante"],"rarity":"common"},{"id":541,"name":"Couverdure","nameEn":"Swadloon","types":["Insecte","Plante"],"rarity":"uncommon"},{"id":542,"name":"Manternel","nameEn":"Leavanny","types":["Insecte","Plante"],"rarity":"rare"},{"id":543,"name":"Venipatte","nameEn":"Venipede","types":["Insecte","Poison"],"rarity":"common"},{"id":544,"name":"Scobolide","nameEn":"Whirlipede","types":["Insecte","Poison"],"rarity":"uncommon"},{"id":545,"name":"Brutapode","nameEn":"Scolipede","types":["Insecte","Poison"],"rarity":"rare"},{"id":546,"name":"Doudouvet","nameEn":"Cottonee","types":["Plante","Fée"],"rarity":"common"},{"id":547,"name":"Farfaduvet","nameEn":"Whimsicott","types":["Plante","Fée"],"rarity":"uncommon"},{"id":548,"name":"Chlorobule","nameEn":"Petilil","types":["Plante"],"rarity":"common"},{"id":549,"name":"Fragilady","nameEn":"Lilligant","types":["Plante"],"rarity":"uncommon"},{"id":550,"name":"Bargantua","nameEn":"Basculin","types":["Eau"],"rarity":"uncommon"},{"id":551,"name":"Mascaïman","nameEn":"Sandile","types":["Sol","Ténèbres"],"rarity":"common"},{"id":552,"name":"Escroco","nameEn":"Krokorok","types":["Sol","Ténèbres"],"rarity":"common"},{"id":553,"name":"Crocorible","nameEn":"Krookodile","types":["Sol","Ténèbres"],"rarity":"uncommon"},{"id":554,"name":"Darumarond","nameEn":"Darumaka","types":["Feu"],"rarity":"common"},{"id":555,"name":"Darumacho","nameEn":"Darmanitan","types":["Feu"],"rarity":"uncommon"},{"id":556,"name":"Maracachi","nameEn":"Maractus","types":["Plante"],"rarity":"common"},{"id":557,"name":"Crabicoque","nameEn":"Dwebble","types":["Insecte","Roche"],"rarity":"common"},{"id":558,"name":"Crabaraque","nameEn":"Crustle","types":["Insecte","Roche"],"rarity":"uncommon"},{"id":559,"name":"Baggiguane","nameEn":"Scraggy","types":["Ténèbres","Combat"],"rarity":"common"},{"id":560,"name":"Baggaïd","nameEn":"Scrafty","types":["Ténèbres","Combat"],"rarity":"uncommon"},{"id":561,"name":"Cryptéro","nameEn":"Sigilyph","types":["Psy","Vol"],"rarity":"common"},{"id":562,"name":"Tutafeh","nameEn":"Yamask","types":["Spectre"],"rarity":"common"},{"id":563,"name":"Tutankafer","nameEn":"Cofagrigus","types":["Spectre"],"rarity":"uncommon"},{"id":564,"name":"Carapagos","nameEn":"Tirtouga","types":["Eau","Roche"],"rarity":"rare"},{"id":565,"name":"Mégapagos","nameEn":"Carracosta","types":["Eau","Roche"],"rarity":"rare"},{"id":566,"name":"Arkéapti","nameEn":"Archen","types":["Roche","Vol"],"rarity":"rare"},{"id":567,"name":"Aéroptéryx","nameEn":"Archeops","types":["Roche","Vol"],"rarity":"rare"},{"id":568,"name":"Miamiasme","nameEn":"Trubbish","types":["Poison"],"rarity":"common"},{"id":569,"name":"Miasmax","nameEn":"Garbodor","types":["Poison"],"rarity":"uncommon"},{"id":570,"name":"Zorua","nameEn":"Zorua","types":["Ténèbres"],"rarity":"epic"},{"id":571,"name":"Zoroark","nameEn":"Zoroark","types":["Ténèbres"],"rarity":"epic"},{"id":572,"name":"Chinchidou","nameEn":"Minccino","types":["Normal"],"rarity":"common"},{"id":573,"name":"Pashmilla","nameEn":"Cinccino","types":["Normal"],"rarity":"uncommon"},{"id":574,"name":"Scrutella","nameEn":"Gothita","types":["Psy"],"rarity":"common"},{"id":575,"name":"Mesmérella","nameEn":"Gothorita","types":["Psy"],"rarity":"uncommon"},{"id":576,"name":"Sidérella","nameEn":"Gothitelle","types":["Psy"],"rarity":"rare"},{"id":577,"name":"Nucléos","nameEn":"Solosis","types":["Psy"],"rarity":"common"},{"id":578,"name":"Méios","nameEn":"Duosion","types":["Psy"],"rarity":"uncommon"},{"id":579,"name":"Symbios","nameEn":"Reuniclus","types":["Psy"],"rarity":"rare"},{"id":580,"name":"Couaneton","nameEn":"Ducklett","types":["Eau","Vol"],"rarity":"common"},{"id":581,"name":"Lakmécygne","nameEn":"Swanna","types":["Eau","Vol"],"rarity":"uncommon"},{"id":582,"name":"Sorbébé","nameEn":"Vanillite","types":["Glace"],"rarity":"common"},{"id":583,"name":"Sorboul","nameEn":"Vanillish","types":["Glace"],"rarity":"uncommon"},{"id":584,"name":"Sorbouboul","nameEn":"Vanilluxe","types":["Glace"],"rarity":"rare"},{"id":585,"name":"Vivaldaim","nameEn":"Deerling","types":["Normal","Plante"],"rarity":"common"},{"id":586,"name":"Haydaim","nameEn":"Sawsbuck","types":["Normal","Plante"],"rarity":"uncommon"},{"id":587,"name":"Emolga","nameEn":"Emolga","types":["Électrik","Vol"],"rarity":"common"},{"id":588,"name":"Carabing","nameEn":"Karrablast","types":["Insecte"],"rarity":"common"},{"id":589,"name":"Lançargot","nameEn":"Escavalier","types":["Insecte","Acier"],"rarity":"uncommon"},{"id":590,"name":"Trompignon","nameEn":"Foongus","types":["Plante","Poison"],"rarity":"common"},{"id":591,"name":"Gaulet","nameEn":"Amoonguss","types":["Plante","Poison"],"rarity":"uncommon"},{"id":592,"name":"Viskuse","nameEn":"Frillish","types":["Eau","Spectre"],"rarity":"common"},{"id":593,"name":"Moyade","nameEn":"Jellicent","types":["Eau","Spectre"],"rarity":"uncommon"},{"id":594,"name":"Mamanbo","nameEn":"Alomomola","types":["Eau"],"rarity":"common"},{"id":595,"name":"Statitik","nameEn":"Joltik","types":["Insecte","Électrik"],"rarity":"common"},{"id":596,"name":"Mygavolt","nameEn":"Galvantula","types":["Insecte","Électrik"],"rarity":"uncommon"},{"id":597,"name":"Grindur","nameEn":"Ferroseed","types":["Plante","Acier"],"rarity":"common"},{"id":598,"name":"Noacier","nameEn":"Ferrothorn","types":["Plante","Acier"],"rarity":"uncommon"},{"id":599,"name":"Tic","nameEn":"Klink","types":["Acier"],"rarity":"common"},{"id":600,"name":"Clic","nameEn":"Klang","types":["Acier"],"rarity":"uncommon"},{"id":601,"name":"Cliticlic","nameEn":"Klinklang","types":["Acier"],"rarity":"rare"},{"id":602,"name":"Anchwatt","nameEn":"Tynamo","types":["Électrik"],"rarity":"common"},{"id":603,"name":"Lampéroie","nameEn":"Eelektrik","types":["Électrik"],"rarity":"uncommon"},{"id":604,"name":"Ohmassacre","nameEn":"Eelektross","types":["Électrik"],"rarity":"rare"},{"id":605,"name":"Lewsor","nameEn":"Elgyem","types":["Psy"],"rarity":"common"},{"id":606,"name":"Neitram","nameEn":"Beheeyem","types":["Psy"],"rarity":"uncommon"},{"id":607,"name":"Funécire","nameEn":"Litwick","types":["Spectre","Feu"],"rarity":"common"},{"id":608,"name":"Mélancolux","nameEn":"Lampent","types":["Spectre","Feu"],"rarity":"uncommon"},{"id":609,"name":"Lugulabre","nameEn":"Chandelure","types":["Spectre","Feu"],"rarity":"rare"},{"id":610,"name":"Coupenotte","nameEn":"Axew","types":["Dragon"],"rarity":"common"},{"id":611,"name":"Incisache","nameEn":"Fraxure","types":["Dragon"],"rarity":"uncommon"},{"id":612,"name":"Tranchodon","nameEn":"Haxorus","types":["Dragon"],"rarity":"rare"},{"id":613,"name":"Polarhume","nameEn":"Cubchoo","types":["Glace"],"rarity":"common"},{"id":614,"name":"Polagriffe","nameEn":"Beartic","types":["Glace"],"rarity":"uncommon"},{"id":615,"name":"Hexagel","nameEn":"Cryogonal","types":["Glace"],"rarity":"common"},{"id":616,"name":"Escargaume","nameEn":"Shelmet","types":["Insecte"],"rarity":"common"},{"id":617,"name":"Limaspeed","nameEn":"Accelgor","types":["Insecte"],"rarity":"uncommon"},{"id":618,"name":"Limonde","nameEn":"Stunfisk","types":["Sol","Électrik"],"rarity":"common"},{"id":619,"name":"Kungfouine","nameEn":"Mienfoo","types":["Combat"],"rarity":"common"},{"id":620,"name":"Shaofouine","nameEn":"Mienshao","types":["Combat"],"rarity":"uncommon"},{"id":621,"name":"Drakkarmin","nameEn":"Druddigon","types":["Dragon"],"rarity":"common"},{"id":622,"name":"Gringolem","nameEn":"Golett","types":["Sol","Spectre"],"rarity":"common"},{"id":623,"name":"Golemastoc","nameEn":"Golurk","types":["Sol","Spectre"],"rarity":"uncommon"},{"id":624,"name":"Scalpion","nameEn":"Pawniard","types":["Ténèbres","Acier"],"rarity":"common"},{"id":625,"name":"Scalproie","nameEn":"Bisharp","types":["Ténèbres","Acier"],"rarity":"uncommon"},{"id":626,"name":"Frison","nameEn":"Bouffalant","types":["Normal"],"rarity":"common"},{"id":627,"name":"Furaiglon","nameEn":"Rufflet","types":["Normal","Vol"],"rarity":"common"},{"id":628,"name":"Gueriaigle","nameEn":"Braviary","types":["Normal","Vol"],"rarity":"uncommon"},{"id":629,"name":"Vostourno","nameEn":"Vullaby","types":["Ténèbres","Vol"],"rarity":"common"},{"id":630,"name":"Vaututrice","nameEn":"Mandibuzz","types":["Ténèbres","Vol"],"rarity":"uncommon"},{"id":631,"name":"Aflamanoir","nameEn":"Heatmor","types":["Feu"],"rarity":"common"},{"id":632,"name":"Fermite","nameEn":"Durant","types":["Insecte","Acier"],"rarity":"common"},{"id":633,"name":"Solochi","nameEn":"Deino","types":["Ténèbres","Dragon"],"rarity":"epic"},{"id":634,"name":"Diamat","nameEn":"Zweilous","types":["Ténèbres","Dragon"],"rarity":"epic"},{"id":635,"name":"Trioxhydre","nameEn":"Hydreigon","types":["Ténèbres","Dragon"],"rarity":"epic"},{"id":636,"name":"Pyronille","nameEn":"Larvesta","types":["Insecte","Feu"],"rarity":"epic"},{"id":637,"name":"Pyrax","nameEn":"Volcarona","types":["Insecte","Feu"],"rarity":"epic"},{"id":638,"name":"Cobaltium","nameEn":"Cobalion","types":["Acier","Combat"],"rarity":"legendary"},{"id":639,"name":"Terrakium","nameEn":"Terrakion","types":["Roche","Combat"],"rarity":"legendary"},{"id":640,"name":"Viridium","nameEn":"Virizion","types":["Plante","Combat"],"rarity":"legendary"},{"id":641,"name":"Boréas","nameEn":"Tornadus","types":["Vol"],"rarity":"legendary"},{"id":642,"name":"Fulguris","nameEn":"Thundurus","types":["Électrik","Vol"],"rarity":"legendary"},{"id":643,"name":"Reshiram","nameEn":"Reshiram","types":["Dragon","Feu"],"rarity":"legendary"},{"id":644,"name":"Zekrom","nameEn":"Zekrom","types":["Dragon","Électrik"],"rarity":"legendary"},{"id":645,"name":"Démétéros","nameEn":"Landorus","types":["Sol","Vol"],"rarity":"legendary"},{"id":646,"name":"Kyurem","nameEn":"Kyurem","types":["Dragon","Glace"],"rarity":"legendary"},{"id":647,"name":"Keldeo","nameEn":"Keldeo","types":["Eau","Combat"],"rarity":"legendary"},{"id":648,"name":"Meloetta","nameEn":"Meloetta","types":["Normal","Psy"],"rarity":"legendary"},{"id":649,"name":"Genesect","nameEn":"Genesect","types":["Insecte","Acier"],"rarity":"legendary"},{"id":650,"name":"Marisson","nameEn":"Chespin","types":["Plante"],"rarity":"uncommon"},{"id":651,"name":"Boguérisse","nameEn":"Quilladin","types":["Plante"],"rarity":"uncommon"},{"id":652,"name":"Blindépique","nameEn":"Chesnaught","types":["Plante","Combat"],"rarity":"rare"},{"id":653,"name":"Feunnec","nameEn":"Fennekin","types":["Feu"],"rarity":"uncommon"},{"id":654,"name":"Roussil","nameEn":"Braixen","types":["Feu"],"rarity":"uncommon"},{"id":655,"name":"Goupelin","nameEn":"Delphox","types":["Feu","Psy"],"rarity":"rare"},{"id":656,"name":"Grenousse","nameEn":"Froakie","types":["Eau"],"rarity":"uncommon"},{"id":657,"name":"Croâporal","nameEn":"Frogadier","types":["Eau"],"rarity":"uncommon"},{"id":658,"name":"Amphinobi","nameEn":"Greninja","types":["Eau","Ténèbres"],"rarity":"rare"},{"id":659,"name":"Sapereau","nameEn":"Bunnelby","types":["Normal"],"rarity":"common"},{"id":660,"name":"Excavarenne","nameEn":"Diggersby","types":["Normal","Sol"],"rarity":"uncommon"},{"id":661,"name":"Passerouge","nameEn":"Fletchling","types":["Normal","Vol"],"rarity":"common"},{"id":662,"name":"Braisillon","nameEn":"Fletchinder","types":["Feu","Vol"],"rarity":"uncommon"},{"id":663,"name":"Flambusard","nameEn":"Talonflame","types":["Feu","Vol"],"rarity":"rare"},{"id":664,"name":"Lépidonille","nameEn":"Scatterbug","types":["Insecte"],"rarity":"common"},{"id":665,"name":"Pérégrain","nameEn":"Spewpa","types":["Insecte"],"rarity":"uncommon"},{"id":666,"name":"Prismillon","nameEn":"Vivillon","types":["Insecte","Vol"],"rarity":"rare"},{"id":667,"name":"Hélionceau","nameEn":"Litleo","types":["Feu","Normal"],"rarity":"common"},{"id":668,"name":"Némélios","nameEn":"Pyroar","types":["Feu","Normal"],"rarity":"uncommon"},{"id":669,"name":"Flabébé","nameEn":"Flabébé","types":["Fée"],"rarity":"common"},{"id":670,"name":"Floette","nameEn":"Floette","types":["Fée"],"rarity":"uncommon"},{"id":671,"name":"Florges","nameEn":"Florges","types":["Fée"],"rarity":"rare"},{"id":672,"name":"Cabriolaine","nameEn":"Skiddo","types":["Plante"],"rarity":"common"},{"id":673,"name":"Chevroum","nameEn":"Gogoat","types":["Plante"],"rarity":"common"},{"id":674,"name":"Pandespiègle","nameEn":"Pancham","types":["Combat"],"rarity":"common"},{"id":675,"name":"Pandarbare","nameEn":"Pangoro","types":["Combat","Ténèbres"],"rarity":"uncommon"},{"id":676,"name":"Couafarel","nameEn":"Furfrou","types":["Normal"],"rarity":"common"},{"id":677,"name":"Psystigri","nameEn":"Espurr","types":["Psy"],"rarity":"common"},{"id":678,"name":"Mistigrix","nameEn":"Meowstic","types":["Psy"],"rarity":"uncommon"},{"id":679,"name":"Monorpale","nameEn":"Honedge","types":["Acier","Spectre"],"rarity":"common"},{"id":680,"name":"Dimoclès","nameEn":"Doublade","types":["Acier","Spectre"],"rarity":"common"},{"id":681,"name":"Exagide","nameEn":"Aegislash","types":["Acier","Spectre"],"rarity":"rare"},{"id":682,"name":"Fluvetin","nameEn":"Spritzee","types":["Fée"],"rarity":"common"},{"id":683,"name":"Cocotine","nameEn":"Aromatisse","types":["Fée"],"rarity":"uncommon"},{"id":684,"name":"Sucroquin","nameEn":"Swirlix","types":["Fée"],"rarity":"common"},{"id":685,"name":"Cupcanaille","nameEn":"Slurpuff","types":["Fée"],"rarity":"uncommon"},{"id":686,"name":"Sepiatop","nameEn":"Inkay","types":["Ténèbres","Psy"],"rarity":"common"},{"id":687,"name":"Sepiatroce","nameEn":"Malamar","types":["Ténèbres","Psy"],"rarity":"uncommon"},{"id":688,"name":"Opermine","nameEn":"Binacle","types":["Roche","Eau"],"rarity":"common"},{"id":689,"name":"Golgopathe","nameEn":"Barbaracle","types":["Roche","Eau"],"rarity":"uncommon"},{"id":690,"name":"Venalgue","nameEn":"Skrelp","types":["Poison","Eau"],"rarity":"common"},{"id":691,"name":"Kravarech","nameEn":"Dragalge","types":["Poison","Dragon"],"rarity":"uncommon"},{"id":692,"name":"Flingouste","nameEn":"Clauncher","types":["Eau"],"rarity":"common"},{"id":693,"name":"Gamblast","nameEn":"Clawitzer","types":["Eau"],"rarity":"uncommon"},{"id":694,"name":"Galvaran","nameEn":"Helioptile","types":["Électrik","Normal"],"rarity":"common"},{"id":695,"name":"Iguolta","nameEn":"Heliolisk","types":["Électrik","Normal"],"rarity":"uncommon"},{"id":696,"name":"Ptyranidur","nameEn":"Tyrunt","types":["Roche","Dragon"],"rarity":"rare"},{"id":697,"name":"Rexillius","nameEn":"Tyrantrum","types":["Roche","Dragon"],"rarity":"rare"},{"id":698,"name":"Amagara","nameEn":"Amaura","types":["Roche","Glace"],"rarity":"rare"},{"id":699,"name":"Dragmara","nameEn":"Aurorus","types":["Roche","Glace"],"rarity":"rare"},{"id":700,"name":"Nymphali","nameEn":"Sylveon","types":["Fée"],"rarity":"rare"},{"id":701,"name":"Brutalibré","nameEn":"Hawlucha","types":["Combat","Vol"],"rarity":"common"},{"id":702,"name":"Dedenne","nameEn":"Dedenne","types":["Électrik","Fée"],"rarity":"uncommon"},{"id":703,"name":"Strassie","nameEn":"Carbink","types":["Roche","Fée"],"rarity":"common"},{"id":704,"name":"Mucuscule","nameEn":"Goomy","types":["Dragon"],"rarity":"epic"},{"id":705,"name":"Colimucus","nameEn":"Sliggoo","types":["Dragon"],"rarity":"epic"},{"id":706,"name":"Muplodocus","nameEn":"Goodra","types":["Dragon"],"rarity":"epic"},{"id":707,"name":"Trousselin","nameEn":"Klefki","types":["Acier","Fée"],"rarity":"common"},{"id":708,"name":"Brocélôme","nameEn":"Phantump","types":["Spectre","Plante"],"rarity":"common"},{"id":709,"name":"Desséliande","nameEn":"Trevenant","types":["Spectre","Plante"],"rarity":"common"},{"id":710,"name":"Pitrouille","nameEn":"Pumpkaboo","types":["Spectre","Plante"],"rarity":"common"},{"id":711,"name":"Banshitrouye","nameEn":"Gourgeist","types":["Spectre","Plante"],"rarity":"common"},{"id":712,"name":"Grelaçon","nameEn":"Bergmite","types":["Glace"],"rarity":"common"},{"id":713,"name":"Séracrawl","nameEn":"Avalugg","types":["Glace"],"rarity":"uncommon"},{"id":714,"name":"Sonistrelle","nameEn":"Noibat","types":["Vol","Dragon"],"rarity":"common"},{"id":715,"name":"Bruyverne","nameEn":"Noivern","types":["Vol","Dragon"],"rarity":"uncommon"},{"id":716,"name":"Xerneas","nameEn":"Xerneas","types":["Fée"],"rarity":"legendary"},{"id":717,"name":"Yveltal","nameEn":"Yveltal","types":["Ténèbres","Vol"],"rarity":"legendary"},{"id":718,"name":"Zygarde","nameEn":"Zygarde","types":["Dragon","Sol"],"rarity":"legendary"},{"id":719,"name":"Diancie","nameEn":"Diancie","types":["Roche","Fée"],"rarity":"legendary"},{"id":720,"name":"Hoopa","nameEn":"Hoopa","types":["Psy","Spectre"],"rarity":"legendary"},{"id":721,"name":"Volcanion","nameEn":"Volcanion","types":["Feu","Eau"],"rarity":"legendary"},{"id":722,"name":"Brindibou","nameEn":"Rowlet","types":["Plante","Vol"],"rarity":"uncommon"},{"id":723,"name":"Efflèche","nameEn":"Dartrix","types":["Plante","Vol"],"rarity":"uncommon"},{"id":724,"name":"Archéduc","nameEn":"Decidueye","types":["Plante","Spectre"],"rarity":"rare"},{"id":725,"name":"Flamiaou","nameEn":"Litten","types":["Feu"],"rarity":"uncommon"},{"id":726,"name":"Matoufeu","nameEn":"Torracat","types":["Feu"],"rarity":"uncommon"},{"id":727,"name":"Félinferno","nameEn":"Incineroar","types":["Feu","Ténèbres"],"rarity":"rare"},{"id":728,"name":"Otaquin","nameEn":"Popplio","types":["Eau"],"rarity":"uncommon"},{"id":729,"name":"Otarlette","nameEn":"Brionne","types":["Eau"],"rarity":"uncommon"},{"id":730,"name":"Oratoria","nameEn":"Primarina","types":["Eau","Fée"],"rarity":"rare"},{"id":731,"name":"Picassaut","nameEn":"Pikipek","types":["Normal","Vol"],"rarity":"common"},{"id":732,"name":"Piclairon","nameEn":"Trumbeak","types":["Normal","Vol"],"rarity":"common"},{"id":733,"name":"Bazoucan","nameEn":"Toucannon","types":["Normal","Vol"],"rarity":"common"},{"id":734,"name":"Manglouton","nameEn":"Yungoos","types":["Normal"],"rarity":"common"},{"id":735,"name":"Argouste","nameEn":"Gumshoos","types":["Normal"],"rarity":"uncommon"},{"id":736,"name":"Larvibule","nameEn":"Grubbin","types":["Insecte"],"rarity":"common"},{"id":737,"name":"Chrysapile","nameEn":"Charjabug","types":["Insecte","Électrik"],"rarity":"uncommon"},{"id":738,"name":"Lucanon","nameEn":"Vikavolt","types":["Insecte","Électrik"],"rarity":"rare"},{"id":739,"name":"Crabagarre","nameEn":"Crabrawler","types":["Combat"],"rarity":"common"},{"id":740,"name":"Crabominable","nameEn":"Crabominable","types":["Combat","Glace"],"rarity":"common"},{"id":741,"name":"Plumeline","nameEn":"Oricorio","types":["Feu","Vol"],"rarity":"common"},{"id":742,"name":"Bombydou","nameEn":"Cutiefly","types":["Insecte","Fée"],"rarity":"common"},{"id":743,"name":"Rubombelle","nameEn":"Ribombee","types":["Insecte","Fée"],"rarity":"uncommon"},{"id":744,"name":"Rocabot","nameEn":"Rockruff","types":["Roche"],"rarity":"common"},{"id":745,"name":"Lougaroc","nameEn":"Lycanroc","types":["Roche"],"rarity":"uncommon"},{"id":746,"name":"Froussardine","nameEn":"Wishiwashi","types":["Eau"],"rarity":"common"},{"id":747,"name":"Vorastérie","nameEn":"Mareanie","types":["Poison","Eau"],"rarity":"uncommon"},{"id":748,"name":"Prédastérie","nameEn":"Toxapex","types":["Poison","Eau"],"rarity":"rare"},{"id":749,"name":"Tiboudet","nameEn":"Mudbray","types":["Sol"],"rarity":"common"},{"id":750,"name":"Bourrinos","nameEn":"Mudsdale","types":["Sol"],"rarity":"rare"},{"id":751,"name":"Araqua","nameEn":"Dewpider","types":["Eau","Insecte"],"rarity":"common"},{"id":752,"name":"Tarenbulle","nameEn":"Araquanid","types":["Eau","Insecte"],"rarity":"uncommon"},{"id":753,"name":"Mimantis","nameEn":"Fomantis","types":["Plante"],"rarity":"common"},{"id":754,"name":"Floramantis","nameEn":"Lurantis","types":["Plante"],"rarity":"common"},{"id":755,"name":"Spododo","nameEn":"Morelull","types":["Plante","Fée"],"rarity":"common"},{"id":756,"name":"Lampignon","nameEn":"Shiinotic","types":["Plante","Fée"],"rarity":"uncommon"},{"id":757,"name":"Tritox","nameEn":"Salandit","types":["Poison","Feu"],"rarity":"common"},{"id":758,"name":"Malamandre","nameEn":"Salazzle","types":["Poison","Feu"],"rarity":"common"},{"id":759,"name":"Nounourson","nameEn":"Stufful","types":["Normal","Combat"],"rarity":"common"},{"id":760,"name":"Chelours","nameEn":"Bewear","types":["Normal","Combat"],"rarity":"uncommon"},{"id":761,"name":"Croquine","nameEn":"Bounsweet","types":["Plante"],"rarity":"common"},{"id":762,"name":"Candine","nameEn":"Steenee","types":["Plante"],"rarity":"uncommon"},{"id":763,"name":"Sucreine","nameEn":"Tsareena","types":["Plante"],"rarity":"rare"},{"id":764,"name":"Guérilande","nameEn":"Comfey","types":["Fée"],"rarity":"common"},{"id":765,"name":"Gouroutan","nameEn":"Oranguru","types":["Normal","Psy"],"rarity":"uncommon"},{"id":766,"name":"Quartermac","nameEn":"Passimian","types":["Combat"],"rarity":"common"},{"id":767,"name":"Sovkipou","nameEn":"Wimpod","types":["Insecte","Eau"],"rarity":"common"},{"id":768,"name":"Sarmuraï","nameEn":"Golisopod","types":["Insecte","Eau"],"rarity":"rare"},{"id":769,"name":"Bacabouh","nameEn":"Sandygast","types":["Spectre","Sol"],"rarity":"common"},{"id":770,"name":"Trépassable","nameEn":"Palossand","types":["Spectre","Sol"],"rarity":"common"},{"id":771,"name":"Concombaffe","nameEn":"Pyukumuku","types":["Eau"],"rarity":"uncommon"},{"id":772,"name":"Type:0","nameEn":"Type: Null","types":["Normal"],"rarity":"legendary"},{"id":773,"name":"Silvallié","nameEn":"Silvally","types":["Normal"],"rarity":"legendary"},{"id":774,"name":"Météno","nameEn":"Minior","types":["Roche","Vol"],"rarity":"common"},{"id":775,"name":"Dodoala","nameEn":"Komala","types":["Normal"],"rarity":"common"},{"id":776,"name":"Boumata","nameEn":"Turtonator","types":["Feu","Dragon"],"rarity":"common"},{"id":777,"name":"Togedemaru","nameEn":"Togedemaru","types":["Électrik","Acier"],"rarity":"uncommon"},{"id":778,"name":"Mimiqui","nameEn":"Mimikyu","types":["Spectre","Fée"],"rarity":"rare"},{"id":779,"name":"Denticrisse","nameEn":"Bruxish","types":["Eau","Psy"],"rarity":"common"},{"id":780,"name":"Draïeul","nameEn":"Drampa","types":["Normal","Dragon"],"rarity":"rare"},{"id":781,"name":"Sinistrail","nameEn":"Dhelmise","types":["Spectre","Plante"],"rarity":"rare"},{"id":782,"name":"Bébécaille","nameEn":"Jangmo-o","types":["Dragon"],"rarity":"epic"},{"id":783,"name":"Écaïd","nameEn":"Hakamo-o","types":["Dragon","Combat"],"rarity":"epic"},{"id":784,"name":"Ékaïser","nameEn":"Kommo-o","types":["Dragon","Combat"],"rarity":"epic"},{"id":785,"name":"Tokorico","nameEn":"Tapu Koko","types":["Électrik","Fée"],"rarity":"legendary"},{"id":786,"name":"Tokopiyon","nameEn":"Tapu Lele","types":["Psy","Fée"],"rarity":"legendary"},{"id":787,"name":"Tokotoro","nameEn":"Tapu Bulu","types":["Plante","Fée"],"rarity":"legendary"},{"id":788,"name":"Tokopisco","nameEn":"Tapu Fini","types":["Eau","Fée"],"rarity":"legendary"},{"id":789,"name":"Cosmog","nameEn":"Cosmog","types":["Psy"],"rarity":"legendary"},{"id":790,"name":"Cosmovum","nameEn":"Cosmoem","types":["Psy"],"rarity":"legendary"},{"id":791,"name":"Solgaleo","nameEn":"Solgaleo","types":["Psy","Acier"],"rarity":"legendary"},{"id":792,"name":"Lunala","nameEn":"Lunala","types":["Psy","Spectre"],"rarity":"legendary"},{"id":793,"name":"Zéroïd","nameEn":"Nihilego","types":["Roche","Poison"],"rarity":"legendary"},{"id":794,"name":"Mouscoto","nameEn":"Buzzwole","types":["Insecte","Combat"],"rarity":"legendary"},{"id":795,"name":"Cancrelove","nameEn":"Pheromosa","types":["Insecte","Combat"],"rarity":"legendary"},{"id":796,"name":"Câblifère","nameEn":"Xurkitree","types":["Électrik"],"rarity":"legendary"},{"id":797,"name":"Bamboiselle","nameEn":"Celesteela","types":["Acier","Vol"],"rarity":"legendary"},{"id":798,"name":"Katagami","nameEn":"Kartana","types":["Plante","Acier"],"rarity":"legendary"},{"id":799,"name":"Engloutyran","nameEn":"Guzzlord","types":["Ténèbres","Dragon"],"rarity":"legendary"},{"id":800,"name":"Necrozma","nameEn":"Necrozma","types":["Psy"],"rarity":"legendary"},{"id":801,"name":"Magearna","nameEn":"Magearna","types":["Acier","Fée"],"rarity":"legendary"},{"id":802,"name":"Marshadow","nameEn":"Marshadow","types":["Combat","Spectre"],"rarity":"legendary"},{"id":803,"name":"Vémini","nameEn":"Poipole","types":["Poison"],"rarity":"legendary"},{"id":804,"name":"Mandrillon","nameEn":"Naganadel","types":["Poison","Dragon"],"rarity":"legendary"},{"id":805,"name":"Ama-Ama","nameEn":"Stakataka","types":["Roche","Acier"],"rarity":"legendary"},{"id":806,"name":"Pierroteknik","nameEn":"Blacephalon","types":["Feu","Spectre"],"rarity":"legendary"},{"id":807,"name":"Zeraora","nameEn":"Zeraora","types":["Électrik"],"rarity":"legendary"},{"id":808,"name":"Meltan","nameEn":"Meltan","types":["Acier"],"rarity":"legendary"},{"id":809,"name":"Melmetal","nameEn":"Melmetal","types":["Acier"],"rarity":"legendary"},{"id":810,"name":"Ouistempo","nameEn":"Grookey","types":["Plante"],"rarity":"uncommon"},{"id":811,"name":"Badabouin","nameEn":"Thwackey","types":["Plante"],"rarity":"uncommon"},{"id":812,"name":"Gorythmic","nameEn":"Rillaboom","types":["Plante"],"rarity":"rare"},{"id":813,"name":"Flambino","nameEn":"Scorbunny","types":["Feu"],"rarity":"uncommon"},{"id":814,"name":"Lapyro","nameEn":"Raboot","types":["Feu"],"rarity":"uncommon"},{"id":815,"name":"Pyrobut","nameEn":"Cinderace","types":["Feu"],"rarity":"rare"},{"id":816,"name":"Larméléon","nameEn":"Sobble","types":["Eau"],"rarity":"uncommon"},{"id":817,"name":"Arrozard","nameEn":"Drizzile","types":["Eau"],"rarity":"uncommon"},{"id":818,"name":"Lézargus","nameEn":"Inteleon","types":["Eau"],"rarity":"rare"},{"id":819,"name":"Rongourmand","nameEn":"Skwovet","types":["Normal"],"rarity":"common"},{"id":820,"name":"Rongrigou","nameEn":"Greedent","types":["Normal"],"rarity":"uncommon"},{"id":821,"name":"Minisange","nameEn":"Rookidee","types":["Vol"],"rarity":"common"},{"id":822,"name":"Bleuseille","nameEn":"Corvisquire","types":["Vol"],"rarity":"uncommon"},{"id":823,"name":"Corvaillus","nameEn":"Corviknight","types":["Vol","Acier"],"rarity":"rare"},{"id":824,"name":"Larvadar","nameEn":"Blipbug","types":["Insecte"],"rarity":"common"},{"id":825,"name":"Coléodôme","nameEn":"Dottler","types":["Insecte","Psy"],"rarity":"uncommon"},{"id":826,"name":"Astronelle","nameEn":"Orbeetle","types":["Insecte","Psy"],"rarity":"rare"},{"id":827,"name":"Goupilou","nameEn":"Nickit","types":["Ténèbres"],"rarity":"common"},{"id":828,"name":"Roublenard","nameEn":"Thievul","types":["Ténèbres"],"rarity":"uncommon"},{"id":829,"name":"Tournicoton","nameEn":"Gossifleur","types":["Plante"],"rarity":"common"},{"id":830,"name":"Blancoton","nameEn":"Eldegoss","types":["Plante"],"rarity":"uncommon"},{"id":831,"name":"Moumouton","nameEn":"Wooloo","types":["Normal"],"rarity":"common"},{"id":832,"name":"Moumouflon","nameEn":"Dubwool","types":["Normal"],"rarity":"uncommon"},{"id":833,"name":"Khélocrok","nameEn":"Chewtle","types":["Eau"],"rarity":"common"},{"id":834,"name":"Torgamord","nameEn":"Drednaw","types":["Eau","Roche"],"rarity":"uncommon"},{"id":835,"name":"Voltoutou","nameEn":"Yamper","types":["Électrik"],"rarity":"common"},{"id":836,"name":"Fulgudog","nameEn":"Boltund","types":["Électrik"],"rarity":"uncommon"},{"id":837,"name":"Charbi","nameEn":"Rolycoly","types":["Roche"],"rarity":"common"},{"id":838,"name":"Wagomine","nameEn":"Carkol","types":["Roche","Feu"],"rarity":"uncommon"},{"id":839,"name":"Monthracite","nameEn":"Coalossal","types":["Roche","Feu"],"rarity":"rare"},{"id":840,"name":"Verpom","nameEn":"Applin","types":["Plante","Dragon"],"rarity":"common"},{"id":841,"name":"Pomdrapi","nameEn":"Flapple","types":["Plante","Dragon"],"rarity":"uncommon"},{"id":842,"name":"Dratatin","nameEn":"Appletun","types":["Plante","Dragon"],"rarity":"uncommon"},{"id":843,"name":"Dunaja","nameEn":"Silicobra","types":["Sol"],"rarity":"common"},{"id":844,"name":"Dunaconda","nameEn":"Sandaconda","types":["Sol"],"rarity":"uncommon"},{"id":845,"name":"Nigosier","nameEn":"Cramorant","types":["Vol","Eau"],"rarity":"common"},{"id":846,"name":"Embrochet","nameEn":"Arrokuda","types":["Eau"],"rarity":"common"},{"id":847,"name":"Hastacuda","nameEn":"Barraskewda","types":["Eau"],"rarity":"uncommon"},{"id":848,"name":"Toxizap","nameEn":"Toxel","types":["Électrik","Poison"],"rarity":"common"},{"id":849,"name":"Salarsen","nameEn":"Toxtricity","types":["Électrik","Poison"],"rarity":"rare"},{"id":850,"name":"Grillepattes","nameEn":"Sizzlipede","types":["Feu","Insecte"],"rarity":"common"},{"id":851,"name":"Scolocendre","nameEn":"Centiskorch","types":["Feu","Insecte"],"rarity":"uncommon"},{"id":852,"name":"Poulpaf","nameEn":"Clobbopus","types":["Combat"],"rarity":"common"},{"id":853,"name":"Krakos","nameEn":"Grapploct","types":["Combat"],"rarity":"uncommon"},{"id":854,"name":"Théffroi","nameEn":"Sinistea","types":["Spectre"],"rarity":"common"},{"id":855,"name":"Polthégeist","nameEn":"Polteageist","types":["Spectre"],"rarity":"uncommon"},{"id":856,"name":"Bibichut","nameEn":"Hatenna","types":["Psy"],"rarity":"common"},{"id":857,"name":"Chapotus","nameEn":"Hattrem","types":["Psy"],"rarity":"uncommon"},{"id":858,"name":"Sorcilence","nameEn":"Hatterene","types":["Psy","Fée"],"rarity":"rare"},{"id":859,"name":"Grimalin","nameEn":"Impidimp","types":["Ténèbres","Fée"],"rarity":"common"},{"id":860,"name":"Fourbelin","nameEn":"Morgrem","types":["Ténèbres","Fée"],"rarity":"uncommon"},{"id":861,"name":"Angoliath","nameEn":"Grimmsnarl","types":["Ténèbres","Fée"],"rarity":"rare"},{"id":862,"name":"Ixon","nameEn":"Obstagoon","types":["Ténèbres","Normal"],"rarity":"rare"},{"id":863,"name":"Berserkatt","nameEn":"Perrserker","types":["Acier"],"rarity":"common"},{"id":864,"name":"Corayôme","nameEn":"Cursola","types":["Spectre"],"rarity":"uncommon"},{"id":865,"name":"Palarticho","nameEn":"Sirfetch'd","types":["Combat"],"rarity":"rare"},{"id":866,"name":"M. Glaquette","nameEn":"Mr. Rime","types":["Glace","Psy"],"rarity":"uncommon"},{"id":867,"name":"Tutétékri","nameEn":"Runerigus","types":["Sol","Spectre"],"rarity":"uncommon"},{"id":868,"name":"Crèmy","nameEn":"Milcery","types":["Fée"],"rarity":"common"},{"id":869,"name":"Charmilly","nameEn":"Alcremie","types":["Fée"],"rarity":"uncommon"},{"id":870,"name":"Hexadron","nameEn":"Falinks","types":["Combat"],"rarity":"rare"},{"id":871,"name":"Wattapik","nameEn":"Pincurchin","types":["Électrik"],"rarity":"common"},{"id":872,"name":"Frissonille","nameEn":"Snom","types":["Glace","Insecte"],"rarity":"rare"},{"id":873,"name":"Beldeneige","nameEn":"Frosmoth","types":["Glace","Insecte"],"rarity":"common"},{"id":874,"name":"Dolman","nameEn":"Stonjourner","types":["Roche"],"rarity":"uncommon"},{"id":875,"name":"Bekaglaçon","nameEn":"Eiscue","types":["Glace"],"rarity":"uncommon"},{"id":876,"name":"Wimessir","nameEn":"Indeedee","types":["Psy","Normal"],"rarity":"rare"},{"id":877,"name":"Morpeko","nameEn":"Morpeko","types":["Électrik","Ténèbres"],"rarity":"common"},{"id":878,"name":"Charibari","nameEn":"Cufant","types":["Acier"],"rarity":"rare"},{"id":879,"name":"Pachyradjah","nameEn":"Copperajah","types":["Acier"],"rarity":"rare"},{"id":880,"name":"Galvagon","nameEn":"Dracozolt","types":["Électrik","Dragon"],"rarity":"rare"},{"id":881,"name":"Galvagla","nameEn":"Arctozolt","types":["Électrik","Glace"],"rarity":"rare"},{"id":882,"name":"Hydragon","nameEn":"Dracovish","types":["Eau","Dragon"],"rarity":"rare"},{"id":883,"name":"Hydragla","nameEn":"Arctovish","types":["Eau","Glace"],"rarity":"rare"},{"id":884,"name":"Duralugon","nameEn":"Duraludon","types":["Acier","Dragon"],"rarity":"common"},{"id":885,"name":"Fantyrm","nameEn":"Dreepy","types":["Dragon","Spectre"],"rarity":"epic"},{"id":886,"name":"Dispareptil","nameEn":"Drakloak","types":["Dragon","Spectre"],"rarity":"epic"},{"id":887,"name":"Lanssorien","nameEn":"Dragapult","types":["Dragon","Spectre"],"rarity":"epic"},{"id":888,"name":"Zacian","nameEn":"Zacian","types":["Fée"],"rarity":"legendary"},{"id":889,"name":"Zamazenta","nameEn":"Zamazenta","types":["Combat"],"rarity":"legendary"},{"id":890,"name":"Éthernatos","nameEn":"Eternatus","types":["Poison","Dragon"],"rarity":"legendary"},{"id":891,"name":"Wushours","nameEn":"Kubfu","types":["Combat"],"rarity":"legendary"},{"id":892,"name":"Shifours","nameEn":"Urshifu","types":["Combat","Ténèbres"],"rarity":"legendary"},{"id":893,"name":"Zarude","nameEn":"Zarude","types":["Ténèbres","Plante"],"rarity":"legendary"},{"id":894,"name":"Regieleki","nameEn":"Regieleki","types":["Électrik"],"rarity":"legendary"},{"id":895,"name":"Regidrago","nameEn":"Regidrago","types":["Dragon"],"rarity":"legendary"},{"id":896,"name":"Blizzeval","nameEn":"Glastrier","types":["Glace"],"rarity":"legendary"},{"id":897,"name":"Spectreval","nameEn":"Spectrier","types":["Spectre"],"rarity":"legendary"},{"id":898,"name":"Sylveroy","nameEn":"Calyrex","types":["Psy","Plante"],"rarity":"legendary"},{"id":899,"name":"Cerbyllin","nameEn":"Wyrdeer","types":["Normal","Psy"],"rarity":"common"},{"id":900,"name":"Hachécateur","nameEn":"Kleavor","types":["Insecte","Roche"],"rarity":"common"},{"id":901,"name":"Ursaking","nameEn":"Ursaluna","types":["Sol","Normal"],"rarity":"epic"},{"id":902,"name":"Paragruel","nameEn":"Basculegion","types":["Eau","Spectre"],"rarity":"epic"},{"id":903,"name":"Farfurex","nameEn":"Sneasler","types":["Combat","Poison"],"rarity":"epic"},{"id":904,"name":"Qwilpik","nameEn":"Overqwil","types":["Ténèbres","Poison"],"rarity":"epic"},{"id":905,"name":"Amovénus","nameEn":"Enamorus","types":["Fée","Vol"],"rarity":"legendary"},{"id":906,"name":"Poussacha","nameEn":"Sprigatito","types":["Plante"],"rarity":"uncommon"},{"id":907,"name":"Matourgeon","nameEn":"Floragato","types":["Plante"],"rarity":"uncommon"},{"id":908,"name":"Miascarade","nameEn":"Meowscarada","types":["Plante","Ténèbres"],"rarity":"rare"},{"id":909,"name":"Chochodile","nameEn":"Fuecoco","types":["Feu"],"rarity":"uncommon"},{"id":910,"name":"Crocogril","nameEn":"Crocalor","types":["Feu"],"rarity":"uncommon"},{"id":911,"name":"Flâmigator","nameEn":"Skeledirge","types":["Feu","Spectre"],"rarity":"rare"},{"id":912,"name":"Coiffeton","nameEn":"Quaxly","types":["Eau"],"rarity":"uncommon"},{"id":913,"name":"Canarbello","nameEn":"Quaxwell","types":["Eau"],"rarity":"uncommon"},{"id":914,"name":"Palmaval","nameEn":"Quaquaval","types":["Eau","Combat"],"rarity":"rare"},{"id":915,"name":"Gourmelet","nameEn":"Lechonk","types":["Normal"],"rarity":"common"},{"id":916,"name":"Fragroin","nameEn":"Oinkologne","types":["Normal"],"rarity":"uncommon"},{"id":917,"name":"Tissenboule","nameEn":"Tarountula","types":["Insecte"],"rarity":"common"},{"id":918,"name":"Filentrappe","nameEn":"Spidops","types":["Insecte"],"rarity":"uncommon"},{"id":919,"name":"Lilliterelle","nameEn":"Nymble","types":["Insecte"],"rarity":"common"},{"id":920,"name":"Gambex","nameEn":"Lokix","types":["Insecte","Ténèbres"],"rarity":"uncommon"},{"id":921,"name":"Pohm","nameEn":"Pawmi","types":["Électrik"],"rarity":"common"},{"id":922,"name":"Pohmotte","nameEn":"Pawmo","types":["Électrik","Combat"],"rarity":"uncommon"},{"id":923,"name":"Pohmarmotte","nameEn":"Pawmot","types":["Électrik","Combat"],"rarity":"rare"},{"id":924,"name":"Compagnol","nameEn":"Tandemaus","types":["Normal"],"rarity":"common"},{"id":925,"name":"Famignol","nameEn":"Maushold","types":["Normal"],"rarity":"uncommon"},{"id":926,"name":"Pâtachiot","nameEn":"Fidough","types":["Fée"],"rarity":"common"},{"id":927,"name":"Briochien","nameEn":"Dachsbun","types":["Fée"],"rarity":"uncommon"},{"id":928,"name":"Olivini","nameEn":"Smoliv","types":["Plante","Normal"],"rarity":"common"},{"id":929,"name":"Olivado","nameEn":"Dolliv","types":["Plante","Normal"],"rarity":"uncommon"},{"id":930,"name":"Arboliva","nameEn":"Arboliva","types":["Plante","Normal"],"rarity":"rare"},{"id":931,"name":"Tapatoès","nameEn":"Squawkabilly","types":["Normal","Vol"],"rarity":"uncommon"},{"id":932,"name":"Selutin","nameEn":"Nacli","types":["Roche"],"rarity":"common"},{"id":933,"name":"Amassel","nameEn":"Naclstack","types":["Roche"],"rarity":"uncommon"},{"id":934,"name":"Gigansel","nameEn":"Garganacl","types":["Roche"],"rarity":"rare"},{"id":935,"name":"Charbambin","nameEn":"Charcadet","types":["Feu"],"rarity":"common"},{"id":936,"name":"Carmadura","nameEn":"Armarouge","types":["Feu","Psy"],"rarity":"rare"},{"id":937,"name":"Malvalame","nameEn":"Ceruledge","types":["Feu","Spectre"],"rarity":"rare"},{"id":938,"name":"Têtampoule","nameEn":"Tadbulb","types":["Électrik"],"rarity":"common"},{"id":939,"name":"Ampibidou","nameEn":"Bellibolt","types":["Électrik"],"rarity":"common"},{"id":940,"name":"Zapétrel","nameEn":"Wattrel","types":["Électrik","Vol"],"rarity":"common"},{"id":941,"name":"Fulgulairo","nameEn":"Kilowattrel","types":["Électrik","Vol"],"rarity":"uncommon"},{"id":942,"name":"Grondogue","nameEn":"Maschiff","types":["Ténèbres"],"rarity":"common"},{"id":943,"name":"Dogrino","nameEn":"Mabosstiff","types":["Ténèbres"],"rarity":"uncommon"},{"id":944,"name":"Gribouraigne","nameEn":"Shroodle","types":["Poison","Normal"],"rarity":"common"},{"id":945,"name":"Tag-Tag","nameEn":"Grafaiai","types":["Poison","Normal"],"rarity":"uncommon"},{"id":946,"name":"Virovent","nameEn":"Bramblin","types":["Plante","Spectre"],"rarity":"common"},{"id":947,"name":"Virevorreur","nameEn":"Brambleghast","types":["Plante","Spectre"],"rarity":"uncommon"},{"id":948,"name":"Terracool","nameEn":"Toedscool","types":["Sol","Plante"],"rarity":"common"},{"id":949,"name":"Terracruel","nameEn":"Toedscruel","types":["Sol","Plante"],"rarity":"uncommon"},{"id":950,"name":"Craparoi","nameEn":"Klawf","types":["Roche"],"rarity":"uncommon"},{"id":951,"name":"Pimito","nameEn":"Capsakid","types":["Plante"],"rarity":"common"},{"id":952,"name":"Scovilain","nameEn":"Scovillain","types":["Plante","Feu"],"rarity":"uncommon"},{"id":953,"name":"Léboulérou","nameEn":"Rellor","types":["Insecte"],"rarity":"common"},{"id":954,"name":"Bérasca","nameEn":"Rabsca","types":["Insecte","Psy"],"rarity":"uncommon"},{"id":955,"name":"Flotillon","nameEn":"Flittle","types":["Psy"],"rarity":"common"},{"id":956,"name":"Cléopsytra","nameEn":"Espathra","types":["Psy"],"rarity":"uncommon"},{"id":957,"name":"Forgerette","nameEn":"Tinkatink","types":["Fée","Acier"],"rarity":"common"},{"id":958,"name":"Forgella","nameEn":"Tinkatuff","types":["Fée","Acier"],"rarity":"uncommon"},{"id":959,"name":"Forgelina","nameEn":"Tinkaton","types":["Fée","Acier"],"rarity":"rare"},{"id":960,"name":"Taupikeau","nameEn":"Wiglett","types":["Eau"],"rarity":"common"},{"id":961,"name":"Triopikeau","nameEn":"Wugtrio","types":["Eau"],"rarity":"common"},{"id":962,"name":"Lestombaile","nameEn":"Bombirdier","types":["Vol","Ténèbres"],"rarity":"uncommon"},{"id":963,"name":"Dofin","nameEn":"Finizen","types":["Eau"],"rarity":"common"},{"id":964,"name":"Superdofin","nameEn":"Palafin","types":["Eau"],"rarity":"rare"},{"id":965,"name":"Vrombi","nameEn":"Varoom","types":["Acier","Poison"],"rarity":"common"},{"id":966,"name":"Vrombotor","nameEn":"Revavroom","types":["Acier","Poison"],"rarity":"rare"},{"id":967,"name":"Motorizard","nameEn":"Cyclizar","types":["Dragon","Normal"],"rarity":"common"},{"id":968,"name":"Ferdeter","nameEn":"Orthworm","types":["Acier"],"rarity":"rare"},{"id":969,"name":"Germéclat","nameEn":"Glimmet","types":["Roche","Poison"],"rarity":"uncommon"},{"id":970,"name":"Floréclat","nameEn":"Glimmora","types":["Roche","Poison"],"rarity":"rare"},{"id":971,"name":"Toutombe","nameEn":"Greavard","types":["Spectre"],"rarity":"common"},{"id":972,"name":"Tomberro","nameEn":"Houndstone","types":["Spectre"],"rarity":"uncommon"},{"id":973,"name":"Flamenroule","nameEn":"Flamigo","types":["Vol","Combat"],"rarity":"common"},{"id":974,"name":"Piétacé","nameEn":"Cetoddle","types":["Glace"],"rarity":"common"},{"id":975,"name":"Balbalèze","nameEn":"Cetitan","types":["Glace"],"rarity":"uncommon"},{"id":976,"name":"Délestin","nameEn":"Veluza","types":["Eau","Psy"],"rarity":"common"},{"id":977,"name":"Oyacata","nameEn":"Dondozo","types":["Eau"],"rarity":"rare"},{"id":978,"name":"Nigirigon","nameEn":"Tatsugiri","types":["Dragon","Eau"],"rarity":"rare"},{"id":979,"name":"Courrousinge","nameEn":"Annihilape","types":["Combat","Spectre"],"rarity":"epic"},{"id":980,"name":"Terraiste","nameEn":"Clodsire","types":["Poison","Sol"],"rarity":"rare"},{"id":981,"name":"Farigiraf","nameEn":"Farigiraf","types":["Normal","Psy"],"rarity":"rare"},{"id":982,"name":"Deusolourdo","nameEn":"Dudunsparce","types":["Normal"],"rarity":"rare"},{"id":983,"name":"Scalpereur","nameEn":"Kingambit","types":["Ténèbres","Acier"],"rarity":"epic"},{"id":984,"name":"Fort-Ivoire","nameEn":"Great Tusk","types":["Sol","Combat"],"rarity":"epic"},{"id":985,"name":"Hurle-Queue","nameEn":"Scream Tail","types":["Fée","Psy"],"rarity":"epic"},{"id":986,"name":"Fongus-Furie","nameEn":"Brute Bonnet","types":["Plante","Ténèbres"],"rarity":"epic"},{"id":987,"name":"Flotte-Mèche","nameEn":"Flutter Mane","types":["Spectre","Fée"],"rarity":"epic"},{"id":988,"name":"Rampe-Ailes","nameEn":"Slither Wing","types":["Insecte","Combat"],"rarity":"epic"},{"id":989,"name":"Pelage-Sablé","nameEn":"Sandy Shocks","types":["Électrik","Sol"],"rarity":"epic"},{"id":990,"name":"Roue-de-Fer","nameEn":"Iron Treads","types":["Sol","Acier"],"rarity":"epic"},{"id":991,"name":"Hotte-de-Fer","nameEn":"Iron Bundle","types":["Glace","Eau"],"rarity":"epic"},{"id":992,"name":"Paume-de-Fer","nameEn":"Iron Hands","types":["Combat","Électrik"],"rarity":"epic"},{"id":993,"name":"Têtes-de-Fer","nameEn":"Iron Jugulis","types":["Ténèbres","Vol"],"rarity":"epic"},{"id":994,"name":"Mite-de-Fer","nameEn":"Iron Moth","types":["Feu","Poison"],"rarity":"epic"},{"id":995,"name":"Épine-de-Fer","nameEn":"Iron Thorns","types":["Roche","Électrik"],"rarity":"epic"},{"id":996,"name":"Frigodo","nameEn":"Frigibax","types":["Dragon","Glace"],"rarity":"epic"},{"id":997,"name":"Cryodo","nameEn":"Arctibax","types":["Dragon","Glace"],"rarity":"epic"},{"id":998,"name":"Glaivodo","nameEn":"Baxcalibur","types":["Dragon","Glace"],"rarity":"epic"},{"id":999,"name":"Mordudor","nameEn":"Gimmighoul","types":["Spectre"],"rarity":"epic"},{"id":1000,"name":"Gromago","nameEn":"Gholdengo","types":["Acier","Spectre"],"rarity":"epic"},{"id":1001,"name":"Chongjian","nameEn":"Wo-Chien","types":["Ténèbres","Plante"],"rarity":"legendary"},{"id":1002,"name":"Baojian","nameEn":"Chien-Pao","types":["Ténèbres","Glace"],"rarity":"legendary"},{"id":1003,"name":"Dinglu","nameEn":"Ting-Lu","types":["Ténèbres","Sol"],"rarity":"legendary"},{"id":1004,"name":"Yuyu","nameEn":"Chi-Yu","types":["Ténèbres","Feu"],"rarity":"legendary"},{"id":1005,"name":"Rugit-Lune","nameEn":"Roaring Moon","types":["Dragon","Ténèbres"],"rarity":"epic"},{"id":1006,"name":"Garde-de-Fer","nameEn":"Iron Valiant","types":["Fée","Combat"],"rarity":"epic"},{"id":1007,"name":"Koraidon","nameEn":"Koraidon","types":["Combat","Dragon"],"rarity":"legendary"},{"id":1008,"name":"Miraidon","nameEn":"Miraidon","types":["Électrik","Dragon"],"rarity":"legendary"},{"id":1009,"name":"Serpente-Eau","nameEn":"Walking Wake","types":["Eau","Dragon"],"rarity":"legendary"},{"id":1010,"name":"Vert-de-Fer","nameEn":"Iron Leaves","types":["Plante","Psy"],"rarity":"legendary"},{"id":1011,"name":"Pomdramour","nameEn":"Dipplin","types":["Plante","Dragon"],"rarity":"common"},{"id":1012,"name":"Poltchageist","nameEn":"Poltchageist","types":["Plante","Spectre"],"rarity":"common"},{"id":1013,"name":"Théffroyable","nameEn":"Sinistcha","types":["Plante","Spectre"],"rarity":"common"},{"id":1014,"name":"Félicanis","nameEn":"Okidogi","types":["Poison","Combat"],"rarity":"legendary"},{"id":1015,"name":"Fortusimia","nameEn":"Munkidori","types":["Poison","Psy"],"rarity":"legendary"},{"id":1016,"name":"Favianos","nameEn":"Fezandipiti","types":["Poison","Fée"],"rarity":"legendary"},{"id":1017,"name":"Ogerpon","nameEn":"Ogerpon","types":["Plante"],"rarity":"legendary"},{"id":1018,"name":"Pondralugon","nameEn":"Archaludon","types":["Acier","Dragon"],"rarity":"epic"},{"id":1019,"name":"Pomdorochi","nameEn":"Hydrapple","types":["Plante","Dragon"],"rarity":"epic"},{"id":1020,"name":"Feu-Perçant","nameEn":"Gouging Fire","types":["Feu","Dragon"],"rarity":"legendary"},{"id":1021,"name":"Ire-Foudre","nameEn":"Raging Bolt","types":["Électrik","Dragon"],"rarity":"legendary"},{"id":1022,"name":"Roc-de-Fer","nameEn":"Iron Boulder","types":["Roche","Psy"],"rarity":"legendary"},{"id":1023,"name":"Chef-de-Fer","nameEn":"Iron Crown","types":["Acier","Psy"],"rarity":"legendary"},{"id":1024,"name":"Terapagos","nameEn":"Terapagos","types":["Normal"],"rarity":"legendary"},{"id":1025,"name":"Pêchaminus","nameEn":"Pecharunt","types":["Poison","Spectre"],"rarity":"legendary"}];

const POKEMON_BY_ID = new Map(POKEMON_DATABASE.map(p => [p.id, p]));

// Simplified Chinese names for all 1025 Pokémon, indexed by National Pokédex number - 1 (from PokeAPI zh-Hans).
const POKEMON_NAME_ZH = [
  "妙蛙种子", "妙蛙草", "妙蛙花", "小火龙", "火恐龙", "喷火龙", "杰尼龟", "卡咪龟", "水箭龟", "绿毛虫", "铁甲蛹", "巴大蝶", "独角虫", "铁壳蛹", "大针蜂", "波波",
  "比比鸟", "大比鸟", "小拉达", "拉达", "烈雀", "大嘴雀", "阿柏蛇", "阿柏怪", "皮卡丘", "雷丘", "穿山鼠", "穿山王", "尼多兰", "尼多娜", "尼多后", "尼多朗",
  "尼多力诺", "尼多王", "皮皮", "皮可西", "六尾", "九尾", "胖丁", "胖可丁", "超音蝠", "大嘴蝠", "走路草", "臭臭花", "霸王花", "派拉斯", "派拉斯特", "毛球",
  "摩鲁蛾", "地鼠", "三地鼠", "喵喵", "猫老大", "可达鸭", "哥达鸭", "猴怪", "火暴猴", "卡蒂狗", "风速狗", "蚊香蝌蚪", "蚊香君", "蚊香泳士", "凯西", "勇基拉",
  "胡地", "腕力", "豪力", "怪力", "喇叭芽", "口呆花", "大食花", "玛瑙水母", "毒刺水母", "小拳石", "隆隆石", "隆隆岩", "小火马", "烈焰马", "呆呆兽", "呆壳兽",
  "小磁怪", "三合一磁怪", "大葱鸭", "嘟嘟", "嘟嘟利", "小海狮", "白海狮", "臭泥", "臭臭泥", "大舌贝", "刺甲贝", "鬼斯", "鬼斯通", "耿鬼", "大岩蛇", "催眠貘",
  "引梦貘人", "大钳蟹", "巨钳蟹", "霹雳电球", "顽皮雷弹", "蛋蛋", "椰蛋树", "卡拉卡拉", "嘎啦嘎啦", "飞腿郎", "快拳郎", "大舌头", "瓦斯弹", "双弹瓦斯", "独角犀牛", "钻角犀兽",
  "吉利蛋", "蔓藤怪", "袋兽", "墨海马", "海刺龙", "角金鱼", "金鱼王", "海星星", "宝石海星", "魔墙人偶", "飞天螳螂", "迷唇姐", "电击兽", "鸭嘴火兽", "凯罗斯", "肯泰罗",
  "鲤鱼王", "暴鲤龙", "拉普拉斯", "百变怪", "伊布", "水伊布", "雷伊布", "火伊布", "多边兽", "菊石兽", "多刺菊石兽", "化石盔", "镰刀盔", "化石翼龙", "卡比兽", "急冻鸟",
  "闪电鸟", "火焰鸟", "迷你龙", "哈克龙", "快龙", "超梦", "梦幻", "菊草叶", "月桂叶", "大竺葵", "火球鼠", "火岩鼠", "火暴兽", "小锯鳄", "蓝鳄", "大力鳄",
  "尾立", "大尾立", "咕咕", "猫头夜鹰", "芭瓢虫", "安瓢虫", "圆丝蛛", "阿利多斯", "叉字蝠", "灯笼鱼", "电灯怪", "皮丘", "皮宝宝", "宝宝丁", "波克比", "波克基古",
  "天然雀", "天然鸟", "咩利羊", "茸茸羊", "电龙", "美丽花", "玛力露", "玛力露丽", "树才怪", "蚊香蛙皇", "毽子草", "毽子花", "毽子棉", "长尾怪手", "向日种子", "向日花怪",
  "蜻蜻蜓", "乌波", "沼王", "太阳伊布", "月亮伊布", "黑暗鸦", "呆呆王", "梦妖", "未知图腾", "果然翁", "麒麟奇", "榛果球", "佛烈托斯", "土龙弟弟", "天蝎", "大钢蛇",
  "布鲁", "布鲁皇", "千针鱼", "巨钳螳螂", "壶壶", "赫拉克罗斯", "狃拉", "熊宝宝", "圈圈熊", "熔岩虫", "熔岩蜗牛", "小山猪", "长毛猪", "太阳珊瑚", "铁炮鱼", "章鱼桶",
  "信使鸟", "巨翅飞鱼", "盔甲鸟", "戴鲁比", "黑鲁加", "刺龙王", "小小象", "顿甲", "多边兽２型", "惊角鹿", "图图犬", "无畏小子", "战舞郎", "迷唇娃", "电击怪", "鸭嘴宝宝",
  "大奶罐", "幸福蛋", "雷公", "炎帝", "水君", "幼基拉斯", "沙基拉斯", "班基拉斯", "洛奇亚", "凤王", "时拉比", "木守宫", "森林蜥蜴", "蜥蜴王", "火稚鸡", "力壮鸡",
  "火焰鸡", "水跃鱼", "沼跃鱼", "巨沼怪", "土狼犬", "大狼犬", "蛇纹熊", "直冲熊", "刺尾虫", "甲壳茧", "狩猎凤蝶", "盾甲茧", "毒粉蛾", "莲叶童子", "莲帽小童", "乐天河童",
  "橡实果", "长鼻叶", "狡猾天狗", "傲骨燕", "大王燕", "长翅鸥", "大嘴鸥", "拉鲁拉丝", "奇鲁莉安", "沙奈朵", "溜溜糖球", "雨翅蛾", "蘑蘑菇", "斗笠菇", "懒人獭", "过动猿",
  "请假王", "土居忍士", "铁面忍者", "脱壳忍者", "咕妞妞", "吼爆弹", "爆音怪", "幕下力士", "铁掌力士", "露力丽", "朝北鼻", "向尾喵", "优雅猫", "勾魂眼", "大嘴娃", "可可多拉",
  "可多拉", "波士可多拉", "玛沙那", "恰雷姆", "落雷兽", "雷电兽", "正电拍拍", "负电拍拍", "电萤虫", "甜甜萤", "毒蔷薇", "溶食兽", "吞食兽", "利牙鱼", "巨牙鲨", "吼吼鲸",
  "吼鲸王", "呆火驼", "喷火驼", "煤炭龟", "跳跳猪", "噗噗猪", "晃晃斑", "大颚蚁", "超音波幼虫", "沙漠蜻蜓", "刺球仙人掌", "梦歌仙人掌", "青绵鸟", "七夕青鸟", "猫鼬斩", "饭匙蛇",
  "月石", "太阳岩", "泥泥鳅", "鲶鱼王", "龙虾小兵", "铁螯龙虾", "天秤偶", "念力土偶", "触手百合", "摇篮百合", "太古羽虫", "太古盔甲", "丑丑鱼", "美纳斯", "飘浮泡泡", "变隐龙",
  "怨影娃娃", "诅咒娃娃", "夜巡灵", "彷徨夜灵", "热带龙", "风铃铃", "阿勃梭鲁", "小果然", "雪童子", "冰鬼护", "海豹球", "海魔狮", "帝牙海狮", "珍珠贝", "猎斑鱼", "樱花鱼",
  "古空棘鱼", "爱心鱼", "宝贝龙", "甲壳龙", "暴飞龙", "铁哑铃", "金属怪", "巨金怪", "雷吉洛克", "雷吉艾斯", "雷吉斯奇鲁", "拉帝亚斯", "拉帝欧斯", "盖欧卡", "固拉多", "烈空坐",
  "基拉祈", "代欧奇希斯", "草苗龟", "树林龟", "土台龟", "小火焰猴", "猛火猴", "烈焰猴", "波加曼", "波皇子", "帝王拿波", "姆克儿", "姆克鸟", "姆克鹰", "大牙狸", "大尾狸",
  "圆法师", "音箱蟀", "小猫怪", "勒克猫", "伦琴猫", "含羞苞", "罗丝雷朵", "头盖龙", "战槌龙", "盾甲龙", "护城龙", "结草儿", "结草贵妇", "绅士蛾", "三蜜蜂", "蜂女王",
  "帕奇利兹", "泳圈鼬", "浮潜鼬", "樱花宝", "樱花儿", "无壳海兔", "海兔兽", "双尾怪手", "飘飘球", "随风球", "卷卷耳", "长耳兔", "梦妖魔", "乌鸦头头", "魅力喵", "东施喵",
  "铃铛响", "臭鼬噗", "坦克臭鼬", "铜镜怪", "青铜钟", "盆才怪", "魔尼尼", "小福蛋", "聒噪鸟", "花岩怪", "圆陆鲨", "尖牙陆鲨", "烈咬陆鲨", "小卡比兽", "利欧路", "路卡利欧",
  "沙河马", "河马兽", "钳尾蝎", "龙王蝎", "不良蛙", "毒骷蛙", "尖牙笼", "荧光鱼", "霓虹鱼", "小球飞鱼", "雪笠怪", "暴雪王", "玛狃拉", "自爆磁怪", "大舌舔", "超甲狂犀",
  "巨蔓藤", "电击魔兽", "鸭嘴炎兽", "波克基斯", "远古巨蜓", "叶伊布", "冰伊布", "天蝎王", "象牙猪", "多边兽乙型", "艾路雷朵", "大朝北鼻", "黑夜魔灵", "雪妖女", "洛托姆", "由克希",
  "艾姆利多", "亚克诺姆", "帝牙卢卡", "帕路奇亚", "席多蓝恩", "雷吉奇卡斯", "骑拉帝纳", "克雷色利亚", "霏欧纳", "玛纳霏", "达克莱伊", "谢米", "阿尔宙斯", "比克提尼", "藤藤蛇", "青藤蛇",
  "君主蛇", "暖暖猪", "炒炒猪", "炎武王", "水水獭", "双刃丸", "大剑鬼", "探探鼠", "步哨鼠", "小约克", "哈约克", "长毛狗", "扒手猫", "酷豹", "花椰猴", "花椰猿",
  "爆香猴", "爆香猿", "冷水猴", "冷水猿", "食梦梦", "梦梦蚀", "豆豆鸽", "咕咕鸽", "高傲雉鸡", "斑斑马", "雷电斑马", "石丸子", "地幔岩", "庞岩怪", "滚滚蝙蝠", "心蝙蝠",
  "螺钉地鼠", "龙头地鼠", "差不多娃娃", "搬运小匠", "铁骨土人", "修建老匠", "圆蝌蚪", "蓝蟾蜍", "蟾蜍王", "投摔鬼", "打击鬼", "虫宝包", "宝包茧", "保姆虫", "百足蜈蚣", "车轮球",
  "蜈蚣王", "木棉球", "风妖精", "百合根娃娃", "裙儿小姐", "野蛮鲈鱼", "黑眼鳄", "混混鳄", "流氓鳄", "火红不倒翁", "达摩狒狒", "沙铃仙人掌", "石居蟹", "岩殿居蟹", "滑滑小子", "头巾混混",
  "象征鸟", "哭哭面具", "迭失棺", "原盖海龟", "肋骨海龟", "始祖小鸟", "始祖大鸟", "破破袋", "灰尘山", "索罗亚", "索罗亚克", "泡沫栗鼠", "奇诺栗鼠", "哥德宝宝", "哥德小童", "哥德小姐",
  "单卵细胞球", "双卵细胞球", "人造细胞卵", "鸭宝宝", "舞天鹅", "迷你冰", "多多冰", "双倍多多冰", "四季鹿", "萌芽鹿", "电飞鼠", "盖盖虫", "骑士蜗牛", "哎呀球菇", "败露球菇", "轻飘飘",
  "胖嘟嘟", "保姆曼波", "电电虫", "电蜘蛛", "种子铁球", "坚果哑铃", "齿轮儿", "齿轮组", "齿轮怪", "麻麻小鱼", "麻麻鳗", "麻麻鳗鱼王", "小灰怪", "大宇怪", "烛光灵", "灯火幽灵",
  "水晶灯火灵", "牙牙", "斧牙龙", "双斧战龙", "喷嚏熊", "冻原熊", "几何雪花", "小嘴蜗", "敏捷虫", "泥巴鱼", "功夫鼬", "师父鼬", "赤面龙", "泥偶小人", "泥偶巨人", "驹刀小兵",
  "劈斩司令", "爆炸头水牛", "毛头小鹰", "勇士雄鹰", "秃鹰丫头", "秃鹰娜", "熔蚁兽", "铁蚁", "单首龙", "双首暴龙", "三首恶龙", "燃烧虫", "火神蛾", "勾帕路翁", "代拉基翁", "毕力吉翁",
  "龙卷云", "雷电云", "莱希拉姆", "捷克罗姆", "土地云", "酋雷姆", "凯路迪欧", "美洛耶塔", "盖诺赛克特", "哈力栗", "胖胖哈力", "布里卡隆", "火狐狸", "长尾火狐", "妖火红狐", "呱呱泡蛙",
  "呱头蛙", "甲贺忍蛙", "掘掘兔", "掘地兔", "小箭雀", "火箭雀", "烈箭鹰", "粉蝶虫", "粉蝶蛹", "彩粉蝶", "小狮狮", "火炎狮", "花蓓蓓", "花叶蒂", "花洁夫人", "坐骑小羊",
  "坐骑山羊", "顽皮熊猫", "霸道熊猫", "多丽米亚", "妙喵", "超能妙喵", "独剑鞘", "双剑鞘", "坚盾剑怪", "粉香香", "芳香精", "绵绵泡芙", "胖甜妮", "好啦鱿", "乌贼王", "龟脚脚",
  "龟足巨铠", "垃垃藻", "毒藻龙", "铁臂枪虾", "钢炮臂虾", "伞电蜥", "光电伞蜥", "宝宝暴龙", "怪颚龙", "冰雪龙", "冰雪巨龙", "仙子伊布", "摔角鹰人", "咚咚鼠", "小碎钻", "黏黏宝",
  "黏美儿", "黏美龙", "钥圈儿", "小木灵", "朽木妖", "南瓜精", "南瓜怪人", "冰宝", "冰岩怪", "嗡蝠", "音波龙", "哲尔尼亚斯", "伊裴尔塔尔", "基格尔德", "蒂安希", "胡帕",
  "波尔凯尼恩", "木木枭", "投羽枭", "狙射树枭", "火斑喵", "炎热喵", "炽焰咆哮虎", "球球海狮", "花漾海狮", "西狮海壬", "小笃儿", "喇叭啄鸟", "铳嘴大鸟", "猫鼬少", "猫鼬探长", "强颚鸡母虫",
  "虫电宝", "锹农炮虫", "好胜蟹", "好胜毛蟹", "花舞鸟", "萌虻", "蝶结萌虻", "岩狗狗", "鬃岩狼人", "弱丁鱼", "好坏星", "超坏星", "泥驴仔", "重泥挽马", "滴蛛", "滴蛛霸",
  "伪螳草", "兰螳花", "睡睡菇", "灯罩夜菇", "夜盗火蜥", "焰后蜥", "童偶熊", "穿着熊", "甜竹竹", "甜舞妮", "甜冷美后", "花疗环环", "智挥猩", "投掷猴", "胆小虫", "具甲武者",
  "沙丘娃", "噬沙堡爷", "拳海参", "属性：空", "银伴战兽", "小陨星", "树枕尾熊", "爆焰龟兽", "托戈德玛尔", "谜拟丘", "磨牙彩皮鱼", "老翁龙", "破破舵轮", "心鳞宝", "鳞甲龙", "杖尾鳞甲龙",
  "卡璞・鸣鸣", "卡璞・蝶蝶", "卡璞・哞哞", "卡璞・鳍鳍", "科斯莫古", "科斯莫姆", "索尔迦雷欧", "露奈雅拉", "虚吾伊德", "爆肌蚊", "费洛美螂", "电束木", "铁火辉夜", "纸御剑", "恶食大王", "奈克洛兹玛",
  "玛机雅娜", "玛夏多", "毒贝比", "四颚针龙", "垒磊石", "砰头小丑", "捷拉奥拉", "美录坦", "美录梅塔", "敲音猴", "啪咚猴", "轰擂金刚猩", "炎兔儿", "腾蹴小将", "闪焰王牌", "泪眼蜥",
  "变涩蜥", "千面避役", "贪心栗鼠", "藏饱栗鼠", "稚山雀", "蓝鸦", "钢铠鸦", "索侦虫", "天罩虫", "以欧路普", "狡小狐", "猾大狐", "幼棉棉", "白蓬蓬", "毛辫羊", "毛毛角羊",
  "咬咬龟", "暴噬龟", "来电汪", "逐电犬", "小炭仔", "大炭车", "巨炭山", "啃果虫", "苹裹龙", "丰蜜龙", "沙包蛇", "沙螺蟒", "古月鸟", "刺梭鱼", "戽斗尖梭", "电音婴",
  "颤弦蝾螈", "烧火蚣", "焚焰蚣", "拳拳蛸", "八爪武师", "来悲茶", "怖思壶", "迷布莉姆", "提布莉姆", "布莉姆温", "捣蛋小妖", "诈唬魔", "长毛巨魔", "堵拦熊", "喵头目", "魔灵珊瑚",
  "葱游兵", "踏冰人偶", "迭失板", "小仙奶", "霜奶仙", "列阵兵", "啪嚓海胆", "雪吞虫", "雪绒蛾", "巨石丁", "冰砌鹅", "爱管侍", "莫鲁贝可", "铜象", "大王铜象", "雷鸟龙",
  "雷鸟海兽", "鳃鱼龙", "鳃鱼海兽", "铝钢龙", "多龙梅西亚", "多龙奇", "多龙巴鲁托", "苍响", "藏玛然特", "无极汰那", "熊徒弟", "武道熊师", "萨戮德", "雷吉艾勒奇", "雷吉铎拉戈", "雪暴马",
  "灵幽马", "蕾冠王", "诡角鹿", "劈斧螳螂", "月月熊", "幽尾玄鱼", "大狃拉", "万针鱼", "眷恋云", "新叶喵", "蒂蕾喵", "魔幻假面喵", "呆火鳄", "炙烫鳄", "骨纹巨声鳄", "润水鸭",
  "涌跃鸭", "狂欢浪舞鸭", "爱吃豚", "飘香豚", "团珠蛛", "操陷蛛", "豆蟋蟀", "烈腿蝗", "布拨", "布土拨", "巴布土拨", "一对鼠", "一家鼠", "狗仔包", "麻花犬", "迷你芙",
  "奥利纽", "奥利瓦", "怒鹦哥", "盐石宝", "盐石垒", "盐石巨灵", "炭小侍", "红莲铠骑", "苍炎刃鬼", "光蚪仔", "电肚蛙", "电海燕", "大电海燕", "偶叫獒", "獒教父", "滋汁鼹",
  "涂标客", "纳噬草", "怖纳噬草", "原野水母", "陆地水母", "毛崖蟹", "热辣娃", "狠辣椒", "虫滚泥", "虫甲圣", "飘飘雏", "超能艳鸵", "小锻匠", "巧锻匠", "巨锻匠", "海地鼠",
  "三海地鼠", "下石鸟", "波普海豚", "海豚侠", "噗隆隆", "普隆隆姆", "摩托蜥", "拖拖蚓", "晶光芽", "晶光花", "墓仔狗", "墓扬犬", "缠红鹤", "走鲸", "浩大鲸", "轻身鳕",
  "吃吼霸", "米立龙", "弃世猴", "土王", "奇麒麟", "土龙节节", "仆刀将军", "雄伟牙", "吼叫尾", "猛恶菇", "振翼发", "爬地翅", "沙铁皮", "铁辙迹", "铁包袱", "铁臂膀",
  "铁脖颈", "铁毒蛾", "铁荆棘", "凉脊龙", "冻脊龙", "戟脊龙", "索财灵", "赛富豪", "古简蜗", "古剑豹", "古鼎鹿", "古玉鱼", "轰鸣月", "铁武者", "故勒顿", "密勒顿",
  "波荡水", "铁斑叶", "裹蜜虫", "斯魔茶", "来悲粗茶", "够赞狗", "愿增猿", "吉雉鸡", "厄诡椪", "铝钢桥龙", "蜜集大蛇", "破空焰", "猛雷鼓", "铁磐岩", "铁头壳", "太乐巴戈斯",
  "桃歹郎",
];

const TYPE_TRANSLATIONS_EN = {
  "Plante": "Grass",
  "Poison": "Poison",
  "Feu": "Fire",
  "Eau": "Water",
  "Insecte": "Bug",
  "Vol": "Flying",
  "Normal": "Normal",
  "Électrik": "Electric",
  "Sol": "Ground",
  "Fée": "Fairy",
  "Combat": "Fighting",
  "Psy": "Psychic",
  "Roche": "Rock",
  "Acier": "Steel",
  "Glace": "Ice",
  "Spectre": "Ghost",
  "Dragon": "Dragon",
  "Ténèbres": "Dark"
};

// Simplified Chinese type names, keyed by the French type names stored in POKEMON_DATABASE.
const TYPE_TRANSLATIONS_ZH = {
  "Feu": "火",
  "Eau": "水",
  "Insecte": "虫",
  "Vol": "飞行",
  "Normal": "一般",
  "Électrik": "电",
  "Sol": "地面",
  "Fée": "妖精",
  "Combat": "格斗",
  "Psy": "超能力",
  "Roche": "岩石",
  "Acier": "钢",
  "Glace": "冰",
  "Spectre": "幽灵",
  "Dragon": "龙",
  "Ténèbres": "恶",
  "Plante": "草",
  "Poison": "毒"
};

const GENERATIONS = [
  { id: "all", nameFr: "Toutes les générations", nameEn: "All Generations", nameZh: "全部世代", min: 1, max: 1025 },
  { id: "gen1", nameFr: "Gen 1 (Kanto #001 - #151)", nameEn: "Gen 1 (Kanto #001 - #151)", nameZh: "第 1 世代（关都 #001 - #151）", min: 1, max: 151 },
  { id: "gen2", nameFr: "Gen 2 (Johto #152 - #251)", nameEn: "Gen 2 (Johto #152 - #251)", nameZh: "第 2 世代（城都 #152 - #251）", min: 152, max: 251 },
  { id: "gen3", nameFr: "Gen 3 (Hoenn #252 - #386)", nameEn: "Gen 3 (Hoenn #252 - #386)", nameZh: "第 3 世代（丰缘 #252 - #386）", min: 252, max: 386 },
  { id: "gen4", nameFr: "Gen 4 (Sinnoh #387 - #493)", nameEn: "Gen 4 (Sinnoh #387 - #493)", nameZh: "第 4 世代（神奥 #387 - #493）", min: 387, max: 493 },
  { id: "gen5", nameFr: "Gen 5 (Unys #494 - #649)", nameEn: "Gen 5 (Unova #494 - #649)", nameZh: "第 5 世代（合众 #494 - #649）", min: 494, max: 649 },
  { id: "gen6", nameFr: "Gen 6 (Kalos #650 - #721)", nameEn: "Gen 6 (Kalos #650 - #721)", nameZh: "第 6 世代（卡洛斯 #650 - #721）", min: 650, max: 721 },
  { id: "gen7", nameFr: "Gen 7 (Alola #722 - #809)", nameEn: "Gen 7 (Alola #722 - #809)", nameZh: "第 7 世代（阿罗拉 #722 - #809）", min: 722, max: 809 },
  { id: "gen8", nameFr: "Gen 8 (Galar #810 - #905)", nameEn: "Gen 8 (Galar #810 - #905)", nameZh: "第 8 世代（伽勒尔 #810 - #905）", min: 810, max: 905 },
  { id: "gen9", nameFr: "Gen 9 (Paldea #906 - #1025)", nameEn: "Gen 9 (Paldea #906 - #1025)", nameZh: "第 9 世代（帕底亚 #906 - #1025）", min: 906, max: 1025 }
];

const I18N = {
  fr: {
    ribbonOpenPokedex: "Ouvrir le Pokédex",
    cmdOpenPokedex: "Ouvrir le Pokédex",
    cmdDownloadSprites: "Télécharger les 2050 sprites Pokémon (Hors-Ligne)",
    cmdTestEncounter: "Tester une apparition de Pokémon",
    activeNoteFile: "Note active.md",
    activeNoteTitle: "Note active",
    testNoteFile: "Note de test.md",
    testNoteTitle: "Note de test",
    noticeDownloadInProgress: "⏳ Un téléchargement de sprites est déjà en cours...",
    noticeFsError: "❌ Impossible d'accéder au système de fichiers d'Obsidian.",
    noticeDownloadStart: "📥 Début du téléchargement des 2050 sprites Pokémon...",
    noticeDownloadPaused: "⏸️ Téléchargement interrompu ({ready}/{total} sprites prêts). Vous pourrez reprendre à tout moment.",
    noticeDownloadErrors: "⚠️ Téléchargement terminé avec {failed} erreur(s) ({ready}/{total} sprites installés). Relancez pour compléter.",
    noticeDownloadComplete: "🎉 Les 2050 sprites Pokémon (Normaux + Shiny) sont installés en local !",
    noticeCaught: "🎉 {name} #{id}{tags} attrapé !",
    hudClickTooltip: "Cliquer pour ouvrir le Pokédex",
    headerTitle: "Pokédex National",
    headerSubtitle: "1025 Pokémon découverts et capturés au fil de votre écriture dans Obsidian.",
    bannerTitle: "📦 Pack d'Animations Hors-Ligne (2050 GIFs)",
    bannerDownloading: "Téléchargement depuis PokéAPI / Showdown en cours : {current} / {total} ({pct}%)...",
    bannerPauseBtn: "⏸️ Mettre en pause",
    bannerDesc: "Les GIFs ne sont pas inclus par défaut (droits d'auteur). Téléchargez-les en 1 clic pour un affichage instantané 100% hors-ligne.",
    bannerResumeBtn: "📥 Reprendre le téléchargement des GIFs",
    bannerDownloadBtn: "📥 Télécharger les 2050 GIFs",
    statTotalCaught: "Total Capturés",
    statUniquePokemon: "Pokémon Uniques",
    statCompletion: "Complétion Pokédex",
    statShinyPokemon: "Pokémon Shiny",
    tabJournal: "📋 Journal des Captures ({count})",
    tabGrid: "🗂️ Grille Pokédex ({total})",
    searchPlaceholder: "🔍 Rechercher un Pokémon, une note ou un type...",
    sortDateDesc: "Date (plus récent)",
    sortDateAsc: "Date (plus ancien)",
    sortIdAsc: "N° Pokédex (1 à 1025)",
    sortNameAsc: "Nom (A - Z)",
    emptyTitle: "Aucun Pokémon trouvé",
    emptySearchDesc: "Aucun résultat ne correspond à votre recherche.",
    emptyInitialDesc: "Écrivez du texte dans vos notes pour commencer à attraper des Pokémon !",
    thSprite: "Sprite",
    thName: "N° & Pokémon",
    thTypes: "Types",
    thDate: "Date de Capture",
    thDoc: "Document Source",
    thActions: "Actions",
    unknownDate: "Date inconnue",
    deleteTooltip: "Supprimer cette capture",
    noticeDeleted: "Supprimé : {name}",
    normalCountTooltip: "{count} capture(s) normale(s)",
    shinyCountTooltip: "{count} capture(s) en version Shiny ✨",
    noticeDocNotFound: "Document introuvable : {path}",
    modalResetTitle: "Vider tout le Pokédex ?",
    modalResetDesc: "Voulez-vous vraiment effacer tout votre historique de Pokédex ? Cette action est irréversible.",
    modalCancelBtn: "Annuler",
    modalConfirmBtn: "Confirmer la suppression",
    settingsLangHeading: "Langue / Language",
    settingsLangName: "Langue de l'interface et des Pokémon",
    settingsLangDesc: "Choisissez la langue des noms des 1025 Pokémon, des types et de l'interface.",
    settingsLangAuto: "Automatique (selon la langue d'Obsidian)",
    settingsSpritesHeading: "Pack d'animations hors-ligne (2050 GIFs)",
    settingsSpritesInstalledName: "Sprites locaux : Installés",
    settingsSpritesMissingName: "Sprites locaux : Non installés",
    settingsSpritesInstalledDesc: "✅ Les 2050 animations GIF (1025 Normaux + 1025 Shiny) sont installées dans le dossier local 'sprites/'.",
    settingsSpritesMissingDesc: "🌐 Les GIFs ne sont pas fournis avec le plugin (respect des droits d'auteur). Téléchargez-les gratuitement en 1 clic depuis PokéAPI / Showdown pour activer le mode 100% hors-ligne.",
    settingsProgressLabel: "⏳ Téléchargement en cours : {current} / {total} fichiers ({pct}%)",
    settingsRepairBtn: "🔄 Vérifier / Réparer les GIFs",
    settingsResumeBtn: "📥 Reprendre le téléchargement",
    settingsCatchHeading: "Préférences de capture",
    settingsFreqName: "Fréquence d'apparition (Caractères)",
    settingsFreqDesc: "Nombre de caractères à taper dans une note pour faire apparaître et capturer un Pokémon.",
    settingsPosName: "Position de l'animation d'apparition",
    settingsPosDesc: "Emplacement de la bannière de capture sur l'écran.",
    settingsPosRight: "En bas à droite",
    settingsPosCenter: "En bas au centre",
    settingsPosLeft: "En bas à gauche",
    settingsAnimName: "Afficher l'animation de capture",
    settingsAnimDesc: "Affiche la Pokéball animée et le Pokémon lors de chaque capture.",
    settingsSoundName: "Effets sonores 8-bit",
    settingsSoundDesc: "Joue une mélodie rétro 8-bit lors de la capture d'un Pokémon (synthèse audio sans fichier externe).",
    settingsTestNormalName: "Tester une capture normale",
    settingsTestNormalDesc: "Déclenche immédiatement une capture de test normale.",
    settingsTestNormalBtn: "Tester normale",
    settingsDataHeading: "Gestion des données",
    settingsResetCountName: "Réinitialiser la progression actuelle",
    settingsResetCountDesc: "Remet le compteur de frappe actuel à zéro.",
    settingsResetCountBtn: "Remettre à 0",
    noticeCountReset: "Compteur réinitialisé à 0.",
    settingsClearAllName: "Vider tout le Pokédex",
    settingsClearAllDesc: "Attention : supprime définitivement toutes les captures enregistrées.",
    settingsClearAllBtn: "Vider le Pokédex",
    noticePokedexCleared: "Pokédex vidé.",
    thRarity: "Rareté",
    rarityCommon: "Commun",
    rarityUncommon: "Peu commun",
    rarityRare: "Rare",
    rarityEpic: "Épique",
    rarityLegendary: "Légendaire",
    rarityAll: "Toutes les raretés",
    settingsDynamicAnimName: "Animation d'apparition dynamique",
    settingsDynamicAnimDesc: "Anime l'apparition du Pokémon avec un effet dynamique selon sa rareté.",
    settings24hName: "Format de l'heure en 24h",
    settings24hDesc: "Affiche l'heure des captures au format 24 heures (ex: 14:30) plutôt qu'au format 12 heures AM/PM.",
    settingsAllowDeleteName: "Supprimer des Pokémon",
    settingsAllowDeleteDesc: "Affiche la colonne et les boutons de suppression (🗑️) dans le journal des captures.",
    statusBarText: "Pokemon : {current}/{max}",
    tagShiny: "✨ Shiny",
    loadMoreBtn: "Afficher plus (+50) — {remaining} restant{s}",
  },
  en: {
    ribbonOpenPokedex: "Open Pokédex",
    cmdOpenPokedex: "Open Pokédex",
    cmdDownloadSprites: "Download all 2050 Pokémon sprites (Offline Pack)",
    cmdTestEncounter: "Test a normal Pokémon encounter",
    activeNoteFile: "Active note.md",
    activeNoteTitle: "Active note",
    testNoteFile: "Test note.md",
    testNoteTitle: "Test note",
    noticeDownloadInProgress: "⏳ Sprite download is already in progress...",
    noticeFsError: "❌ Unable to access Obsidian file system.",
    noticeDownloadStart: "📥 Starting download of 2050 Pokémon sprites...",
    noticeDownloadPaused: "⏸️ Download paused ({ready}/{total} sprites ready). You can resume anytime.",
    noticeDownloadErrors: "⚠️ Download finished with {failed} error(s) ({ready}/{total} sprites installed). Run again to complete.",
    noticeDownloadComplete: "🎉 All 2050 Pokémon sprites (Normal + Shiny) are now installed locally!",
    noticeCaught: "🎉 Caught {name} #{id}{tags}!",
    hudClickTooltip: "Click to open Pokédex",
    headerTitle: "National Pokédex",
    headerSubtitle: "1025 Pokémon discovered and caught as you write in your notes.",
    bannerTitle: "📦 Offline Animation Pack (2050 GIFs)",
    bannerDownloading: "Downloading from PokéAPI / Showdown: {current} / {total} ({pct}%)...",
    bannerPauseBtn: "⏸️ Pause",
    bannerDesc: "GIFs are not bundled by default (copyright compliance). Download them in 1 click for instant 100% offline display.",
    bannerResumeBtn: "📥 Resume GIF download",
    bannerDownloadBtn: "📥 Download 2050 GIFs",
    statTotalCaught: "Total Caught",
    statUniquePokemon: "Unique Pokémon",
    statCompletion: "Pokédex Completion",
    statShinyPokemon: "Shiny Pokémon",
    tabJournal: "📋 Catch Log ({count})",
    tabGrid: "🗂️ Pokédex Grid ({total})",
    searchPlaceholder: "🔍 Search Pokémon, note, or type...",
    sortDateDesc: "Date (newest first)",
    sortDateAsc: "Date (oldest first)",
    sortIdAsc: "Pokédex # (1 to 1025)",
    sortNameAsc: "Name (A - Z)",
    emptyTitle: "No Pokémon found",
    emptySearchDesc: "No results match your search query.",
    emptyInitialDesc: "Start typing in your notes to encounter and catch wild Pokémon!",
    thSprite: "Sprite",
    thName: "# & Pokémon",
    thTypes: "Types",
    thDate: "Caught Date",
    thDoc: "Source Note",
    thActions: "Actions",
    unknownDate: "Unknown date",
    deleteTooltip: "Delete this catch",
    noticeDeleted: "Deleted: {name}",
    normalCountTooltip: "{count} normal catch(es)",
    shinyCountTooltip: "{count} Shiny ✨ catch(es)",
    noticeDocNotFound: "Note not found: {path}",
    modalResetTitle: "Clear entire Pokédex?",
    modalResetDesc: "Are you sure you want to permanently delete your entire Pokédex catch history? This cannot be undone.",
    modalCancelBtn: "Cancel",
    modalConfirmBtn: "Confirm deletion",
    settingsLangHeading: "Language / Langue",
    settingsLangName: "Interface & Pokémon language",
    settingsLangDesc: "Choose the display language for all 1025 Pokémon names, types, and the plugin interface.",
    settingsLangAuto: "Automatic (match Obsidian language)",
    settingsSpritesHeading: "Offline animation pack (2050 GIFs)",
    settingsSpritesInstalledName: "Local sprites: Installed",
    settingsSpritesMissingName: "Local sprites: Not installed",
    settingsSpritesInstalledDesc: "✅ All 2050 animated GIFs (1025 Normal + 1025 Shiny) are installed in the local 'sprites/' folder.",
    settingsSpritesMissingDesc: "🌐 GIFs are not bundled with the plugin (copyright compliance). Download them for free in 1 click from PokéAPI / Showdown to enable 100% offline mode.",
    settingsProgressLabel: "⏳ Downloading: {current} / {total} files ({pct}%)",
    settingsRepairBtn: "🔄 Verify / Repair GIFs",
    settingsResumeBtn: "📥 Resume download",
    settingsCatchHeading: "Catch preferences",
    settingsFreqName: "Encounter frequency (Characters)",
    settingsFreqDesc: "Number of characters to type in a note to trigger a wild Pokémon encounter and catch.",
    settingsPosName: "Encounter animation position",
    settingsPosDesc: "Screen position of the minimalist catch HUD banner.",
    settingsPosRight: "Bottom right",
    settingsPosCenter: "Bottom center",
    settingsPosLeft: "Bottom left",
    settingsAnimName: "Show catch animation",
    settingsAnimDesc: "Display the animated Pokéball and Pokémon during each catch.",
    settingsSoundName: "8-bit sound effects",
    settingsSoundDesc: "Play a retro 8-bit victory jingle when catching a Pokémon (synthesized Web Audio, no external files).",
    settingsTestNormalName: "Test normal catch",
    settingsTestNormalDesc: "Immediately trigger a test normal Pokémon catch.",
    settingsTestNormalBtn: "Test normal",
    settingsDataHeading: "Data management",
    settingsResetCountName: "Reset current keystroke counter",
    settingsResetCountDesc: "Reset the current typing progress counter back to zero.",
    settingsResetCountBtn: "Reset to 0",
    noticeCountReset: "Counter reset to 0.",
    settingsClearAllName: "Clear entire Pokédex",
    settingsClearAllDesc: "Warning: permanently deletes all recorded Pokémon catches.",
    settingsClearAllBtn: "Clear Pokédex",
    noticePokedexCleared: "Pokédex cleared.",
    thRarity: "Rarity",
    rarityCommon: "Common",
    rarityUncommon: "Uncommon",
    rarityRare: "Rare",
    rarityEpic: "Epic",
    rarityLegendary: "Legendary",
    rarityAll: "All rarities",
    settingsDynamicAnimName: "Dynamic spawn animation",
    settingsDynamicAnimDesc: "Animate Pokémon appearance with dynamic entrance scaled by rarity.",
    settings24hName: "24-hour time format",
    settings24hDesc: "Display catch timestamps in 24-hour format (e.g. 14:30) instead of 12-hour AM/PM.",
    settingsAllowDeleteName: "Delete Pokémon",
    settingsAllowDeleteDesc: "Display the deletion column and trash buttons (🗑️) in the catch journal.",
    statusBarText: "Pokemon : {current}/{max}",
    tagShiny: "✨ Shiny",
    loadMoreBtn: "Load more (+50) — {remaining} remaining",
  },
  zh: {
    ribbonOpenPokedex: "打开图鉴",
    cmdOpenPokedex: "打开图鉴",
    cmdDownloadSprites: "下载全部 2050 个宝可梦精灵动画（离线包）",
    cmdTestEncounter: "测试一次宝可梦出现",
    activeNoteFile: "当前笔记.md",
    activeNoteTitle: "当前笔记",
    testNoteFile: "测试笔记.md",
    testNoteTitle: "测试笔记",
    noticeDownloadInProgress: "⏳ 精灵动画已在下载中……",
    noticeFsError: "❌ 无法访问 Obsidian 文件系统。",
    noticeDownloadStart: "📥 开始下载 2050 个宝可梦精灵动画……",
    noticeDownloadPaused: "⏸️ 下载已暂停（已就绪 {ready}/{total} 个）。你可以随时继续。",
    noticeDownloadErrors: "⚠️ 下载完成，但有 {failed} 个错误（已安装 {ready}/{total} 个）。再次运行即可补全。",
    noticeDownloadComplete: "🎉 2050 个宝可梦精灵动画（普通 + 闪光）已全部安装到本地！",
    noticeCaught: "🎉 捕获了 {name} #{id}{tags}！",
    hudClickTooltip: "点击打开图鉴",
    headerTitle: "全国图鉴",
    headerSubtitle: "在你于 Obsidian 中书写的过程中，发现并捕获 1025 只宝可梦。",
    bannerTitle: "📦 离线动画包（2050 个 GIF）",
    bannerDownloading: "正在从 PokéAPI / Showdown 下载：{current} / {total}（{pct}%）……",
    bannerPauseBtn: "⏸️ 暂停",
    bannerDesc: "GIF 默认不随插件附带（尊重版权）。一键下载后即可 100% 离线秒开。",
    bannerResumeBtn: "📥 继续下载 GIF",
    bannerDownloadBtn: "📥 下载 2050 个 GIF",
    statTotalCaught: "捕获总数",
    statUniquePokemon: "不重复宝可梦",
    statCompletion: "图鉴完成度",
    statShinyPokemon: "闪光宝可梦",
    tabJournal: "📋 捕获记录（{count}）",
    tabGrid: "🗂️ 图鉴网格（{total}）",
    searchPlaceholder: "🔍 搜索宝可梦、笔记或属性……",
    sortDateDesc: "日期（最新优先）",
    sortDateAsc: "日期（最早优先）",
    sortIdAsc: "图鉴编号（1 到 1025）",
    sortNameAsc: "名称（按拼音 / A - Z）",
    emptyTitle: "没有找到宝可梦",
    emptySearchDesc: "没有符合搜索条件的结果。",
    emptyInitialDesc: "在笔记中开始输入文字，就能让野生宝可梦出现并捕获！",
    thSprite: "精灵图",
    thName: "编号与宝可梦",
    thTypes: "属性",
    thDate: "捕获时间",
    thDoc: "来源笔记",
    thActions: "操作",
    unknownDate: "未知日期",
    deleteTooltip: "删除这条捕获记录",
    noticeDeleted: "已删除：{name}",
    normalCountTooltip: "{count} 次普通捕获",
    shinyCountTooltip: "{count} 次闪光 ✨ 捕获",
    noticeDocNotFound: "找不到笔记：{path}",
    modalResetTitle: "清空整个图鉴？",
    modalResetDesc: "确定要永久删除整个图鉴的捕获历史吗？此操作无法撤销。",
    modalCancelBtn: "取消",
    modalConfirmBtn: "确认删除",
    settingsLangHeading: "语言 / Language",
    settingsLangName: "界面与宝可梦语言",
    settingsLangDesc: "选择 1025 只宝可梦的名称、属性以及插件界面所使用的语言。",
    settingsLangAuto: "自动（跟随 Obsidian 语言）",
    settingsSpritesHeading: "离线动画包（2050 个 GIF）",
    settingsSpritesInstalledName: "本地精灵：已安装",
    settingsSpritesMissingName: "本地精灵：未安装",
    settingsSpritesInstalledDesc: "✅ 全部 2050 个动态 GIF（1025 普通 + 1025 闪光）已安装到本地 sprites/ 文件夹。",
    settingsSpritesMissingDesc: "🌐 GIF 未随插件附带（尊重版权）。一键从 PokéAPI / Showdown 免费下载，即可启用 100% 离线模式。",
    settingsProgressLabel: "⏳ 正在下载：{current} / {total} 个文件（{pct}%）",
    settingsRepairBtn: "🔄 检查 / 修复 GIF",
    settingsResumeBtn: "📥 继续下载",
    settingsCatchHeading: "捕获偏好",
    settingsFreqName: "出现频率（字符数）",
    settingsFreqDesc: "在笔记中每输入多少个字符，就会让一只野生宝可梦出现并被捕获。",
    settingsPosName: "出现动画位置",
    settingsPosDesc: "捕获提示条在屏幕上的显示位置。",
    settingsPosRight: "右下角",
    settingsPosCenter: "底部居中",
    settingsPosLeft: "左下角",
    settingsAnimName: "显示捕获动画",
    settingsAnimDesc: "每次捕获时显示精灵球动画与宝可梦。",
    settingsSoundName: "8-bit 音效",
    settingsSoundDesc: "捕获宝可梦时播放复古 8-bit 胜利旋律（Web Audio 合成，无外部文件）。",
    settingsTestNormalName: "测试普通捕获",
    settingsTestNormalDesc: "立即触发一次普通宝可梦捕获测试。",
    settingsTestNormalBtn: "测试普通捕获",
    settingsDataHeading: "数据管理",
    settingsResetCountName: "重置当前进度",
    settingsResetCountDesc: "将当前输入进度计数清零。",
    settingsResetCountBtn: "归零",
    noticeCountReset: "计数器已重置为 0。",
    settingsClearAllName: "清空整个图鉴",
    settingsClearAllDesc: "注意：将永久删除所有已记录的宝可梦捕获。",
    settingsClearAllBtn: "清空图鉴",
    noticePokedexCleared: "图鉴已清空。",
    thRarity: "稀有度",
    rarityCommon: "常见",
    rarityUncommon: "少见",
    rarityRare: "稀有",
    rarityEpic: "史诗",
    rarityLegendary: "传说",
    rarityAll: "全部稀有度",
    settingsDynamicAnimName: "动态出现动画",
    settingsDynamicAnimDesc: "根据稀有度播放不同幅度的动态出场动画。",
    settings24hName: "24 小时制时间",
    settings24hDesc: "以 24 小时制（如 14:30）显示捕获时间，而不是 12 小时 AM/PM 制。",
    settingsAllowDeleteName: "允许删除宝可梦",
    settingsAllowDeleteDesc: "在捕获记录中显示删除列与删除按钮（🗑️）。",
    statusBarText: "宝可梦：{current}/{max}",
    tagShiny: "✨ 闪光",
    loadMoreBtn: "加载更多（+50）— 剩余 {remaining} 只"
  }
};

function playCatchSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [
      { f: 523.25, d: 0.09, t: 0.0 },
      { f: 659.25, d: 0.09, t: 0.11 },
      { f: 783.99, d: 0.09, t: 0.22 },
      { f: 1046.50, d: 0.35, t: 0.33 }
    ];
    notes.forEach(n => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(n.f, ctx.currentTime + n.t);
      gain.gain.setValueAtTime(0.12, ctx.currentTime + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + n.t + n.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + n.t);
      osc.stop(ctx.currentTime + n.t + n.d);
    });
  } catch (e) {
    // Silently continue if audio context is blocked
  }
}

// ============================================================================
// MAIN PLUGIN CLASS
// ============================================================================
class PokemonPokedexPlugin extends Plugin {
  async onload() {
    this.hasLocalSprites = false;
    this.hasAnyLocalSprite = false;
    this.isDownloadingSprites = false;
    this.cancelSpriteDownload = false;
    this.downloadProgress = { current: 0, total: TOTAL_POKEMON * 2, failed: 0 };

    this.pokemonByRarity = {
      common: [],
      uncommon: [],
      rare: [],
      epic: [],
      legendary: []
    };
    POKEMON_DATABASE.forEach(pkm => {
      const r = pkm.rarity || "common";
      if (this.pokemonByRarity[r]) {
        this.pokemonByRarity[r].push(pkm);
      } else {
        this.pokemonByRarity.common.push(pkm);
      }
    });

    await this.loadPluginData();
    await this.checkLocalSpritesStatus();

    addIcon("pokeball", POKEBALL_SVG);

    // Register Pokédex ItemView
    this.registerView(
      VIEW_TYPE_POKEDEX,
      (leaf) => new PokedexView(leaf, this)
    );

    // Add ribbon icon
    this.addRibbonIcon("pokeball", this.t("ribbonOpenPokedex"), () => {
      this.activatePokedexView();
    });

    // Add Command Palette commands
    this.addCommand({
      id: "open-pokedex",
      name: this.t("cmdOpenPokedex"),
      callback: () => this.activatePokedexView()
    });

    this.addCommand({
      id: "download-pokemon-sprites",
      name: this.t("cmdDownloadSprites"),
      callback: () => {
        this.downloadAllSprites();
      }
    });

    this.addCommand({
      id: "test-encounter-pokemon",
      name: this.t("cmdTestEncounter"),
      callback: () => {
        const activeFile = this.app.workspace.getActiveFile();
        const docPath = activeFile ? activeFile.path : this.t("activeNoteFile");
        const docTitle = activeFile ? activeFile.basename : this.t("activeNoteTitle");
        this.triggerEncounter(docPath, docTitle, false);
      }
    });

    // Register Settings Tab
    this.addSettingTab(new PokemonSettingTab(this.app, this));

    // Register typing tracker
    this.registerTypingTracker();

    // Add status bar indicator
    this.statusBarEl = this.addStatusBarItem();
    this.updateStatusBar();
  }

  onunload() {
    this.cancelSpriteDownload = true;
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }
    if (this.currentNotificationEl && this.currentNotificationEl.parentNode) {
      this.currentNotificationEl.parentNode.removeChild(this.currentNotificationEl);
    }
  }

  getLang() {
    const pref = this.settings && this.settings.language ? this.settings.language : "auto";
    if (pref === "fr" || pref === "en" || pref === "zh") return pref;

    try {
      // 1. Check official Obsidian getLanguage API (Obsidian v1.8.7+)
      let appLang = "";
      if (typeof getLanguage === "function") {
        try { appLang = getLanguage(); } catch (_) {}
      }
      if (!appLang) {
        try {
          const obs = require("obsidian");
          if (obs && typeof obs.getLanguage === "function") {
            appLang = obs.getLanguage();
          }
        } catch (_) {}
      }

      // 2. Fallback to Obsidian's stored UI language in localStorage
      if (!appLang && typeof window !== "undefined" && window.localStorage) {
        try {
          appLang = window.localStorage.getItem("language");
        } catch (_) {}
      }

      if (appLang && typeof appLang === "string") {
        const clean = appLang.toLowerCase().trim();
        if (clean.startsWith("zh")) return "zh";
        if (clean.startsWith("fr")) return "fr";
        return "en";
      }

      // 3. Fallback to Moment.js locale (Obsidian sets moment locale to match UI language)
      if (typeof window !== "undefined" && window.moment && typeof window.moment.locale === "function") {
        try {
          const m = window.moment.locale();
          if (m && typeof m === "string") {
            const clean = m.toLowerCase();
            if (clean.startsWith("zh")) return "zh";
            if (clean.startsWith("fr")) return "fr";
          }
        } catch (_) {}
      }


    } catch (e) {
      // Fallback to English
    }

    return "en";
  }

  t(key, vars = {}) {
    const lang = this.getLang();
    const dict = I18N[lang] || I18N.en;
    let str = dict[key] !== undefined ? dict[key] : (I18N.en[key] || key);
    Object.keys(vars).forEach(k => {
      str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(vars[k]));
    });
    return str;
  }

  getPokemonName(pkmOrId, fallbackName = "") {
    const pkm = typeof pkmOrId === "number" ? POKEMON_BY_ID.get(pkmOrId) : pkmOrId;
    if (!pkm) return fallbackName;
    const lang = this.getLang();
    if (lang === "zh") return POKEMON_NAME_ZH[pkm.id - 1] || pkm.nameEn || pkm.name;
    if (lang === "en") return pkm.nameEn || pkm.name;
    return pkm.name;
  }

  getPokemonNameZh(pkmOrId) {
    const pkm = typeof pkmOrId === "number" ? POKEMON_BY_ID.get(pkmOrId) : pkmOrId;
    return pkm ? (POKEMON_NAME_ZH[pkm.id - 1] || "") : "";
  }

  getPokemonRarity(idOrPkm) {
    if (!idOrPkm) return "common";
    if (typeof idOrPkm === "object" && idOrPkm.rarity) return idOrPkm.rarity;
    const id = typeof idOrPkm === "number" ? idOrPkm : (idOrPkm.id || idOrPkm.pokemonId);
    const pkm = POKEMON_BY_ID.get(id);
    return (pkm && pkm.rarity) ? pkm.rarity : "common";
  }

  getRarityName(rarity) {
    const keys = {
      common: "rarityCommon",
      uncommon: "rarityUncommon",
      rare: "rarityRare",
      epic: "rarityEpic",
      legendary: "rarityLegendary"
    };
    return this.t(keys[rarity] || "rarityCommon");
  }

  formatDate(dateOrTimestamp) {
    const d = dateOrTimestamp instanceof Date ? dateOrTimestamp : new Date(dateOrTimestamp);
    if (isNaN(d.getTime())) return String(dateOrTimestamp || "");
    const lang = this.getLang();
    const locale = lang === "en" ? "en-US" : (lang === "zh" ? "zh-CN" : "fr-FR");
    const sep = lang === "en" ? " at " : (lang === "zh" ? " " : " à ");
    const is24h = this.settings.use24HourFormat !== false;
    const datePart = d.toLocaleDateString(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
    const timePart = d.toLocaleTimeString(locale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: !is24h
    });
    return datePart + sep + timePart;
  }

  rollRandomPokemon() {
    const roll = Math.random() * 100;
    let targetRarity = "common";
    if (roll < 1) { // 1%
      targetRarity = "legendary";
    } else if (roll < 6) { // 5%
      targetRarity = "epic";
    } else if (roll < 20) { // 14%
      targetRarity = "rare";
    } else if (roll < 50) { // 30%
      targetRarity = "uncommon";
    } else { // 50%
      targetRarity = "common";
    }

    const pool = (this.pokemonByRarity && this.pokemonByRarity[targetRarity]?.length > 0)
      ? this.pokemonByRarity[targetRarity]
      : POKEMON_DATABASE;

    return pool[Math.floor(Math.random() * pool.length)];
  }

  getTypeName(typeFr) {
    const lang = this.getLang();
    if (lang === "zh") {
      return TYPE_TRANSLATIONS_ZH[typeFr] || TYPE_TRANSLATIONS_EN[typeFr] || typeFr;
    }
    if (lang === "en") {
      return TYPE_TRANSLATIONS_EN[typeFr] || typeFr;
    }
    return typeFr;
  }

  getPluginDir() {
    if (this.manifest && this.manifest.dir) {
      return this.manifest.dir;
    }
    const configDir = (this.app && this.app.vault && this.app.vault.configDir) ? this.app.vault.configDir : ".obsidian";
    const pluginId = (this.manifest && this.manifest.id) ? this.manifest.id : "pokemon-typing-pokedex";
    return `${configDir}/plugins/${pluginId}`;
  }

  async checkLocalSpritesStatus() {
    try {
      const adapter = this.app && this.app.vault ? this.app.vault.adapter : null;
      if (!adapter || typeof adapter.exists !== "function") {
        this.hasLocalSprites = false;
        this.hasAnyLocalSprite = false;
        return false;
      }
      const pluginDir = this.getPluginDir();
      const [firstNormal, lastNormal, lastShiny] = await Promise.all([
        adapter.exists(`${pluginDir}/sprites/1.gif`),
        adapter.exists(`${pluginDir}/sprites/${TOTAL_POKEMON}.gif`),
        adapter.exists(`${pluginDir}/sprites/shiny/${TOTAL_POKEMON}.gif`)
      ]);
      this.hasAnyLocalSprite = firstNormal;
      this.hasLocalSprites = firstNormal && lastNormal && lastShiny;
      return this.hasLocalSprites;
    } catch (e) {
      this.hasLocalSprites = false;
      this.hasAnyLocalSprite = false;
      return false;
    }
  }

  getOnlineSpriteUrl(pokemonId, isShiny, useFallbackPng = false) {
    const shinyPrefix = isShiny ? "shiny/" : "";
    if (useFallbackPng) {
      return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${shinyPrefix}${pokemonId}.png`;
    }
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${shinyPrefix}${pokemonId}.gif`;
  }

  getPokemonSpriteUrl(pokemonId, isShiny) {
    if (this.hasLocalSprites || this.hasAnyLocalSprite) {
      const pluginDir = this.getPluginDir();
      const subPath = isShiny ? "sprites/shiny" : "sprites";
      const relativePath = `${pluginDir}/${subPath}/${pokemonId}.gif`;

      if (this.app && this.app.vault && this.app.vault.adapter && typeof this.app.vault.adapter.getResourcePath === "function") {
        return this.app.vault.adapter.getResourcePath(relativePath);
      }
    }

    // Online URL if local sprites are not yet downloaded
    return this.getOnlineSpriteUrl(pokemonId, isShiny, false);
  }

  applySpriteWithFallback(imgEl, pokemonId, isShiny) {
    const useLocalFirst = this.hasLocalSprites || this.hasAnyLocalSprite;
    imgEl.dataset.fallbackStep = useLocalFirst ? "0" : "1";
    imgEl.onerror = () => {
      const step = imgEl.dataset.fallbackStep;
      if (step === "0") {
        imgEl.dataset.fallbackStep = "1";
        imgEl.src = this.getOnlineSpriteUrl(pokemonId, isShiny, false);
      } else if (step === "1") {
        imgEl.dataset.fallbackStep = "2";
        imgEl.src = this.getOnlineSpriteUrl(pokemonId, isShiny, true);
      } else {
        imgEl.onerror = null;
      }
    };
    imgEl.src = this.getPokemonSpriteUrl(pokemonId, isShiny);
  }

  async fetchSpriteBinary(pokemonId, isShiny) {
    const primaryUrl = this.getOnlineSpriteUrl(pokemonId, isShiny, false);
    try {
      const res = await requestUrl({ url: primaryUrl, throw: false });
      if (res && res.status === 200 && res.arrayBuffer && res.arrayBuffer.byteLength > 0) {
        return res.arrayBuffer;
      }
    } catch (e) {
      // Fallback to PNG below
    }

    const fallbackUrl = this.getOnlineSpriteUrl(pokemonId, isShiny, true);
    const resFallback = await requestUrl({ url: fallbackUrl, throw: false });
    if (resFallback && resFallback.status === 200 && resFallback.arrayBuffer && resFallback.arrayBuffer.byteLength > 0) {
      return resFallback.arrayBuffer;
    }
    throw new Error(`Failed to download sprite #${pokemonId}`);
  }

  async downloadAllSprites(onProgress = null, forceRedownload = false) {
    if (this.isDownloadingSprites) {
      new Notice(this.t("noticeDownloadInProgress"));
      return;
    }

    const adapter = this.app && this.app.vault ? this.app.vault.adapter : null;
    if (!adapter || typeof adapter.writeBinary !== "function") {
      new Notice(this.t("noticeFsError"));
      return;
    }

    this.isDownloadingSprites = true;
    this.cancelSpriteDownload = false;

    const pluginDir = this.getPluginDir();
    const spritesDir = `${pluginDir}/sprites`;
    const shinyDir = `${pluginDir}/sprites/shiny`;

    try {
      if (!(await adapter.exists(spritesDir))) {
        await adapter.mkdir(spritesDir);
      }
      if (!(await adapter.exists(shinyDir))) {
        await adapter.mkdir(shinyDir);
      }
    } catch (err) {
      // Directory may already exist
    }

    const tasks = [];
    for (let id = 1; id <= TOTAL_POKEMON; id++) {
      tasks.push({ id, isShiny: false, relPath: `${spritesDir}/${id}.gif` });
      tasks.push({ id, isShiny: true, relPath: `${shinyDir}/${id}.gif` });
    }

    const total = tasks.length;
    let completed = 0;
    let failed = 0;
    let currentIndex = 0;
    this.downloadProgress = { current: 0, total, failed: 0 };

    new Notice(this.t("noticeDownloadStart"));
    this.notifyViewsToRefresh();

    const notifyProgress = () => {
      this.downloadProgress = { current: completed, total, failed };
      if (typeof onProgress === "function") {
        onProgress(completed, total, failed);
      }
      const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_POKEDEX);
      leaves.forEach(leaf => {
        if (leaf.view instanceof PokedexView && typeof leaf.view.updateDownloadBannerUI === "function") {
          leaf.view.updateDownloadBannerUI();
        }
      });
    };

    const CONCURRENCY = 16;
    const workers = Array.from({ length: CONCURRENCY }, async () => {
      while (currentIndex < total && !this.cancelSpriteDownload) {
        const taskIndex = currentIndex++;
        const task = tasks[taskIndex];
        try {
          const exists = !forceRedownload && (await adapter.exists(task.relPath));
          if (!exists) {
            const buffer = await this.fetchSpriteBinary(task.id, task.isShiny);
            await adapter.writeBinary(task.relPath, buffer);
            this.hasAnyLocalSprite = true;
          }
          completed++;
        } catch (err) {
          failed++;
          completed++;
        }

        if (completed % 10 === 0 || completed === total) {
          notifyProgress();
        }
      }
    });

    await Promise.all(workers);

    const wasCancelled = this.cancelSpriteDownload;
    this.isDownloadingSprites = false;
    this.cancelSpriteDownload = false;

    await this.checkLocalSpritesStatus();
    notifyProgress();
    this.notifyViewsToRefresh();

    if (wasCancelled) {
      new Notice(this.t("noticeDownloadPaused", { ready: completed - failed, total }));
    } else if (failed > 0) {
      new Notice(this.t("noticeDownloadErrors", { failed, ready: completed - failed, total }));
    } else {
      new Notice(this.t("noticeDownloadComplete"));
    }
  }

  async loadPluginData() {
    const loaded = await this.loadData();
    this.settings = Object.assign({}, DEFAULT_SETTINGS, loaded ? loaded.settings : {});
    this.catches = (loaded && Array.isArray(loaded.catches)) ? loaded.catches : [];
  }

  async savePluginData() {
    await this.saveData({
      settings: this.settings,
      catches: this.catches
    });
    this.updateStatusBar();
    this.notifyViewsToRefresh();
  }

  updateStatusBar() {
    if (!this.statusBarEl) return;
    const current = this.settings.currentKeystrokeCount;
    const max = this.settings.charactersPerPokemon;
    const label = this.t("statusBarText", { current, max });
    this.statusBarEl.setText(label);
    this.statusBarEl.setAttribute("title", label);
  }

  scheduleSaveAndDeferredRefresh() {
    if (this.encounterSaveTimeout) {
      clearTimeout(this.encounterSaveTimeout);
    }
    this.encounterSaveTimeout = setTimeout(async () => {
      await this.saveData({
        settings: this.settings,
        catches: this.catches
      });
      // Defer view refresh to idle time so it never freezes active typing in editor
      if (typeof window !== "undefined" && typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(() => this.notifyViewsToRefresh(), { timeout: 1500 });
      } else {
        setTimeout(() => this.notifyViewsToRefresh(), 250);
      }
    }, 500);
  }

  notifyViewsToRefresh() {
    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_POKEDEX);
    leaves.forEach(leaf => {
      if (leaf.view instanceof PokedexView) {
        leaf.view.refresh();
      }
    });
  }

  registerTypingTracker() {
    this.registerDomEvent(document, "input", (evt) => {
      const target = evt.target;
      if (!target || !target.closest) return;

      const isEditor = target.closest(".cm-editor") || target.closest(".markdown-source-view");
      if (!isEditor) return;

      if ((target.tagName === "INPUT" || target.tagName === "TEXTAREA") && !target.closest(".cm-editor")) {
        return;
      }

      let charCount = 0;
      if (evt.inputType === "insertText" && evt.data) {
        charCount = evt.data.length;
      } else if (evt.inputType === "insertLineBreak" || evt.inputType === "insertParagraph") {
        charCount = 1;
      } else if (evt.inputType === "insertFromPaste" && evt.data) {
        charCount = Math.min(evt.data.length, 10);
      }

      if (charCount > 0) {
        this.handleCharactersTyped(charCount);
      }
    });
  }

  handleCharactersTyped(count) {
    this.settings.currentKeystrokeCount += count;
    this.settings.totalCharactersTyped += count;

    if (this.settings.currentKeystrokeCount >= this.settings.charactersPerPokemon) {
      const overflow = this.settings.currentKeystrokeCount - this.settings.charactersPerPokemon;
      this.settings.currentKeystrokeCount = overflow;

      const activeFile = this.app.workspace.getActiveFile();
      const docPath = activeFile ? activeFile.path : this.t("activeNoteFile");
      const docTitle = activeFile ? activeFile.basename : this.t("activeNoteTitle");

      this.triggerEncounter(docPath, docTitle, false);
    } else {
      this.updateStatusBar();
      if (this.saveTimeout) clearTimeout(this.saveTimeout);
      this.saveTimeout = setTimeout(() => this.savePluginData(), 3000);
    }
  }

  triggerEncounter(docPath, docTitle, forceShiny = false, forceRarity = null) {
    let pkm;
    if (forceRarity && this.pokemonByRarity && this.pokemonByRarity[forceRarity]?.length > 0) {
      const pool = this.pokemonByRarity[forceRarity];
      pkm = pool[Math.floor(Math.random() * pool.length)];
    } else {
      pkm = this.rollRandomPokemon();
    }

    // Check if new before adding
    const isNew = !this.catches.some(c => c.pokemonId === pkm.id);

    // Roll for shiny or force shiny
    const isShiny = forceShiny ? true : (Math.random() < (this.settings.shinyRate || 0.02));

    const now = new Date();
    const formattedDate = this.formatDate(now);
    const displayName = this.getPokemonName(pkm);

    const catchEntry = {
      uid: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
      pokemonId: pkm.id,
      pokemonName: displayName,
      rarity: pkm.rarity || "common",
      types: pkm.types,
      isShiny: isShiny,
      caughtAt: formattedDate,
      timestamp: Date.now(),
      documentPath: docPath,
      documentTitle: docTitle
    };

    this.catches.unshift(catchEntry);
    this.updateStatusBar();
    this.scheduleSaveAndDeferredRefresh();

    if (this.settings.showCatchAnimation) {
      this.showBottomEncounterAnimation(pkm, isShiny, isNew);
    } else {
      const tagText = (isNew && isShiny) ? " [N][S]" : isNew ? " [N]" : isShiny ? " [S]" : "";
      new Notice(this.t("noticeCaught", {
        name: displayName,
        id: String(pkm.id).padStart(3, "0"),
        tags: tagText
      }));
    }
  }

  clearHudTimeouts() {
    if (this.hudTimeouts && Array.isArray(this.hudTimeouts)) {
      this.hudTimeouts.forEach(t => clearTimeout(t));
    }
    this.hudTimeouts = [];
  }

  showBottomEncounterAnimation(pkm, isShiny, isNew) {
    this.clearHudTimeouts();

    if (this.currentNotificationEl && this.currentNotificationEl.parentNode) {
      this.currentNotificationEl.parentNode.removeChild(this.currentNotificationEl);
    }

    const displayName = this.getPokemonName(pkm);
    const rarity = pkm.rarity || "common";
    const isDynamic = this.settings.dynamicSpawnAnimation !== false;

    // Rarity-scaled animation and display durations:
    // Common: snappy (~3.3s total, ~0.75s post-capture)
    // Uncommon: standard (~3.65s total, ~0.80s post-capture)
    // Rare: dramatic pause (~4.15s total, ~0.85s post-capture)
    // Epic: suspenseful (~4.65s total, ~0.90s post-capture)
    // Legendary: grand entrance & wiggle (~5.30s total, ~1.00s max post-capture)
    const RARITY_TIMINGS = {
      common: {
        throwDelay: isDynamic ? 650 : 600,
        captureDelay: isDynamic ? 1150 : 1100,
        wiggleDelay: isDynamic ? 1650 : 1600,
        successDelay: isDynamic ? 2550 : 2500,
        postCaptureWait: 750,
        duration: 3300
      },
      uncommon: {
        throwDelay: isDynamic ? 800 : 700,
        captureDelay: isDynamic ? 1350 : 1250,
        wiggleDelay: isDynamic ? 1900 : 1800,
        successDelay: isDynamic ? 2850 : 2750,
        postCaptureWait: 800,
        duration: 3650
      },
      rare: {
        throwDelay: isDynamic ? 1050 : 900,
        captureDelay: isDynamic ? 1650 : 1500,
        wiggleDelay: isDynamic ? 2250 : 2100,
        successDelay: isDynamic ? 3300 : 3150,
        postCaptureWait: 850,
        duration: 4150
      },
      epic: {
        throwDelay: isDynamic ? 1300 : 1100,
        captureDelay: isDynamic ? 1950 : 1750,
        wiggleDelay: isDynamic ? 2600 : 2400,
        successDelay: isDynamic ? 3750 : 3550,
        postCaptureWait: 900,
        duration: 4650
      },
      legendary: {
        throwDelay: isDynamic ? 1600 : 1350,
        captureDelay: isDynamic ? 2300 : 2050,
        wiggleDelay: isDynamic ? 3050 : 2800,
        successDelay: isDynamic ? 4300 : 4050,
        postCaptureWait: 1000,
        duration: 5300
      }
    };
    const timing = RARITY_TIMINGS[rarity] || RARITY_TIMINGS.common;

    const container = document.createElement("div");
    container.className = `pokemon-encounter-container ${this.settings.notificationPosition}`;
    this.currentNotificationEl = container;

    // Colored contour / border indicating rarity with NO written rarity text!
    const card = container.createDiv({
      cls: `pokemon-encounter-card rarity-${rarity}`,
      attr: { title: this.t("hudClickTooltip") }
    });

    const stage = card.createDiv({ cls: `pokemon-encounter-stage rarity-${rarity}` });

    const spriteWrap = stage.createDiv({ cls: "pokemon-stage-sprite-wrap" });
    const spriteImg = spriteWrap.createEl("img", {
      cls: `pokemon-stage-sprite ${isDynamic ? "spawn-dynamic" : ""}`,
      attr: { alt: displayName }
    });
    this.applySpriteWithFallback(spriteImg, pkm.id, isShiny);
    spriteWrap.createDiv({
      cls: `pokemon-stage-shadow ${isDynamic ? "spawn-dynamic" : ""}`
    });

    const pokeball = stage.createDiv({ cls: "pokemon-stage-pokeball" });
    const sphere = pokeball.createDiv({ cls: "pokeball-sphere" });
    sphere.createDiv({ cls: "pokeball-top-half" });
    const pokeballBtn = sphere.createDiv({ cls: "pokeball-center-btn" });

    const sparks = stage.createDiv({ cls: "pokemon-sparks" });
    const sparkOffsets = [
      { icon: "⭐", dx: "-30px", dy: "-25px" },
      { icon: "✨", dx: "30px", dy: "-30px" },
      { icon: "🌟", dx: "-35px", dy: "15px" },
      { icon: "⭐", dx: "35px", dy: "20px" }
    ];
    sparkOffsets.forEach(s => {
      const sp = sparks.createSpan({ cls: "spark-item", text: s.icon });
      sp.style.setProperty("--dx", s.dx);
      sp.style.setProperty("--dy", s.dy);
    });

    const footer = card.createDiv({ cls: "pokemon-mini-footer" });
    footer.createSpan({
      cls: "pokemon-mini-name",
      text: `${displayName} #${String(pkm.id).padStart(3, "0")}`
    });

    // Only [N] and [S] tags here - NO rarity text!
    if (isNew || isShiny) {
      const tagsDiv = footer.createDiv({ cls: "pokemon-mini-tags" });
      if (isNew) {
        tagsDiv.createSpan({ cls: "pokemon-mini-tag tag-n", text: "N" });
      }
      if (isShiny) {
        tagsDiv.createSpan({ cls: "pokemon-mini-tag tag-s", text: "S" });
      }
    }

    document.body.appendChild(container);

    let isDismissed = false;
    const dismiss = () => {
      if (isDismissed) return;
      isDismissed = true;
      this.clearHudTimeouts();
      card.classList.add("closing");
      setTimeout(() => {
        if (container.parentNode) container.parentNode.removeChild(container);
      }, 350);
    };

    const safeTimeout = (fn, delay) => {
      const t = setTimeout(() => {
        if (!isDismissed) fn();
      }, delay);
      this.hudTimeouts.push(t);
      return t;
    };

    card.addEventListener("click", () => {
      dismiss();
      this.activatePokedexView();
    });

    // Phase 1: Throw Pokéball
    safeTimeout(() => {
      pokeball.classList.add("visible", "throw");
    }, timing.throwDelay);

    // Phase 2: Pokémon absorbed into Pokéball
    safeTimeout(() => {
      spriteWrap.classList.add("captured");
      pokeballBtn.classList.add("active");
    }, timing.captureDelay);

    // Phase 3: Pokéball wiggles on the ground
    safeTimeout(() => {
      pokeball.classList.remove("throw");
      pokeball.classList.add("wiggle");
    }, timing.wiggleDelay);

    // Phase 4: Catch Successful!
    safeTimeout(() => {
      pokeball.classList.remove("wiggle");
      pokeball.classList.add("caught-success");
      pokeballBtn.classList.remove("active");
      sparks.classList.add("visible");

      if (this.settings.soundEnabled) {
        playCatchSound();
      }
    }, timing.successDelay);

    // Phase 5: Auto-dismiss shortly after catch success (max 1.0s wait post-catch)
    const postWait = Math.min(timing.postCaptureWait || 800, 1000);
    const totalDuration = timing.successDelay + postWait;
    safeTimeout(() => {
      dismiss();
    }, totalDuration);
  }

  async activatePokedexView() {
    const workspace = this.app.workspace;
    let leaf = workspace.getLeavesOfType(VIEW_TYPE_POKEDEX)[0];

    if (!leaf) {
      const newLeaf = workspace.getLeaf("tab");
      await newLeaf.setViewState({
        type: VIEW_TYPE_POKEDEX,
        active: true
      });
      leaf = newLeaf;
    }

    workspace.revealLeaf(leaf);
  }
}

// ============================================================================
// POKEDEX VIEW (ItemView)
// ============================================================================
class PokedexView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.activeTab = "journal"; // "journal" | "grid"
    this.searchQuery = "";
    this.sortBy = "date-desc";
    this.selectedGen = "all";
    this.selectedRarity = "all";
    this.journalDisplayLimit = 50;
  }

  getViewType() {
    return VIEW_TYPE_POKEDEX;
  }

  getDisplayText() {
    return this.plugin.getLang() === "zh" ? "宝可梦图鉴" : "Pokédex";
  }

  getIcon() {
    return "pokeball";
  }

  async onOpen() {
    await this.plugin.checkLocalSpritesStatus();
    this.refresh();
  }

  refresh() {
    const container = this.containerEl.children[1];
    container.empty();
    container.addClass("pokemon-pokedex-view");

    // 1. Header Banner
    this.renderHeader(container);

    // 1b. Offline Sprites Download Banner (if not yet installed)
    if (!this.plugin.hasLocalSprites || this.plugin.isDownloadingSprites) {
      this.renderDownloadBanner(container);
    }

    // 2. Summary Stats Cards
    this.renderStats(container);

    // 3. Navigation & Search Bar
    this.renderNavBar(container);

    // 4. Main Content (Journal Table OR Grid)
    if (this.activeTab === "journal") {
      this.renderJournalTable(container);
    } else {
      this.renderPokedexGrid(container);
    }
  }

  renderHeader(container) {
    const banner = container.createDiv({ cls: "pokedex-header-banner" });
    const titleGroup = banner.createDiv({ cls: "pokedex-title-group" });
    
    const iconWrapper = titleGroup.createDiv({ cls: "pokedex-logo-icon" });
    setIcon(iconWrapper, "pokeball");

    const titleText = titleGroup.createDiv({ cls: "pokedex-title-text" });
    titleText.createEl("h1", { text: this.plugin.t("headerTitle") });
    titleText.createEl("p", { text: this.plugin.t("headerSubtitle") });
  }

  renderDownloadBanner(container) {
    this.downloadBannerEl = container.createDiv({ cls: "pokedex-sprites-banner" });
    this.updateDownloadBannerUI();
  }

  updateDownloadBannerUI() {
    if (!this.downloadBannerEl) return;
    this.downloadBannerEl.empty();

    if (this.plugin.hasLocalSprites && !this.plugin.isDownloadingSprites) {
      this.downloadBannerEl.style.display = "none";
      return;
    }
    this.downloadBannerEl.style.display = "flex";

    const infoDiv = this.downloadBannerEl.createDiv({ cls: "pokedex-sprites-banner-info" });
    infoDiv.createEl("strong", { text: this.plugin.t("bannerTitle") });

    if (this.plugin.isDownloadingSprites) {
      const { current, total } = this.plugin.downloadProgress;
      const pct = total > 0 ? Math.round((current / total) * 100) : 0;
      infoDiv.createEl("span", {
        text: this.plugin.t("bannerDownloading", { current, total, pct })
      });

      const progressWrap = infoDiv.createDiv({ cls: "pokedex-progress-bar-wrap" });
      const progressFill = progressWrap.createDiv({ cls: "pokedex-progress-bar-fill" });
      progressFill.style.width = `${pct}%`;

      const actionsDiv = this.downloadBannerEl.createDiv({ cls: "pokedex-sprites-banner-actions" });
      const cancelBtn = actionsDiv.createEl("button", {
        cls: "pokedex-btn-secondary",
        text: this.plugin.t("bannerPauseBtn")
      });
      cancelBtn.addEventListener("click", () => {
        this.plugin.cancelSpriteDownload = true;
      });
    } else {
      infoDiv.createEl("span", {
        text: this.plugin.t("bannerDesc")
      });

      const actionsDiv = this.downloadBannerEl.createDiv({ cls: "pokedex-sprites-banner-actions" });
      const dlBtn = actionsDiv.createEl("button", {
        cls: "mod-cta pokedex-btn-download",
        text: this.plugin.hasAnyLocalSprite ? this.plugin.t("bannerResumeBtn") : this.plugin.t("bannerDownloadBtn")
      });
      dlBtn.addEventListener("click", () => {
        this.plugin.downloadAllSprites();
      });
    }
  }

  renderStats(container) {
    const statsRow = container.createDiv({ cls: "pokedex-stats-row" });

    const totalCaught = this.plugin.catches.length;
    const uniqueIds = new Set(this.plugin.catches.map(c => c.pokemonId));
    const uniqueCount = uniqueIds.size;
    const shinyCount = this.plugin.catches.filter(c => c.isShiny).length;
    const completionPercent = ((uniqueCount / TOTAL_POKEMON) * 100).toFixed(1);

    const stats = [
      { label: this.plugin.t("statTotalCaught"), value: totalCaught },
      { label: this.plugin.t("statUniquePokemon"), value: `${uniqueCount} / ${TOTAL_POKEMON}` },
      { label: this.plugin.t("statCompletion"), value: `${completionPercent}%` },
      { label: this.plugin.t("statShinyPokemon"), value: shinyCount }
    ];

    stats.forEach(s => {
      const box = statsRow.createDiv({ cls: "pokedex-stat-box" });
      box.createDiv({ cls: "pokedex-stat-value", text: String(s.value) });
      box.createDiv({ cls: "pokedex-stat-label", text: s.label });
    });
  }

  renderNavBar(container) {
    const navBar = container.createDiv({ cls: "pokedex-nav-bar" });

    const tabs = navBar.createDiv({ cls: "pokedex-tabs" });
    
    const journalBtn = tabs.createEl("button", {
      cls: `pokedex-tab-btn ${this.activeTab === "journal" ? "active" : ""}`,
      text: this.plugin.t("tabJournal", { count: this.plugin.catches.length })
    });
    journalBtn.addEventListener("click", () => {
      this.activeTab = "journal";
      this.refresh();
    });

    const gridBtn = tabs.createEl("button", {
      cls: `pokedex-tab-btn ${this.activeTab === "grid" ? "active" : ""}`,
      text: this.plugin.t("tabGrid", { total: TOTAL_POKEMON })
    });
    gridBtn.addEventListener("click", () => {
      this.activeTab = "grid";
      this.searchQuery = "";
      this.refresh();
    });

    // Generation Selector (when in grid)
    if (this.activeTab === "grid") {
      const genSelect = navBar.createEl("select", { cls: "dropdown pokedex-gen-select" });
      const lang = this.plugin.getLang();
      GENERATIONS.forEach(g => {
        const opt = genSelect.createEl("option", {
          value: g.id,
          text: lang === "zh" ? g.nameZh : (lang === "en" ? g.nameEn : g.nameFr)
        });
        if (g.id === this.selectedGen) opt.selected = true;
      });
      genSelect.addEventListener("change", (e) => {
        this.selectedGen = e.target.value;
        this.updateFilteredView();
      });
    }

    // Rarity Selector
    const raritySelect = navBar.createEl("select", { cls: "dropdown pokedex-rarity-select" });
    const rarityOptions = [
      { id: "all", label: this.plugin.t("rarityAll") },
      { id: "common", label: "⚪ " + this.plugin.t("rarityCommon") },
      { id: "uncommon", label: "🟢 " + this.plugin.t("rarityUncommon") },
      { id: "rare", label: "🔵 " + this.plugin.t("rarityRare") },
      { id: "epic", label: "🟣 " + this.plugin.t("rarityEpic") },
      { id: "legendary", label: "🟡 " + this.plugin.t("rarityLegendary") }
    ];
    rarityOptions.forEach(r => {
      const opt = raritySelect.createEl("option", {
        value: r.id,
        text: r.label
      });
      if (r.id === this.selectedRarity) opt.selected = true;
    });
    raritySelect.addEventListener("change", (e) => {
      this.selectedRarity = e.target.value;
      this.updateFilteredView();
    });

    // Search input
    const searchBox = navBar.createDiv({ cls: "pokedex-search-box" });
    const searchInput = searchBox.createEl("input", {
      cls: "pokedex-search-input",
      type: "text",
      placeholder: this.plugin.t("searchPlaceholder")
    });
    searchInput.value = this.searchQuery;
    let searchDebounceTimer = null;
    searchInput.addEventListener("input", (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        this.updateFilteredView();
      }, 200);
    });

    // Sort selector (only for Journal)
    if (this.activeTab === "journal") {
      const sortSelect = navBar.createEl("select", { cls: "dropdown" });
      const sortOptions = [
        { value: "date-desc", text: this.plugin.t("sortDateDesc") },
        { value: "date-asc", text: this.plugin.t("sortDateAsc") },
        { value: "id-asc", text: this.plugin.t("sortIdAsc") },
        { value: "name-asc", text: this.plugin.t("sortNameAsc") }
      ];
      sortOptions.forEach(opt => {
        const o = sortSelect.createEl("option", { value: opt.value, text: opt.text });
        if (opt.value === this.sortBy) o.selected = true;
      });
      sortSelect.addEventListener("change", (e) => {
        this.sortBy = e.target.value;
        this.updateFilteredView();
      });
    }
  }

  getFilteredCatches() {
    let list = [...this.plugin.catches];

    if (this.selectedRarity !== "all") {
      list = list.filter(c => {
        const rarity = c.rarity || this.plugin.getPokemonRarity(c.pokemonId);
        return rarity === this.selectedRarity;
      });
    }

    if (this.searchQuery) {
      const q = this.searchQuery;
      list = list.filter(c => {
        const dbPkm = POKEMON_BY_ID.get(c.pokemonId);
        const frName = dbPkm ? dbPkm.name.toLowerCase() : (c.pokemonName || "").toLowerCase();
        const enName = dbPkm && dbPkm.nameEn ? dbPkm.nameEn.toLowerCase() : "";
        const zhName = (dbPkm ? this.plugin.getPokemonNameZh(dbPkm) : "").toLowerCase();
        const nameMatch = frName.includes(q) || enName.includes(q) || zhName.includes(q) || (c.pokemonName || "").toLowerCase().includes(q);
        const docMatch = (c.documentTitle || "").toLowerCase().includes(q) || (c.documentPath || "").toLowerCase().includes(q);
        const typeMatch = Array.isArray(c.types) && c.types.some(t => {
          const tEn = TYPE_TRANSLATIONS_EN[t] || "";
          const tZh = TYPE_TRANSLATIONS_ZH[t] || "";
          return t.toLowerCase().includes(q) || tEn.toLowerCase().includes(q) || (tZh && tZh.includes(q));
        });
        const numMatch = String(c.pokemonId).includes(q);
        const rarity = c.rarity || this.plugin.getPokemonRarity(c.pokemonId);
        const rarityMatch = rarity.toLowerCase().includes(q) || this.plugin.getRarityName(rarity).toLowerCase().includes(q);
        return nameMatch || docMatch || typeMatch || numMatch || rarityMatch;
      });
    }

    list.sort((a, b) => {
      if (this.sortBy === "date-desc") return (b.timestamp || 0) - (a.timestamp || 0);
      if (this.sortBy === "date-asc") return (a.timestamp || 0) - (b.timestamp || 0);
      if (this.sortBy === "id-asc") return a.pokemonId - b.pokemonId;
      if (this.sortBy === "name-asc") {
        const nameA = this.plugin.getPokemonName(a.pokemonId, a.pokemonName);
        const nameB = this.plugin.getPokemonName(b.pokemonId, b.pokemonName);
        return nameA.localeCompare(nameB);
      }
      return 0;
    });

    return list;
  }

  updateFilteredView() {
    this.journalDisplayLimit = 50;
    const wrapper = this.containerEl.querySelector(".pokedex-content-wrapper");
    if (!wrapper) {
      this.refresh();
      return;
    }
    wrapper.empty();
    if (this.activeTab === "journal") {
      this.populateJournalTable(wrapper);
    } else {
      this.populatePokedexGrid(wrapper);
    }
  }

  renderJournalTable(container) {
    const wrapper = container.createDiv({ cls: "pokedex-content-wrapper" });
    this.populateJournalTable(wrapper);
  }

  populateJournalTable(wrapper) {
    const filtered = this.getFilteredCatches();

    if (filtered.length === 0) {
      const empty = wrapper.createDiv({ cls: "pokedex-empty-state" });
      const icon = empty.createDiv({ cls: "pokedex-empty-icon" });
      setIcon(icon, "pokeball");
      empty.createEl("h3", { text: this.plugin.t("emptyTitle") });
      empty.createEl("p", {
        text: this.searchQuery
          ? this.plugin.t("emptySearchDesc")
          : this.plugin.t("emptyInitialDesc")
      });
      return;
    }

    const canDelete = this.plugin.settings.allowDeletePokemon === true;

    const tableWrapper = wrapper.createDiv({ cls: "pokedex-table-wrapper" });
    const table = tableWrapper.createEl("table", { cls: "pokedex-capture-table" });

    const thead = table.createEl("thead");
    const headerRow = thead.createEl("tr");
    headerRow.createEl("th", { text: this.plugin.t("thSprite") });
    headerRow.createEl("th", { text: this.plugin.t("thName") });
    headerRow.createEl("th", { text: this.plugin.t("thTypes") });
    headerRow.createEl("th", { text: this.plugin.t("thDate") });
    headerRow.createEl("th", { text: this.plugin.t("thDoc") });
    if (canDelete) {
      headerRow.createEl("th", { text: this.plugin.t("thActions") });
    }

    const tbody = table.createEl("tbody");
    const displayedCatches = filtered.slice(0, this.journalDisplayLimit);

    displayedCatches.forEach((entry) => {
      const rarity = entry.rarity || this.plugin.getPokemonRarity(entry.pokemonId);
      const displayName = this.plugin.getPokemonName(entry.pokemonId, entry.pokemonName);

      // Row with rarity contour accent
      const tr = tbody.createEl("tr", {
        cls: `pokedex-journal-row rarity-${rarity}`
      });

      // 1. Sprite thumbnail with rarity contour frame
      const tdSprite = tr.createEl("td");
      const spriteFrame = tdSprite.createDiv({
        cls: `pokedex-table-sprite-frame rarity-${rarity}`
      });
      const img = spriteFrame.createEl("img", {
        cls: "pokedex-table-sprite",
        attr: {
          loading: "lazy",
          decoding: "async"
        }
      });
      this.plugin.applySpriteWithFallback(img, entry.pokemonId, entry.isShiny);
      img.alt = displayName;

      // 2. Name & ID
      const tdName = tr.createEl("td");
      tdName.createDiv({
        cls: "pokedex-pkm-id",
        text: `#${String(entry.pokemonId).padStart(3, "0")}`
      });
      const nameDiv = tdName.createDiv({ cls: "pokedex-pkm-name" });
      nameDiv.createSpan({ text: displayName });
      if (entry.isShiny) {
        nameDiv.createSpan({
          cls: "pokemon-mini-tag tag-s",
          text: this.plugin.t("tagShiny")
        });
      }

      // 3. Types
      const tdTypes = tr.createEl("td");
      if (Array.isArray(entry.types)) {
        entry.types.forEach(t => {
          const cleanType = t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
          tdTypes.createSpan({
            cls: `pokemon-type-badge pokemon-type-${cleanType}`,
            text: this.plugin.getTypeName(t)
          });
        });
      }

      // 4. Date (with 24h format option)
      const tdDate = tr.createEl("td");
      const dateText = entry.timestamp
        ? this.plugin.formatDate(entry.timestamp)
        : (entry.caughtAt || this.plugin.t("unknownDate"));
      tdDate.createSpan({
        cls: "pokedex-date-badge",
        text: dateText
      });

      // 5. Document Link
      const tdDoc = tr.createEl("td");
      const docLink = tdDoc.createEl("a", {
        cls: "pokedex-doc-link",
        text: `📄 ${entry.documentTitle || entry.documentPath}`
      });
      docLink.addEventListener("click", (e) => {
        e.preventDefault();
        this.openDocument(entry.documentPath);
      });

      // 6. Delete Action (only if allowDeletePokemon is checked in settings)
      if (canDelete) {
        const tdAction = tr.createEl("td");
        const delBtn = tdAction.createEl("button", {
          cls: "pokedex-btn-delete",
          text: "🗑️",
          title: this.plugin.t("deleteTooltip")
        });
        delBtn.addEventListener("click", async () => {
          const originalIndex = this.plugin.catches.findIndex(c => c.uid === entry.uid);
          if (originalIndex !== -1) {
            this.plugin.catches.splice(originalIndex, 1);
            await this.plugin.savePluginData();
            new Notice(this.plugin.t("noticeDeleted", { name: displayName }));
            this.refresh();
          }
        });
      }
    });

    if (filtered.length > this.journalDisplayLimit) {
      const loadMoreWrap = wrapper.createDiv({ cls: "pokedex-load-more-wrap" });
      const remaining = filtered.length - this.journalDisplayLimit;
      const btnText = this.plugin.t("loadMoreBtn", {
        remaining,
        s: remaining > 1 ? "s" : ""
      });
      const loadMoreBtn = loadMoreWrap.createEl("button", {
        cls: "pokedex-btn-load-more mod-cta",
        text: btnText
      });
      loadMoreBtn.addEventListener("click", () => {
        this.journalDisplayLimit += 50;
        const currentWrapper = this.containerEl.querySelector(".pokedex-content-wrapper");
        if (currentWrapper) {
          currentWrapper.empty();
          this.populateJournalTable(currentWrapper);
        } else {
          this.refresh();
        }
      });
    }
  }

  renderPokedexGrid(container) {
    const wrapper = container.createDiv({ cls: "pokedex-content-wrapper" });
    this.populatePokedexGrid(wrapper);
  }

  populatePokedexGrid(wrapper) {
    const grid = wrapper.createDiv({ cls: "pokedex-grid-container" });

    // Count normal and shiny catches per pokemon
    const countMap = {};
    const shinyMap = {};

    this.plugin.catches.forEach(c => {
      countMap[c.pokemonId] = (countMap[c.pokemonId] || 0) + 1;
      if (c.isShiny) {
        shinyMap[c.pokemonId] = (shinyMap[c.pokemonId] || 0) + 1;
      }
    });

    const currentGenObj = GENERATIONS.find(g => g.id === this.selectedGen) || GENERATIONS[0];

    POKEMON_DATABASE.forEach(pkm => {
      // Filter by generation
      if (pkm.id < currentGenObj.min || pkm.id > currentGenObj.max) return;

      // Filter by rarity
      if (this.selectedRarity !== "all" && pkm.rarity !== this.selectedRarity) return;

      const totalCount = countMap[pkm.id] || 0;
      const shinyCount = shinyMap[pkm.id] || 0;
      const normalCount = totalCount - shinyCount;
      const isCaught = totalCount > 0;
      const displayName = this.plugin.getPokemonName(pkm);

      if (this.searchQuery) {
        const q = this.searchQuery;
        const zhName = (this.plugin.getPokemonNameZh(pkm) || "").toLowerCase();
        const nameMatch = pkm.name.toLowerCase().includes(q) || (pkm.nameEn && pkm.nameEn.toLowerCase().includes(q)) || zhName.includes(q);
        const numMatch = String(pkm.id).includes(q);
        const typeMatch = Array.isArray(pkm.types) && pkm.types.some(t => {
          const tEn = TYPE_TRANSLATIONS_EN[t] || "";
          const tZh = TYPE_TRANSLATIONS_ZH[t] || "";
          return t.toLowerCase().includes(q) || tEn.toLowerCase().includes(q) || (tZh && tZh.includes(q));
        });
        if (!nameMatch && !numMatch && !typeMatch) return;
      }

      const card = grid.createDiv({
        cls: `pokedex-grid-card ${isCaught ? "caught" : "uncaught"} rarity-${pkm.rarity || "common"}`
      });

      card.createDiv({
        cls: "pokedex-grid-number",
        text: `#${String(pkm.id).padStart(3, "0")}`
      });

      // Badges: Blue = normals, Red = shinies
      if (isCaught) {
        const badgesWrap = card.createDiv({ cls: "pokedex-grid-badges" });
        
        if (normalCount > 0) {
          badgesWrap.createDiv({
            cls: "pokedex-grid-normal-badge",
            text: `x${normalCount}`,
            title: this.plugin.t("normalCountTooltip", { count: normalCount })
          });
        }

        if (shinyCount > 0) {
          badgesWrap.createDiv({
            cls: "pokedex-grid-shiny-badge",
            text: `x${shinyCount}`,
            title: this.plugin.t("shinyCountTooltip", { count: shinyCount })
          });
        }
      }

      const sprite = card.createEl("img", {
        cls: "pokedex-grid-sprite",
        attr: {
          loading: "lazy",
          decoding: "async"
        }
      });
      const showShinySprite = shinyCount > 0 && normalCount === 0;
      this.plugin.applySpriteWithFallback(sprite, pkm.id, showShinySprite);
      sprite.alt = displayName;

      card.createDiv({
        cls: "pokedex-grid-name",
        text: isCaught ? displayName : "???"
      });

      if (isCaught) {
        card.addEventListener("click", () => {
          this.activeTab = "journal";
          this.searchQuery = displayName.toLowerCase();
          this.refresh();
        });
      }
    });
  }

  openDocument(docPath) {
    if (!docPath) return;
    const file = this.app.metadataCache.getFirstLinkpathDest(docPath, "");
    if (file) {
      this.app.workspace.getLeaf(false).openFile(file);
    } else {
      new Notice(this.plugin.t("noticeDocNotFound", { path: docPath }));
    }
  }
}

// ============================================================================
// CONFIRMATION MODAL (Obsidian Community Guidelines Compliant)
// ============================================================================
class ConfirmResetModal extends Modal {
  constructor(app, plugin, onConfirm) {
    super(app);
    this.plugin = plugin;
    this.onConfirm = onConfirm;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl("h3", { text: this.plugin.t("modalResetTitle") });
    contentEl.createEl("p", {
      text: this.plugin.t("modalResetDesc")
    });

    new Setting(contentEl)
      .addButton(btn => btn
        .setButtonText(this.plugin.t("modalCancelBtn"))
        .onClick(() => this.close())
      )
      .addButton(btn => btn
        .setButtonText(this.plugin.t("modalConfirmBtn"))
        .setWarning()
        .onClick(async () => {
          await this.onConfirm();
          this.close();
        })
      );
  }

  onClose() {
    const { contentEl } = this;
    contentEl.empty();
  }
}

// ============================================================================
// SETTINGS TAB
// ============================================================================
class PokemonSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  async display() {
    const { containerEl } = this;
    containerEl.empty();

    await this.plugin.checkLocalSpritesStatus();

    // 0a. Language Selection
    new Setting(containerEl)
      .setName(this.plugin.t("settingsLangHeading"))
      .setHeading();

    new Setting(containerEl)
      .setName(this.plugin.t("settingsLangName"))
      .setDesc(this.plugin.t("settingsLangDesc"))
      .addDropdown(drop => drop
        .addOption("auto", this.plugin.t("settingsLangAuto"))
        .addOption("fr", "🇫🇷 Français")
        .addOption("en", "🇬🇧 English")
        .addOption("zh", "🇨🇳 简体中文")
        .setValue(this.plugin.settings.language || "auto")
        .onChange(async (val) => {
          this.plugin.settings.language = val;
          await this.plugin.savePluginData();
          this.display();
        })
      );

    // 0b. Offline Sprites Download Section
    new Setting(containerEl)
      .setName(this.plugin.t("settingsSpritesHeading"))
      .setHeading();

    const spriteStatusDesc = this.plugin.hasLocalSprites
      ? this.plugin.t("settingsSpritesInstalledDesc")
      : this.plugin.t("settingsSpritesMissingDesc");

    const spriteSetting = new Setting(containerEl)
      .setName(this.plugin.hasLocalSprites ? this.plugin.t("settingsSpritesInstalledName") : this.plugin.t("settingsSpritesMissingName"))
      .setDesc(spriteStatusDesc);

    const progressContainer = containerEl.createDiv({ cls: "pokedex-settings-progress" });
    progressContainer.style.display = this.plugin.isDownloadingSprites ? "block" : "none";

    const updateSettingsProgress = (current, total) => {
      progressContainer.empty();
      if (!this.plugin.isDownloadingSprites) {
        progressContainer.style.display = "none";
        return;
      }
      progressContainer.style.display = "block";
      const pct = total > 0 ? Math.round((current / total) * 100) : 0;
      progressContainer.createDiv({
        cls: "pokedex-settings-progress-label",
        text: this.plugin.t("settingsProgressLabel", { current, total, pct })
      });
      const barWrap = progressContainer.createDiv({ cls: "pokedex-progress-bar-wrap" });
      const barFill = barWrap.createDiv({ cls: "pokedex-progress-bar-fill" });
      barFill.style.width = `${pct}%`;
    };

    if (this.plugin.isDownloadingSprites) {
      updateSettingsProgress(this.plugin.downloadProgress.current, this.plugin.downloadProgress.total);
      spriteSetting.addButton(btn => btn
        .setButtonText(this.plugin.t("bannerPauseBtn"))
        .onClick(() => {
          this.plugin.cancelSpriteDownload = true;
          setTimeout(() => this.display(), 400);
        })
      );
    } else {
      spriteSetting.addButton(btn => btn
        .setButtonText(
          this.plugin.hasLocalSprites
            ? this.plugin.t("settingsRepairBtn")
            : (this.plugin.hasAnyLocalSprite ? this.plugin.t("settingsResumeBtn") : this.plugin.t("bannerDownloadBtn"))
        )
        .setCta()
        .onClick(async () => {
          await this.plugin.downloadAllSprites((cur, tot) => {
            updateSettingsProgress(cur, tot);
          }, false);
          this.display();
        })
      );
    }

    // 1. Characters Threshold
    new Setting(containerEl)
      .setName(this.plugin.t("settingsCatchHeading"))
      .setHeading();

    let freqDebounce = null;
    new Setting(containerEl)
      .setName(this.plugin.t("settingsFreqName"))
      .setDesc(this.plugin.t("settingsFreqDesc"))
      .addSlider(slider => slider
        .setLimits(20, 500, 10)
        .setValue(this.plugin.settings.charactersPerPokemon)
        .setDynamicTooltip()
        .onChange((val) => {
          this.plugin.settings.charactersPerPokemon = val;
          this.plugin.updateStatusBar();
          if (freqDebounce) clearTimeout(freqDebounce);
          freqDebounce = setTimeout(async () => {
            await this.plugin.savePluginData();
          }, 350);
        })
      )
      .addText(text => text
        .setValue(String(this.plugin.settings.charactersPerPokemon))
        .onChange((val) => {
          const num = parseInt(val, 10);
          if (!isNaN(num) && num >= 10) {
            this.plugin.settings.charactersPerPokemon = num;
            this.plugin.updateStatusBar();
            if (freqDebounce) clearTimeout(freqDebounce);
            freqDebounce = setTimeout(async () => {
              await this.plugin.savePluginData();
            }, 350);
          }
        })
      );

    // 2. Notification Position
    new Setting(containerEl)
      .setName(this.plugin.t("settingsPosName"))
      .setDesc(this.plugin.t("settingsPosDesc"))
      .addDropdown(drop => drop
        .addOption("pos-bottom-right", this.plugin.t("settingsPosRight"))
        .addOption("pos-bottom-center", this.plugin.t("settingsPosCenter"))
        .addOption("pos-bottom-left", this.plugin.t("settingsPosLeft"))
        .setValue(this.plugin.settings.notificationPosition)
        .onChange(async (val) => {
          this.plugin.settings.notificationPosition = val;
          await this.plugin.savePluginData();
        })
      );

    // 3. Show Animation Toggle
    new Setting(containerEl)
      .setName(this.plugin.t("settingsAnimName"))
      .setDesc(this.plugin.t("settingsAnimDesc"))
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.showCatchAnimation)
        .onChange(async (val) => {
          this.plugin.settings.showCatchAnimation = val;
          await this.plugin.savePluginData();
        })
      );

    // 3b. Dynamic Spawn Animation Toggle
    new Setting(containerEl)
      .setName(this.plugin.t("settingsDynamicAnimName"))
      .setDesc(this.plugin.t("settingsDynamicAnimDesc"))
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.dynamicSpawnAnimation !== false)
        .onChange(async (val) => {
          this.plugin.settings.dynamicSpawnAnimation = val;
          await this.plugin.savePluginData();
        })
      );

    // 3c. 24-Hour Time Format Toggle
    new Setting(containerEl)
      .setName(this.plugin.t("settings24hName"))
      .setDesc(this.plugin.t("settings24hDesc"))
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.use24HourFormat !== false)
        .onChange(async (val) => {
          this.plugin.settings.use24HourFormat = val;
          await this.plugin.savePluginData();
        })
      );

    // 3d. Allow Pokémon Deletion Toggle (unchecked by default)
    new Setting(containerEl)
      .setName(this.plugin.t("settingsAllowDeleteName"))
      .setDesc(this.plugin.t("settingsAllowDeleteDesc"))
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.allowDeletePokemon === true)
        .onChange(async (val) => {
          this.plugin.settings.allowDeletePokemon = val;
          await this.plugin.savePluginData();
        })
      );

    // 4. Sound Effects Toggle
    new Setting(containerEl)
      .setName(this.plugin.t("settingsSoundName"))
      .setDesc(this.plugin.t("settingsSoundDesc"))
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.soundEnabled)
        .onChange(async (val) => {
          this.plugin.settings.soundEnabled = val;
          await this.plugin.savePluginData();
        })
      );

    // 5. Test Normal Encounter
    new Setting(containerEl)
      .setName(this.plugin.t("settingsTestNormalName"))
      .setDesc(this.plugin.t("settingsTestNormalDesc"))
      .addButton(btn => btn
        .setButtonText(this.plugin.t("settingsTestNormalBtn"))
        .onClick(() => {
          const activeFile = this.app.workspace.getActiveFile();
          const docPath = activeFile ? activeFile.path : this.plugin.t("testNoteFile");
          const docTitle = activeFile ? activeFile.basename : this.plugin.t("testNoteTitle");
          this.plugin.triggerEncounter(docPath, docTitle, false);
        })
      );

    // 7. Reset Data
    new Setting(containerEl)
      .setName(this.plugin.t("settingsDataHeading"))
      .setHeading();

    new Setting(containerEl)
      .setName(this.plugin.t("settingsResetCountName"))
      .setDesc(this.plugin.t("settingsResetCountDesc"))
      .addButton(btn => btn
        .setButtonText(this.plugin.t("settingsResetCountBtn"))
        .onClick(async () => {
          this.plugin.settings.currentKeystrokeCount = 0;
          await this.plugin.savePluginData();
          new Notice(this.plugin.t("noticeCountReset"));
        })
      );

    new Setting(containerEl)
      .setName(this.plugin.t("settingsClearAllName"))
      .setDesc(this.plugin.t("settingsClearAllDesc"))
      .addButton(btn => btn
        .setButtonText(this.plugin.t("settingsClearAllBtn"))
        .setWarning()
        .onClick(() => {
          new ConfirmResetModal(this.app, this.plugin, async () => {
            this.plugin.catches = [];
            this.plugin.settings.totalCharactersTyped = 0;
            this.plugin.settings.currentKeystrokeCount = 0;
            await this.plugin.savePluginData();
            new Notice(this.plugin.t("noticePokedexCleared"));
          }).open();
        })
      );
  }
}

module.exports = PokemonPokedexPlugin;



