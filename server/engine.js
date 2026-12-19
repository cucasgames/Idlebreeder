// Pokemoon — motor do jogo (roda no servidor). JS puro, funciona em Deno e Node.
export const MAXDEX = 251, BASE_SHINY = 4096;
export const SAFARI_COST = 500, SAFARI_BALLS = 30;
// horário de Brasília (UTC-3): noite das 18h às 6h; Safari aos sábados e domingos
export const brt = t => new Date(t - 3 * 3600e3);
export const isNight = t => { const h = brt(t).getUTCHours(); return h >= 18 || h < 6; };
export const isWeekend = t => { const d = brt(t).getUTCDay(); return d === 0 || d === 6; };
export const SAFARI = { n: 'Zona Safari', th: 'safari', min: 22, max: 30, pool: [[115, 1], [128, 2], [113, 1], [123, 2], [127, 2], [102, 4], [111, 4], [30, 4], [33, 4], [84, 4], [114, 3], [147, 1]] };
export const ENC_MS = 8000, OFFLINE_CAP = 8 * 3600e3, REST_MS = 20000;
export const CATCH_HP = 0.3, CATCH_DIFF = 0.55, FLEE = 0.12, FRAG_DROP = 0.03;
export const EGG_FEE = 200, LAY_MS = 5 * 60e3, HATCH_MS = 20 * 60e3, INCUB = 4, FRAG_COST = 10;
export const MARKET_TAX = 0.07, KNOT_DROP = 0.005, TICKET_START = 3, FRAG_PER_TICKET = 10;

export const NAT = ['Hardy','Lonely','Brave','Adamant','Naughty','Bold','Docile','Relaxed','Impish','Lax','Timid','Hasty','Serious','Jolly','Naive','Modest','Mild','Quiet','Bashful','Rash','Calm','Gentle','Sassy','Careful','Quirky'];
const NO = [1, 2, 5, 3, 4];
export const natMod = n => { const u = NO[Math.floor(n / 5)], d = NO[n % 5]; return u === d ? [0, 0] : [u, d]; };

const CH = {normal:[[],['rock','steel'],['ghost']],fire:[['grass','ice','bug','steel'],['fire','water','rock','dragon'],[]],water:[['fire','ground','rock'],['water','grass','dragon'],[]],electric:[['water','flying'],['electric','grass','dragon'],['ground']],grass:[['water','ground','rock'],['fire','grass','poison','flying','bug','dragon','steel'],[]],ice:[['grass','ground','flying','dragon'],['fire','water','ice','steel'],[]],fighting:[['normal','ice','rock','dark','steel'],['poison','flying','psychic','bug','fairy'],['ghost']],poison:[['grass','fairy'],['poison','ground','rock','ghost'],['steel']],ground:[['fire','electric','poison','rock','steel'],['grass','bug'],['flying']],flying:[['grass','fighting','bug'],['electric','rock','steel'],[]],psychic:[['fighting','poison'],['psychic','steel'],['dark']],bug:[['grass','psychic','dark'],['fire','fighting','poison','flying','ghost','steel','fairy'],[]],rock:[['fire','ice','flying','bug'],['fighting','ground','steel'],[]],ghost:[['psychic','ghost'],['dark'],['normal']],dragon:[['dragon'],['steel'],['fairy']],dark:[['psychic','ghost'],['fighting','dark','fairy'],[]],steel:[['ice','rock','fairy'],['fire','water','electric','steel'],[]],fairy:[['fighting','dragon','dark'],['fire','poison','steel'],[]]};
export const eff = (a, defs) => CH[a] ? defs.reduce((m, t) => m * (CH[a][0].includes(t) ? 2 : CH[a][1].includes(t) ? .5 : CH[a][2].includes(t) ? 0 : 1), 1) : 1;

export const BALLS = [{ k: 'poke', n: 'Pokébola', p: 20, m: 1 }, { k: 'great', n: 'Grande Bola', p: 60, m: 1.5 }, { k: 'ultra', n: 'Ultra Bola', p: 120, m: 2 }];
export const ITEMS = {
  stone: { n: 'Pedra da Evolução', d: 'Evolui quem não evolui por nível', p: 500, stack: true },
  ever: { n: 'Pedra Eterna', d: 'Na creche, o filhote herda a natureza do Pai 1', p: 3000 },
  knot: { n: 'Laço do Destino', d: 'Na creche, o filhote herda 5 IVs em vez de 3. Raríssimo: só cai em raids', p: 0 },
  ticket: { n: 'Ticket de Raid', d: 'Entrada pra uma raid. Preço provisório', p: 1500, stack: true },
};

export const CITIES = [
  { n: 'Pewter', reg: 'kanto', badge: 'Insígnia Pedra', routes: [
    { n: 'Rota 1', th: 'campo', min: 2, max: 5, c: [16, 19], r: [], nt: [43], tr: { n: 'Jovem Tiago', t: [[19, 4], [16, 5]] } },
    { n: 'Rota 22', th: 'campo', min: 3, max: 5, c: [19, 21, 29, 32], r: [56], nt: [43], tr: { n: 'Rival', rival: 1 } },
    { n: 'Rota 2', th: 'campo', min: 3, max: 6, c: [16, 19, 10, 13], r: [], nt: [48], tr: { n: 'Caçador de Insetos Rui', t: [[10, 7], [13, 7]] } },
    { n: 'Floresta de Viridian', th: 'floresta', min: 4, max: 7, c: [10, 13, 11, 14], r: [25], nt: [48], tr: { n: 'Caçador de Insetos Davi', t: [[11, 9], [14, 9], [10, 9]] } }],
    gym: { tr: [{ n: 'Campista Léo', t: [[50, 11], [27, 11]] }], leader: { n: 'Líder Brock', t: [[74, 12], [95, 14]], iv: 20 }, reward: { great: 10, coins: 1000 }, item: 'ever' } },
  { n: 'Cerulean', reg: 'kanto', badge: 'Insígnia Cascata', routes: [
    { n: 'Rota 3', th: 'montanha', min: 6, max: 12, c: [21, 39, 23, 56], r: [27], nt: [41], tr: { n: 'Jovem Caio', t: [[21, 11], [19, 11], [23, 12]] } },
    { n: 'Mt. Moon', th: 'caverna', min: 8, max: 12, c: [41, 74, 46], r: [35, 138, 140], nt: [35], tr: { n: 'Recruta Rocket', t: [[19, 13], [41, 13], [23, 14]] } },
    { n: 'Rota 4', th: 'montanha', min: 9, max: 13, c: [19, 21, 23, 56], r: [], nt: [41], tr: { n: 'Rival', rival: 2 } },
    { n: 'Rotas 24 e 25', th: 'campo', min: 10, max: 15, c: [43, 69, 16, 48], r: [63], nt: [41], tr: { n: 'Montanhista Beto', t: [[74, 16], [66, 16], [95, 17]] } }],
    gym: { tr: [{ n: 'Nadadora Lia', t: [[116, 17], [90, 17]] }, { n: 'Pescador Zé', t: [[118, 18], [60, 18]] }], leader: { n: 'Líder Misty', t: [[120, 19], [121, 22]], iv: 22 }, reward: { ultra: 5, stone: 1, coins: 2000 } } },
  { n: 'Vermilion', reg: 'kanto', badge: 'Insígnia Trovão', routes: [
    { n: 'Rota 5', th: 'campo', min: 13, max: 16, c: [16, 52, 43, 69], r: [], nt: [52], tr: { n: 'Jovem Lucas', t: [[52, 16], [43, 16]] } },
    { n: 'Rota 6', th: 'campo', min: 14, max: 17, c: [16, 52, 43, 69], r: [54], nt: [54], tr: { n: 'Campista Ricardo', t: [[54, 17], [69, 17]] } },
    { n: 'Rota 11', th: 'campo', min: 15, max: 19, c: [21, 23, 96], r: [122], nt: [96], tr: { n: 'Mecânico Bruno', t: [[81, 19], [100, 19]] } },
    { n: 'Caverna Diglett', th: 'caverna', min: 15, max: 22, c: [50], r: [51], nt: [], tr: { n: 'Montanhista Jorge', t: [[50, 21], [74, 21], [51, 22]] } }],
    gym: { tr: [{ n: 'Marinheiro Davi', t: [[66, 21], [72, 21]] }, { n: 'Cavalheiro Tom', t: [[100, 22], [25, 22]] }], leader: { n: 'Líder Lt. Surge', t: [[100, 21], [25, 18], [26, 24]], iv: 23 }, reward: { ultra: 5, coins: 3000 } } },
  { n: 'Celadon', reg: 'kanto', badge: 'Insígnia Arco-Íris', routes: [
    { n: 'Rota 9', th: 'montanha', min: 16, max: 19, c: [19, 21, 23, 27], r: [29], nt: [41], tr: { n: 'Jovem Pedro', t: [[19, 19], [23, 19], [27, 19]] } },
    { n: 'Túnel de Pedra', th: 'caverna', min: 15, max: 19, c: [41, 74, 66, 95], r: [104], nt: [], tr: { n: 'Montanhista Lenny', t: [[74, 20], [66, 20], [95, 21]] } },
    { n: 'Torre Pokémon', th: 'caverna', min: 20, max: 25, c: [92, 104], r: [93], nt: [92], tr: { n: 'Médium Hilda', t: [[92, 23], [92, 24], [93, 25]] } },
    { n: 'Rotas 7 e 8', th: 'campo', min: 18, max: 22, c: [52, 58, 37, 16], r: [133], nt: [52], tr: { n: 'Jovem Marcos', t: [[58, 22], [37, 22]] } }],
    gym: { tr: [{ n: 'Garota Lívia', t: [[43, 24], [69, 24]] }, { n: 'Beldade Sara', t: [[44, 26], [70, 26]] }], leader: { n: 'Líder Erika', t: [[71, 29], [114, 24], [45, 29]], iv: 24 }, reward: { stone: 2, coins: 4000 } } },
  { n: 'Fuchsia', reg: 'kanto', badge: 'Insígnia Alma', routes: [
    { n: 'Rotas 12 e 13', th: 'campo', min: 22, max: 27, c: [43, 69, 48, 17], r: [132, 83], nt: [48], tr: { n: 'Pescador Ned', t: [[118, 26], [60, 26], [129, 27]] } },
    { n: 'Rotas 14 e 15', th: 'campo', min: 24, max: 29, c: [44, 70, 49, 17], r: [132, 108], nt: [49], tr: { n: 'Motoqueiro Jaime', t: [[109, 28], [88, 28]] } },
    { n: 'Pista de Ciclismo', th: 'campo', min: 24, max: 29, c: [19, 20, 21, 22, 84], r: [], nt: [20], tr: { n: 'Motoqueiro Lauro', t: [[109, 29], [109, 29], [110, 30]] } }],
    gym: { tr: [{ n: 'Malabarista Kirk', t: [[96, 34], [97, 36]] }], leader: { n: 'Líder Koga', t: [[109, 37], [89, 39], [109, 37], [110, 43]], iv: 25 }, reward: { ultra: 10, coins: 5000 } } },
  { n: 'Saffron', reg: 'kanto', badge: 'Insígnia Pântano', routes: [
    { n: 'Rotas 19 e 20', th: 'mar', min: 25, max: 35, c: [72, 116, 118, 120], r: [90, 98], nt: [72], tr: { n: 'Nadador Luís', t: [[72, 33], [116, 33], [121, 34]] } },
    { n: 'Ilhas Seafoam', th: 'caverna', min: 30, max: 36, c: [86, 79, 41, 42], r: [87], nt: [42], tr: { n: 'Mergulhador Teo', t: [[86, 35], [79, 35], [87, 36]] } },
    { n: 'Silph Co.', th: 'arena', min: 28, max: 35, c: [81, 100], r: [137, 106, 107], nt: [], tr: { n: 'Recruta Rocket', t: [[24, 33], [110, 33], [42, 34]] } }],
    gym: { tr: [{ n: 'Paranormal Jonas', t: [[64, 38], [96, 38]] }], leader: { n: 'Líder Sabrina', t: [[64, 38], [122, 37], [49, 38], [65, 43]], iv: 26 }, reward: { ultra: 10, coins: 6000 } } },
  { n: 'Cinnabar', reg: 'kanto', badge: 'Insígnia Vulcão', routes: [
    { n: 'Rota 21', th: 'mar', min: 30, max: 36, c: [72, 73, 116, 118, 119], r: [131], nt: [73], tr: { n: 'Pescador Hugo', t: [[119, 37], [73, 37], [130, 38]] } },
    { n: 'Mansão Pokémon', th: 'caverna', min: 32, max: 38, c: [58, 77, 88, 109], r: [132, 126, 142], nt: [88], tr: { n: 'Cientista Ivo', t: [[88, 38], [109, 38], [101, 39]] } }],
    gym: { tr: [{ n: 'Nerd Erik', t: [[58, 41], [77, 41], [78, 42]] }], leader: { n: 'Líder Blaine', t: [[58, 42], [77, 40], [78, 42], [59, 47]], iv: 27 }, reward: { ultra: 15, coins: 7000 } } },
  { n: 'Viridian', reg: 'kanto', badge: 'Insígnia Terra', routes: [
    { n: 'Usina Abandonada', th: 'caverna', min: 32, max: 38, c: [81, 82, 100, 101, 25], r: [125], nt: [], tr: { n: 'Cientista Rui', t: [[82, 40], [101, 40], [125, 41]] } },
    { n: 'Rota 23', th: 'montanha', min: 40, max: 45, c: [22, 24, 57], r: [], nt: [42], tr: { n: 'Treinadora Elite Ana', t: [[57, 44], [24, 44], [22, 45]] } }],
    gym: { tr: [{ n: 'Treinador Elite Lucas', t: [[34, 44], [31, 44]] }], leader: { n: 'Líder Giovanni', t: [[111, 45], [51, 42], [31, 44], [34, 45], [112, 50]], iv: 28 }, reward: { ultra: 20, coins: 10000 } } },
  { n: 'Liga Pokémon', reg: 'kanto', league: 1, badge: 'Campeão de Kanto', routes: [
    { n: 'Estrada Vitória', th: 'caverna', min: 40, max: 46, c: [66, 67, 74, 75, 95, 41, 42], r: [105], nt: [42], tr: { n: 'Treinador Elite Saulo', t: [[67, 48], [75, 48], [105, 49]] } }],
    gym: { tr: [{ n: 'Elite 4 Lorelei', t: [[87, 54], [91, 53], [80, 54], [124, 56], [131, 56]] }, { n: 'Elite 4 Bruno', t: [[95, 53], [107, 55], [106, 55], [95, 54], [68, 58]] }, { n: 'Elite 4 Agatha', t: [[94, 56], [42, 56], [93, 55], [24, 58], [94, 60]] }, { n: 'Elite 4 Lance', t: [[130, 58], [148, 56], [148, 56], [142, 60], [149, 62]] }],
      leader: { n: 'Campeão Rival', t: [[18, 61], [65, 59], [112, 61], [130, 61], [103, 61]], iv: 30 }, reward: { ultra: 30, coins: 30000 } } },
  { n: 'Violet', reg: 'johto', badge: 'Insígnia Zéfiro', routes: [
    { n: 'Rota 29', th: 'campo', min: 16, max: 20, c: [16, 161, 19], r: [], nt: [163], tr: { n: 'Jovem Joel', t: [[161, 19], [16, 20]] } },
    { n: 'Rota 30', th: 'floresta', min: 17, max: 21, c: [10, 13, 165, 16], r: [], nt: [167, 163], tr: { n: 'Caçador de Insetos Wade', t: [[11, 20], [14, 20], [165, 21]] } },
    { n: 'Rota 31', th: 'campo', min: 18, max: 22, c: [69, 16, 19, 10], r: [], nt: [92, 163], tr: { n: 'Jovem Mikey', t: [[19, 21], [16, 21], [161, 22]] } },
    { n: 'Caverna Escura', th: 'caverna', min: 19, max: 23, c: [41, 74], r: [206, 202], nt: [], tr: { n: 'Montanhista Rui', t: [[74, 22], [95, 23]] } },
    { n: 'Ruínas de Alph', th: 'caverna', min: 19, max: 24, c: [201, 177], r: [235], nt: [], tr: { n: 'Pesquisador Lauro', t: [[201, 23], [177, 24]] } }],
    gym: { tr: [{ n: 'Passarinheiro Hal', t: [[16, 23], [21, 23]] }], leader: { n: 'Líder Falkner', t: [[16, 25], [17, 27]], iv: 22 }, reward: { great: 10, coins: 3000 } } },
  { n: 'Azalea', reg: 'johto', badge: 'Insígnia Colmeia', routes: [
    { n: 'Rota 32', th: 'campo', min: 22, max: 26, c: [179, 187, 23, 16], r: [194, 211], nt: [163], tr: { n: 'Pescador Ralph', t: [[129, 25], [118, 25], [60, 26]] } },
    { n: 'Caverna União', th: 'caverna', min: 23, max: 27, c: [41, 74, 95, 27], r: [194], nt: [], tr: { n: 'Montanhista Russel', t: [[74, 26], [74, 26], [95, 27]] } },
    { n: 'Rota 33', th: 'montanha', min: 24, max: 28, c: [21, 23, 187, 74], r: [190, 214], nt: [41], tr: { n: 'Montanhista Anthony', t: [[74, 27], [66, 28]] } },
    { n: 'Floresta Ilex', th: 'floresta', min: 25, max: 29, c: [10, 11, 13, 14, 46, 43], r: [204], nt: [167, 163], tr: { n: 'Recruta Rocket', t: [[41, 28], [19, 28], [23, 29]] } }],
    gym: { tr: [{ n: 'Caçador de Insetos Al', t: [[14, 28], [11, 28]] }, { n: 'Caçador de Insetos Benny', t: [[165, 29], [167, 29]] }], leader: { n: 'Líder Bugsy', t: [[11, 30], [14, 30], [123, 32]], iv: 24 }, reward: { ultra: 10, coins: 4000 } } },
  { n: 'Goldenrod', reg: 'johto', badge: 'Insígnia Planície', routes: [
    { n: 'Rota 34', th: 'campo', min: 28, max: 32, c: [63, 96, 19, 16], r: [132], nt: [163], tr: { n: 'Criador Bia', t: [[132, 31], [63, 31]] } },
    { n: 'Rota 35', th: 'campo', min: 28, max: 33, c: [29, 32, 39, 63, 16], r: [193, 175], nt: [163], tr: { n: 'Policial Rui', t: [[58, 32], [58, 33]] } },
    { n: 'Parque Nacional', th: 'floresta', min: 29, max: 34, c: [10, 13, 48, 191], r: [123, 127], nt: [167], tr: { n: 'Caçador de Insetos Ed', t: [[48, 33], [123, 34]] } },
    { n: 'Rota 36', th: 'campo', min: 30, max: 34, c: [58, 37, 69, 209], r: [185], nt: [163, 234], tr: { n: 'Paranormal Mark', t: [[63, 33], [177, 34]] } }],
    gym: { tr: [{ n: 'Garota Carrie', t: [[35, 32], [39, 32]] }, { n: 'Beldade Vitória', t: [[183, 32], [35, 33]] }], leader: { n: 'Líder Whitney', t: [[35, 34], [241, 36]], iv: 24 }, reward: { great: 15, coins: 5000 } } },
  { n: 'Ecruteak', reg: 'johto', badge: 'Insígnia Névoa', routes: [
    { n: 'Rota 37', th: 'campo', min: 32, max: 36, c: [16, 17, 37, 58], r: [], nt: [234, 163], tr: { n: 'Gêmeas Ana e Ane', t: [[37, 35], [58, 35]] } },
    { n: 'Rota 38', th: 'campo', min: 33, max: 37, c: [20, 53, 161, 162], r: [241, 209], nt: [164, 198], tr: { n: 'Beldade Olívia', t: [[53, 36], [162, 36]] } },
    { n: 'Rota 39', th: 'campo', min: 33, max: 37, c: [79, 52, 241, 16], r: [], nt: [198], tr: { n: 'Pokéfã Jaime', t: [[241, 36], [79, 37]] } },
    { n: 'Torre Queimada', th: 'caverna', min: 34, max: 38, c: [19, 92, 109, 88], r: [58], nt: [200], tr: { n: 'Super Nerd Sam', t: [[109, 37], [88, 37], [92, 38]] } }],
    gym: { tr: [{ n: 'Médium Ping', t: [[92, 36], [93, 37]] }], leader: { n: 'Líder Morty', t: [[92, 38], [93, 40], [93, 40], [94, 42]], iv: 25 }, reward: { ultra: 10, coins: 6000 } } },
  { n: 'Cianwood', reg: 'johto', badge: 'Insígnia Tempestade', routes: [
    { n: 'Rotas 40 e 41', th: 'mar', min: 36, max: 42, c: [72, 73, 118, 226], r: [222], nt: [170], tr: { n: 'Nadadora Elaine', t: [[72, 40], [226, 41]] } },
    { n: 'Redemoinhos', th: 'caverna', min: 38, max: 43, c: [72, 86, 116, 117], r: [87], nt: [170], tr: { n: 'Mergulhador Teo', t: [[86, 42], [117, 42]] } },
    { n: 'Costa de Cianwood', th: 'mar', min: 38, max: 43, c: [98, 72, 120], r: [213], nt: [171], tr: { n: 'Faixa-Preta Nob', t: [[56, 42], [57, 43]] } }],
    gym: { tr: [{ n: 'Faixa-Preta Lao', t: [[56, 42], [57, 42]] }], leader: { n: 'Líder Chuck', t: [[57, 42], [62, 45]], iv: 26 }, reward: { ultra: 10, coins: 7000 } } },
  { n: 'Olivine', reg: 'johto', badge: 'Insígnia Mineral', routes: [
    { n: 'Rota 42', th: 'montanha', min: 40, max: 46, c: [20, 22, 57, 183], r: [], nt: [228], tr: { n: 'Pokéfã Rafa', t: [[183, 44], [184, 45]] } },
    { n: 'Monte Mortar', th: 'caverna', min: 40, max: 46, c: [41, 42, 66, 67, 218], r: [236], nt: [], tr: { n: 'Carateca Kiyo', t: [[106, 45], [107, 45], [237, 46]] } },
    { n: 'Farol de Olivine', th: 'arena', min: 41, max: 46, c: [81, 100, 82], r: [179], nt: [], tr: { n: 'Cavalheiro Preston', t: [[58, 45], [59, 46]] } }],
    gym: { tr: [{ n: 'Treinadora Elite Mila', t: [[82, 46], [180, 46]] }], leader: { n: 'Líder Jasmine', t: [[81, 46], [81, 46], [208, 50]], iv: 27 }, reward: { ultra: 15, coins: 8000 } } },
  { n: 'Mahogany', reg: 'johto', badge: 'Insígnia Geleira', routes: [
    { n: 'Rota 43', th: 'campo', min: 44, max: 48, c: [48, 49, 203, 20], r: [], nt: [163, 198], tr: { n: 'Recruta Rocket', t: [[24, 47], [110, 47], [42, 48]] } },
    { n: 'Lago da Fúria', th: 'mar', min: 45, max: 50, c: [129, 130, 118, 119], r: [], nt: [], tr: { n: 'Pescador Brian', t: [[130, 49], [119, 49]] } },
    { n: 'Rota 44', th: 'campo', min: 46, max: 50, c: [70, 114, 55, 203], r: [223], nt: [228], tr: { n: 'Treinador Elite Allen', t: [[70, 49], [114, 49], [55, 50]] } },
    { n: 'Caminho de Gelo', th: 'caverna', min: 47, max: 52, c: [41, 42, 86, 215, 220, 221], r: [225, 124], nt: [215], tr: { n: 'Esquiador Diana', t: [[86, 50], [220, 51]] } }],
    gym: { tr: [{ n: 'Esquiador Roger', t: [[86, 48], [87, 49]] }], leader: { n: 'Líder Pryce', t: [[86, 50], [87, 52], [221, 54]], iv: 28 }, reward: { ultra: 15, coins: 9000 } } },
  { n: 'Blackthorn', reg: 'johto', badge: 'Insígnia Ascendente', routes: [
    { n: 'Rota 45', th: 'montanha', min: 48, max: 52, c: [74, 75, 207, 231], r: [227, 216], nt: [], tr: { n: 'Montanhista Erik', t: [[75, 51], [207, 52]] } },
    { n: 'Rota 46', th: 'montanha', min: 48, max: 52, c: [19, 21, 74, 231], r: [], nt: [216], tr: { n: 'Campista Ted', t: [[232, 52], [22, 52]] } },
    { n: 'Toca do Dragão', th: 'caverna', min: 50, max: 54, c: [147, 129, 60, 61], r: [148], nt: [], tr: { n: 'Domador de Dragões Paul', t: [[147, 53], [148, 54]] } }],
    gym: { tr: [{ n: 'Domador de Dragões Erick', t: [[147, 52], [148, 54]] }], leader: { n: 'Líder Clair', t: [[148, 54], [148, 54], [148, 54], [230, 58]], iv: 29 }, reward: { ultra: 20, coins: 12000 } } },
  { n: 'Liga de Johto', reg: 'johto', league: 1, badge: 'Campeão de Johto', routes: [
    { n: 'Rotas 26 e 27', th: 'montanha', min: 52, max: 58, c: [22, 24, 55, 203], r: [], nt: [198], tr: { n: 'Treinador Elite Jake', t: [[24, 56], [203, 57]] } },
    { n: 'Estrada Vitória de Johto', th: 'caverna', min: 54, max: 60, c: [75, 95, 67, 105], r: [246], nt: [], tr: { n: 'Treinadora Elite Joyce', t: [[105, 58], [67, 58], [248, 60]] } }],
    gym: { tr: [{ n: 'Elite 4 Will', t: [[178, 60], [124, 59], [80, 60], [103, 61], [178, 62]] }, { n: 'Elite 4 Koga', t: [[168, 60], [49, 61], [205, 62], [89, 62], [169, 63]] }, { n: 'Elite 4 Bruno', t: [[237, 61], [106, 61], [107, 61], [95, 62], [68, 64]] }, { n: 'Elite 4 Karen', t: [[197, 62], [45, 62], [198, 64], [94, 64], [229, 66]] }],
      leader: { n: 'Campeão Lance', t: [[130, 64], [149, 65], [149, 65], [149, 66], [6, 66], [142, 65]], iv: 31 }, reward: { ultra: 40, coins: 50000 }, champ: 1 } },
];
CITIES.forEach((c, ci) => c.routes.forEach((r, ri) => { r.ci = ci; r.ri = ri; }));
export const ROUTES = CITIES.flatMap(c => c.routes);
ROUTES.forEach((r, i) => r.gi = i);
export const LEGS = [
  { k: 'zapdos', n: 'Usina Abandonada', id: 145, lv: 50, b: 2 },
  { k: 'articuno', n: 'Ilhas Seafoam', id: 144, lv: 50, b: 5 },
  { k: 'moltres', n: 'Estrada Vitória', id: 146, lv: 50, b: 8 },
  { k: 'mewtwo', n: 'Caverna Cerulean', id: 150, lv: 70, b: 9 }];
export const RAIDS = [
  { k: 'arcanine', id: 59, lv: 45, b: 8, tier: 2 }, { k: 'gengar', id: 94, lv: 45, b: 8, tier: 2 }, { k: 'lapras', id: 131, lv: 48, b: 8, tier: 3 }, { k: 'gyarados', id: 130, lv: 48, b: 8, tier: 3 }, { k: 'snorlax', id: 143, lv: 50, b: 8, tier: 3 },
  { k: 'zapdos', id: 145, lv: 60, b: 8, tier: 5, leg: 1 }, { k: 'articuno', id: 144, lv: 60, b: 8, tier: 5, leg: 1 }, { k: 'moltres', id: 146, lv: 60, b: 8, tier: 5, leg: 1 }, { k: 'mewtwo', id: 150, lv: 75, b: 8, tier: 6, leg: 1 },
  { k: 'raikou', id: 243, lv: 65, b: 8, reg: 'johto', tier: 5, leg: 1 }, { k: 'entei', id: 244, lv: 65, b: 8, reg: 'johto', tier: 5, leg: 1 }, { k: 'suicune', id: 245, lv: 65, b: 8, reg: 'johto', tier: 5, leg: 1 },
  { k: 'tyranitar', id: 248, lv: 62, b: 8, reg: 'johto', tier: 4 }, { k: 'lugia', id: 249, lv: 75, b: 8, reg: 'johto', tier: 6, leg: 1 }, { k: 'hooh', id: 250, lv: 75, b: 8, reg: 'johto', tier: 6, leg: 1 }];
const CNT = { 1: 4, 4: 7, 7: 1 };
export const STARTERS = [1, 4, 7];

export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const need = l => l ** 3;
export const cap = n => String(n).split('-').map(w => w ? w[0].toUpperCase() + w.slice(1) : w).join(' ');
const uuid = () => crypto.randomUUID();

/* ---------------- dados (PokéAPI com cache) ---------------- */
// store: { get(key) -> data|undefined, set(key,data), fetch(path) -> json }
export function makeDex(store) {
  const idOf = u => +u.split('/').filter(Boolean).pop();
  async function cached(key, path, reduce) {
    let v = store.get(key);
    if (v) return v;
    v = reduce(await store.fetch(path));
    await store.set(key, v);
    return v;
  }
  const mon = id => cached('m2:' + id, 'pokemon/' + id, d => {
    const lm = d.moves.map(m => { const v = m.version_group_details.filter(x => x.move_learn_method.name === 'level-up'); return v.length ? [m.move.name, Math.min(...v.map(x => x.level_learned_at))] : null; }).filter(Boolean).sort((a, b) => a[1] - b[1]);
    const em = d.moves.filter(m => m.version_group_details.some(x => x.move_learn_method.name === 'egg')).map(m => m.move.name);
    return { n: d.name, t: d.types.map(x => x.type.name), st: d.stats.map(x => x.base_stat), b: d.base_experience || 60, lm, em };
  });
  const species = id => cached('sp:' + id, 'pokemon-species/' + id, d => ({
    cr: d.capture_rate, ch: idOf(d.evolution_chain.url), eg: d.egg_groups.map(g => g.name), ne: d.egg_groups.some(g => g.name === 'no-eggs'),
    gr: d.gender_rate, leg: !!(d.is_legendary || d.is_mythical),
  }));
  async function chain(id) {
    const sp = await species(id);
    return cached('ch:' + sp.ch, 'evolution-chain/' + sp.ch, d => {
      const out = { root: idOf(d.chain.species.url), fam: [], evo: {} };
      const walk = n => { const i = idOf(n.species.url); out.fam.push(i); out.evo[i] = n.evolves_to.map(e => { const x = e.evolution_details[0] || {}; return { to: idOf(e.species.url), lvl: x.trigger && x.trigger.name === 'level-up' && x.min_level ? x.min_level : null }; }); n.evolves_to.forEach(walk); };
      walk(d.chain); return out;
    });
  }
  const evos = async (id, max = 151) => ((await chain(id)).evo[id] || []).filter(e => e.to <= max);
  const mv = n => cached('mv:' + n, 'move/' + n, d => ({ p: d.power || 0, t: d.type.name, c: d.damage_class.name, a: d.accuracy || 100 }));
  const TACKLE = { p: 40, t: 'normal', c: 'physical', a: 100 };
  async function move(n) { if (n === 'tackle') return TACKLE; try { return await mv(n); } catch { return TACKLE; } }
  async function pickMoves(id, lv) {
    const c = (await mon(id)).lm.filter(x => x[1] <= lv).reverse(), res = []; let k = 0;
    for (const [n] of c) { if (res.length >= 4 || k++ > 12) break; if (res.includes(n)) continue; const d = await move(n); if (d.p) res.push(n); }
    return res.length ? res : ['tackle'];
  }
  return { mon, species, chain, evos, move, pickMoves };
}

/* ---------------- Pokémon ---------------- */
export function makeGame(D) {
  const S = {}; // sync caches for stats
  const genderOf = sp => sp.gr < 0 ? null : Math.random() * 8 < sp.gr ? 'F' : 'M';
  async function newMon(id, lv, o = {}) {
    const sp = await D.species(id); await D.mon(id);
    const m = { id: uuid(), species: id, lv, xp: need(lv), iv: o.iv || Array.from({ length: 6 }, () => rnd(0, 31)), nat: o.nat ?? rnd(0, 24),
      sh: Math.random() < (o.rolls || 1) / BASE_SHINY, ot: o.ot, otn: o.otn, mv: await D.pickMoves(id, lv), g: o.g !== undefined ? o.g : genderOf(sp), loc: 'box', pos: 0 };
    await prep(m); m.hp = m.max; return m;
  }
  async function prep(m) { const d = await D.mon(m.species); S[m.species] = d; for (const n of m.mv) await D.move(n); m.max = stats(m)[0]; if (m.hp == null || m.hp > m.max) m.hp = m.max; return m; }
  function stats(m) {
    const b = (S[m.species] || { st: [50, 50, 50, 50, 50, 50] }).st, [u, d] = natMod(m.nat);
    const k = m.bst || 1;
    return b.map((v, i) => { const x = Math.floor((2 * v + m.iv[i]) * m.lv / 100); if (!i) return Math.floor((x + m.lv + 10) * k); return Math.floor((x + 5) * (i === u ? 1.1 : i === d ? .9 : 1) * k); });
  }
  const ivp = m => Math.round(m.iv.reduce((a, b) => a + b, 0) / 186 * 100);
  const pdp = m => { const s = stats(m); return Math.round(s[0] * .6 + Math.max(s[1], s[3]) * 1.3 + (s[2] + s[4]) * .55 + s[5] * .8); };
  const name = m => cap(S[m.species] ? S[m.species].n : '???');
  const types = m => S[m.species] ? S[m.species].t : ['normal'];

  /* ---- batalha ---- */
  const mvCache = {};
  async function loadMoves(list) { for (const m of list) for (const n of m.mv) mvCache[n] = await D.move(n); }
  const dmgBase = (L, P, A, De) => Math.floor(Math.floor(Math.floor(2 * L / 5 + 2) * P * A / De) / 50) + 2;
  function attack(A, B, R = Math.random) {
    const sa = stats(A), sd = stats(B), dt = types(B), at = types(A); let best = null, bv = -1;
    for (const n of A.mv) { const d = mvCache[n]; if (!d || !d.p) continue; const sp = d.c === 'special';
      const v = dmgBase(A.lv, d.p, sa[sp ? 3 : 1], sd[sp ? 4 : 2]) * eff(d.t, dt) * (at.includes(d.t) ? 1.5 : 1) * d.a / 100; if (v > bv) { bv = v; best = n; } }
    if (!best) best = 'tackle';
    const d = mvCache[best] || { p: 40, t: 'normal', c: 'physical', a: 100 }, sp = d.c === 'special', e = eff(d.t, dt);
    if (R() * 100 >= d.a) return { dmg: 0, mv: best, miss: true, e };
    const crit = R() < 1 / 24, r = (85 + Math.floor(R() * 16)) / 100;
    let dmg = Math.floor(dmgBase(A.lv, d.p, sa[sp ? 3 : 1], sd[sp ? 4 : 2]) * (at.includes(d.t) ? 1.5 : 1) * e * (crit ? 1.5 : 1) * r);
    if (e > 0) dmg = Math.max(1, dmg);
    return { dmg, mv: best, miss: false, e, crit };
  }
  const effTxt = r => r.miss ? ' Errou!' : (r.crit ? ' Crítico!' : '') + (r.e > 1 ? ' Super efetivo!' : r.e === 0 ? ' Não afetou…' : r.e < 1 ? ' Pouco efetivo…' : '');
  const snap = x => x ? { s: x.species, sh: !!x.sh, hp: Math.max(0, x.hp), max: x.max, lv: x.lv, n: x.nk || name(x) } : null;
  const fx = (r, side) => r && !r.miss && mvCache[r.mv] ? { t: mvCache[r.mv].t, on: side } : null;
  // batalha completa entre dois times (cópias), devolve quadros para replay
  function sim(A, B, carry = false) {
    const cl = (t, k) => t.map(m => { const x = { ...m, iv: m.iv, mv: m.mv }; x.max = stats(x)[0]; if (!k || x.hp == null) x.hp = x.max; return x; });
    const a = cl(A, carry), b = cl(B, false); let i = 0, j = 0; const log = [];
    const fr = (t, f) => log.push({ t, a: snap(a[i]), b: snap(b[j]), fx: f || null });
    while (i < a.length && a[i].hp <= 0) i++;
    if (i >= a.length) return { win: 2, log: [{ t: 'Seu time está sem energia.', a: null, b: snap(b[0]) }], a };
    fr(`${name(a[i])} vs ${name(b[0])}!`);
    for (let turn = 0; turn < 400 && i < a.length && j < b.length; turn++) {
      const x = a[i], y = b[j], vx = stats(x)[5], vy = stats(y)[5];
      const order = vx > vy || (vx === vy && Math.random() < .5) ? [[x, y, 'b'], [y, x, 'a']] : [[y, x, 'a'], [x, y, 'b']];
      for (const [att, def, side] of order) {
        const r = attack(att, def); def.hp = Math.max(0, def.hp - r.dmg); fr(`${name(att)} usou ${cap(r.mv)}.${effTxt(r)}`, fx(r, side));
        if (def.hp <= 0) { const nm = name(def); if (side === 'a') { i++; while (i < a.length && a[i].hp <= 0) i++; } else j++; const nx = side === 'a' ? a[i] : b[j]; fr(`${nm} desmaiou!${nx ? ' Entra ' + name(nx) + '.' : ''}`); break; }
      }
    }
    let win; if (j >= b.length) win = 1; else if (i >= a.length) win = 2; else { const f = t => t.reduce((s, m) => s + m.hp / m.max, 0); win = f(a) >= f(b) ? 1 : 2; }
    return { win, log, a };
  }

  /* ---- jogador ---- */
  function newState(name, tid, starter) {
    return { name, tid, coins: 150, balls: { poke: 10, great: 0, ultra: 0 }, items: { stone: 0 }, frag: 0, route: 0, beat: {}, caught: { [starter]: 1 }, seen: { [starter]: 1 },
      filter: { on: true, novos: true, iv: 0, raros: true, todos: false, nat: -1 }, ball: 'poke', starter, clock: null, rest: 0, eggs: [], dc: { next: 0 }, log: [], scene: null,
      stats: { wins: 0, caught: 0, hatched: 0, shinies: 0 }, raid: { day: '', n: 0 }, pvpAt: 0, chatAt: 0 };
  }
  const badges = p => Object.keys(p.beat).filter(k => k[0] === 'g').length;
  const beat = (p, k) => p.beat[k] || 0;
  const kanto = p => Object.keys(p.caught).filter(i => +i <= 151).length;
  const johto = p => Object.keys(p.caught).filter(i => +i > 151 && +i <= 251).length;
  const johtoOpen = p => CITIES.some((c, ci) => c.reg === 'johto' && unlocked(p, ROUTES.find(r => r.ci === ci).gi));
  const maxDex = p => johtoOpen(p) ? 251 : 151;
  const regionBadges = (p, reg) => CITIES.filter((c, ci) => c.reg === reg && p.beat['g' + ci]).length;
  const rolls = p => 1 + (kanto(p) >= 150 ? 2 : 0) + (johto(p) >= 99 ? 2 : 0); // Mew e Celebi são de evento
  // obediência: Pokémon de outra região acima do teto não lutam na Jornada desta região
  const regionOf = p => (CITIES[(ROUTES[p.route] || ROUTES[0]).ci] || CITIES[0]).reg;
  const capFor = (p, reg) => reg === 'kanto' ? 999 : 20 + 10 * regionBadges(p, reg);
  const obeys = (p, m, reg) => (m.rg || 'kanto') === reg || m.lv <= capFor(p, reg);
  const chainBonus = (p, sp) => p.hunt && p.hunt === sp ? (p.chain >= 31 ? 3 : p.chain >= 21 ? 2 : p.chain >= 11 ? 1 : 0) : 0;
  const unlocked = (p, gi) => { if (gi === 0) return true; const R = ROUTES[gi]; if (!R) return false;
    if (R.ri > 0) return !!beat(p, 'r' + (gi - 1));
    const prev = CITIES[R.ci - 1], cur = CITIES[R.ci];
    if (prev.reg !== cur.reg) return !!beat(p, 'champ_' + prev.reg); // nova região: só depois de ser campeão da anterior
    return !!beat(p, 'g' + (R.ci - 1)); };
  const commonsDone = (p, gi) => ROUTES[gi].c.every(id => p.caught[id]);
  const gymOpen = (p, ci) => ROUTES.filter(r => r.ci === ci).every(r => beat(p, 'r' + r.gi));
  const team = G => G.mons.filter(m => m.loc === 'team').sort((a, b) => a.pos - b.pos);
  const ballCount = p => BALLS.reduce((a, b) => a + (p.balls[b.k] || 0), 0);
  function chooseBall(p, best) { const have = BALLS.filter(b => p.balls[b.k] > 0); if (!have.length) return null; if (best) return have[have.length - 1]; return have.find(b => b.k === p.ball) || have[0]; }
  function event(G, txt, k = 'info', feed, ex) { G.p.log.unshift({ at: G.now, txt, k, ...(ex || {}) }); G.p.log = G.p.log.slice(0, 40); G.events.push({ txt, k }); if (feed) G.feed.push({ kind: k, text: txt, species: feed.species, shiny: !!feed.sh }); }
  function addMon(G, m) {
    m.ot = m.ot || G.uid; m.otn = m.otn || G.p.name; m.rg = m.rg || (G.p.zone === 'safari' ? 'kanto' : regionOf(G.p));
    const t = team(G); if (t.length < 6) { m.loc = 'team'; m.pos = t.length ? Math.max(...t.map(x => x.pos)) + 1 : 0; } else m.loc = 'box';
    G.mons.push(m); G.p.caught[m.species] = 1; G.p.seen[m.species] = 1;
    if (m.sh) G.p.stats.shinies++;
  }
  function wantCatch(p, w, isLeg) {
    if (!ballCount(p)) return false; if (w.sh || isLeg) return true;
    if (p.hunt) return w.species === p.hunt;
    const f = p.filter; if (!f.on) return false; if (f.todos) return true;
    return (f.novos && !p.caught[w.species]) || (f.iv > 0 && ivp(w) >= f.iv) || (f.raros && ROUTES[p.route].r.includes(w.species)) || (f.nat >= 0 && w.nat === f.nat);
  }
  async function learn(G, m, from) {
    for (const [n, l] of S[m.species].lm) { if (l <= from || l > m.lv || m.mv.includes(n)) continue;
      const d = await D.move(n); if (!d.p) continue; mvCache[n] = d;
      if (m.mv.length < 4) { m.mv.push(n); continue; }
      let w = 0; m.mv.forEach((x, k) => { if ((mvCache[x] || { p: 0 }).p < (mvCache[m.mv[w]] || { p: 0 }).p) w = k; });
      if (d.p > (mvCache[m.mv[w]] || { p: 0 }).p) m.mv[w] = n; }
  }
  const pkOn = m => m.pk && m.pk > Date.now();
  async function gainXp(G, m, x) {
    if (pkOn(m)) x *= 2;
    m.xp += x; const from = m.lv; while (m.xp >= need(m.lv + 1) && m.lv < 100) m.lv++;
    if (m.lv === from) return; await learn(G, m, from);
    const ev = (await D.evos(m.species, maxDex(G.p))).find(e => e.lvl && m.lv >= e.lvl);
    if (ev) { const old = name(m), s1 = m.species; await D.species(ev.to); m.species = ev.to; await prep(m); G.p.caught[m.species] = 1; G.p.seen[m.species] = 1; event(G, `${m.nk || old} evoluiu para ${name(m)}!`, 'evo', null, { s1, s2: m.species, sh: !!m.sh }); }
    const mx = stats(m)[0]; m.hp = Math.min(mx, m.hp + (mx - m.max)); m.max = mx;
  }
  async function tryCatch(G, w, isLeg) {
    const p = G.p, b = chooseBall(p, w.sh || isLeg); if (!b) return { res: 'noball' };
    p.balls[b.k]--; const cr = (await D.species(w.species)).cr;
    const pr = Math.min(1, ((3 * w.max - 2 * w.hp) * cr * b.m) / (3 * w.max) / 255 * CATCH_DIFF);
    if (Math.random() < Math.max(pr, .01)) {
      const m = { ...w }; m.hp = m.max; addMon(G, m); p.stats.caught++;
      const nice = m.sh || isLeg || ivp(m) === 100;
      event(G, `${p.name} pegou ${m.sh ? 'um ' + name(m) + ' SHINY ✨' : isLeg ? name(m) + ', o lendário!' : name(m)} (IV ${ivp(m)}%)`, m.sh ? 'shiny' : 'catch', nice ? m : null);
      return { res: 'caught', ball: b.n, k: b.k, m };
    }
    if (!isLeg && !w.sh && Math.random() < FLEE) return { res: 'fled', ball: b.n, k: b.k };
    return { res: 'miss', ball: b.n, k: b.k };
  }
  async function encounter(G, t, record) {
    const p = G.p;
    if (p.zone === 'safari') return safariEnc(G, t, record);
    const r = ROUTES[p.route], night = isNight(t), pool = [...r.c.flatMap(i => Array(8).fill(i)), ...(night ? (r.nt || []).flatMap(i => Array(6).fill(i)) : []), ...r.r];
    const sp0 = pool[rnd(0, pool.length - 1)];
    const w = await newMon(sp0, rnd(r.min, r.max), { rolls: rolls(p) + chainBonus(p, sp0) });
    await loadMoves([w]); p.seen[w.species] = 1;
    const reg = CITIES[r.ci].reg, tm = team(G).filter(m => obeys(p, m, reg)); await loadMoves(tm);
    let want = wantCatch(p, w, false); const fr = record ? [] : null;
    if (!tm.length) { if (fr) p.scene = { at: t, route: p.route, night, frames: [{ t: `Nenhum Pokémon do seu time obedece aqui (teto Nv ${capFor(p, reg)}). Capture Pokémon desta região!`, w: snap(w), p: null }] }; return; }
    const F = (txt, L, f, ex) => fr && fr.push({ t: txt, w: snap(w), p: snap(L), fx: f || null, ...(ex || {}) });
    F(w.sh ? `✨ Um ${name(w)} SHINY apareceu! ✨` : `Um ${name(w)} selvagem (Nv ${w.lv}) apareceu!`, tm.find(m => m.hp > 0));
    if (w.sh) G.sum.shinySeen++;
    for (let turn = 0; turn < 80; turn++) {
      const L = tm.find(m => m.hp > 0);
      if (!L) { p.rest = t + REST_MS; tm.forEach(m => m.hp = m.max); F('Seu time desmaiou… descansando no Centro Pokémon.', null); G.sum.faints++; break; }
      if (want && w.hp <= w.max * CATCH_HP) {
        const c = await tryCatch(G, w, false);
        if (c.res === 'noball') { want = false; F('Sem Pokébolas! Compre mais na loja.', L); continue; }
        if (c.res === 'caught') { if (p.hunt === w.species) p.chain = (p.chain || 0) + 1; F(`${c.ball}… Pegou ${name(w)}! (IV ${ivp(w)}%, ${NAT[w.nat]})${p.hunt === w.species ? ' · Corrente ×' + p.chain : ''}`, L, null, { ball: { k: c.k, ok: 1, sh: !!w.sh } }); G.sum.caught.push({ s: w.species, sh: w.sh, iv: ivp(w) }); break; }
        if (c.res === 'fled') { fr && fr.push({ t: `${c.ball}…`, w: snap(w), p: snap(L), ball: { k: c.k, ok: 0 } }); let x = ''; if (p.hunt === w.species && p.chain) { x = ` A corrente de ${p.chain} quebrou!`; event(G, `A corrente de ${name(w)} quebrou em ${p.chain}.`, 'lose'); p.chain = 0; } F(`${c.ball}… ${name(w)} escapou e fugiu!${x}`, L); break; }
        F(`${c.ball}… ${name(w)} escapou!`, L, null, { ball: { k: c.k, ok: 0 } });
      }
      const h = attack(L, w); w.hp = Math.max(want ? 1 : 0, w.hp - h.dmg); F(`${L.nk || name(L)} usou ${cap(h.mv)}.${effTxt(h)}`, L, fx(h, 'w'));
      if (w.hp <= 0) {
        const x = Math.floor(S[w.species].b * w.lv / 7), c = 5 + w.lv * 2, frag = Math.random() < FRAG_DROP;
        p.coins += c; p.stats.wins++; G.sum.wins++; G.sum.coins += c; G.sum.xp += x; if (frag) { p.frag++; G.sum.frag++; }
        F(`${name(L)} venceu ${name(w)}! +${c}₽ +${x} XP${frag ? ' · Fragmento Lendário!' : ''}`, L);
        await gainXp(G, L, x); for (const m of tm) if (m !== L) await gainXp(G, m, Math.floor(x * .3));
        if (!L.pk && Math.random() < 1 / 3000) { L.pk = t + 3 * 864e5; event(G, `${p.name}: ${L.nk || name(L)} pegou Pokérus! XP em dobro por 3 dias.`, 'shiny', L); }
        const inf = tm.filter(m => m.pk && m.pk > t); if (inf.length) for (const m of tm) if (!m.pk && Math.random() < 1 / 3) { m.pk = t + 3 * 864e5; event(G, `${m.nk || name(m)} pegou Pokérus de um colega de time!`, 'info'); }
        break;
      }
      const rr = attack(w, L); L.hp = Math.max(0, L.hp - rr.dmg);
      F(L.hp <= 0 ? `${name(w)} usou ${cap(rr.mv)}. ${L.nk || name(L)} desmaiou!` : `${name(w)} usou ${cap(rr.mv)}.${effTxt(rr)}`, L, fx(rr, 'p'));
    }
    for (const m of tm) if (m.hp > 0) m.hp = Math.min(m.max, m.hp + Math.ceil(m.max * .08));
    if (fr) p.scene = { at: t, route: p.route, night: isNight(t), frames: fr };
  }
  async function safariEnc(G, t, record) {
    const p = G.p, bag = SAFARI.pool.flatMap(([i, w]) => Array(w).fill(i)), sp0 = bag[rnd(0, bag.length - 1)];
    const w = await newMon(sp0, rnd(SAFARI.min, SAFARI.max), { rolls: rolls(p) + chainBonus(p, sp0) }); p.seen[w.species] = 1;
    const fr = record ? [] : null, F = txt => fr && fr.push({ t: txt, w: snap(w), p: null });
    F(w.sh ? `✨ Um ${name(w)} SHINY apareceu na Safari! ✨` : `Um ${name(w)} selvagem (Nv ${w.lv}) apareceu na Safari!`);
    const cr = (await D.species(w.species)).cr;
    for (let k = 0; k < 3 && p.safari > 0; k++) {
      p.safari--;
      if (Math.random() < Math.min(.9, cr / 255 * .8 + .03)) { const m = { ...w }; addMon(G, m); p.stats.caught++; G.sum.caught.push({ s: m.species, sh: m.sh, iv: ivp(m) });
        if (p.hunt === m.species) p.chain = (p.chain || 0) + 1;
        event(G, `${p.name} pegou ${m.sh ? 'um ' + name(m) + ' SHINY ✨' : name(m)} na Zona Safari (IV ${ivp(m)}%)`, m.sh ? 'shiny' : 'catch', m.sh || ivp(m) === 100 ? m : null);
        F(`Bola Safari… Pegou ${name(w)}! (IV ${ivp(w)}%) · ${p.safari} bolas restantes`); break; }
      if (Math.random() < .2) { F(`Bola Safari… ${name(w)} fugiu! · ${p.safari} bolas restantes`); break; }
      F(`Bola Safari… ${name(w)} escapou! · ${p.safari} bolas restantes`);
    }
    if (p.safari <= 0 || !isWeekend(t)) { p.zone = null; p.safari = 0; event(G, 'Acabou a sua visita à Zona Safari.', 'info'); F('Acabou a visita à Zona Safari. Voltando pra rota…'); }
    if (fr) p.scene = { at: t, route: -1, night: isNight(t), frames: fr };
  }

  /* ---- creche ---- */
  async function canBreed(a, b) {
    if (!a || !b || a.id === b.id) return 'Escolha dois Pokémon diferentes.';
    const A = await D.species(a.species), B = await D.species(b.species);
    if (A.ne || B.ne) return `${A.ne ? name(a) : name(b)} não pode ter ovos.`;
    const da = a.species === 132, db = b.species === 132;
    if (da && db) return 'Dois Ditto não geram ovo.'; if (da || db) return '';
    if (!a.g || !b.g) return 'Pokémon sem sexo só cruza com Ditto.';
    if (a.g === b.g) return 'Precisa de um macho e uma fêmea (ou um Ditto).';
    if (!A.eg.some(g => B.eg.includes(g))) return 'Esses dois não são do mesmo grupo de ovo.';
    return '';
  }
  async function makeEgg(G, a, b, at) {
    const mom = a.species === 132 ? b : b.species === 132 ? a : (a.g === 'F' ? a : b), ch = await D.chain(mom.species);
    let sp = ch.fam.find(i => i <= maxDex(G.p)) || mom.species; if (sp === 29 || sp === 32) sp = Math.random() < .5 ? 29 : 32;
    const iv = Array.from({ length: 6 }, () => rnd(0, 31)), k = G.p.items.knot ? 5 : 3, src = [a, b];
    [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5).slice(0, k).forEach(j => { iv[j] = src[rnd(0, 1)].iv[j]; });
    const masuda = a.ot !== b.ot, dad = mom === a ? b : a, bd = await D.mon(sp);
    const em = (dad.species === 132 ? [] : dad.mv).filter(n => (bd.em || []).includes(n)).slice(0, 2);
    return { id: uuid(), sp, iv, nat: G.p.items.ever ? a.nat : rnd(0, 24), rolls: rolls(G.p) + (masuda ? 5 : 0), masuda, ready: at + HATCH_MS, par: [name(a), name(b)], em };
  }
  async function dayCare(G, now) {
    const p = G.p, dc = G.mons.filter(m => m.loc === 'dc').sort((a, b) => a.pos - b.pos);
    if (dc.length === 2 && !(await canBreed(dc[0], dc[1]))) {
      let g = 0; if (!p.dc.next) p.dc.next = now + LAY_MS;
      while (p.dc.next <= now && p.eggs.length < INCUB && p.coins >= EGG_FEE && g++ < 50) { p.coins -= EGG_FEE; p.eggs.push(await makeEgg(G, dc[0], dc[1], p.dc.next)); p.dc.next += LAY_MS; event(G, `Ovo novo na creche (−${EGG_FEE}₽)`, 'egg'); }
      if (p.dc.next <= now) p.dc.next = now + 15000;
    }
    const done = p.eggs.filter(e => e.ready <= now); if (!done.length) return;
    p.eggs = p.eggs.filter(e => e.ready > now);
    for (const e of done) {
      const m = await newMon(e.sp, 1, { iv: e.iv, nat: e.nat, rolls: e.rolls, ot: G.uid, otn: p.name });
      if (e.em && e.em.length) { m.mv = [...e.em, ...m.mv.filter(x => !e.em.includes(x))].slice(0, 4); m.egm = e.em; }
      addMon(G, m); p.stats.hatched++; G.sum.hatched.push({ s: m.species, sh: m.sh, iv: ivp(m) });
      event(G, `O ovo chocou: ${m.sh ? name(m) + ' SHINY ✨' : name(m)} com IV ${ivp(m)}%`, m.sh ? 'shiny' : 'egg', m.sh || ivp(m) === 100 ? m : null);
    }
  }

  /* ---- sincronização (idle no servidor) ---- */
  async function sync(G) {
    const p = G.p, now = G.now;
    G.sum = { wins: 0, coins: 0, xp: 0, frag: 0, caught: [], hatched: [], faints: 0, shinySeen: 0, ms: 0 };
    let t = p.clock || now; if (now - t > OFFLINE_CAP) t = now - OFFLINE_CAP; const start = t;
    await prepAll(G);
    let guard = 0;
    while (t + ENC_MS <= now && guard++ < 4000) {
      t += ENC_MS; await dayCare(G, t);
      if (p.rest > t) continue;
      if (!team(G).length) continue;
      await encounter(G, t, t + ENC_MS > now);
    }
    p.clock = t; G.sum.ms = t - start; await dayCare(G, now);
  }
  async function prepAll(G) { for (const m of G.mons) await prep(m); await loadMoves(G.mons); }

  /* ---- treinadores, ginásios, lendários ---- */
  async function tMon(id, lv, iv) { const m = await newMon(id, lv, { iv: Array(6).fill(Math.min(31, Math.round(iv))), nat: 0, g: null }); m.sh = false; return m; }
  function trainerDef(p, gi) { const tr = ROUTES[gi].tr; if (!tr.rival) return tr; const c = CNT[p.starter] || 4; return { n: 'Rival', t: tr.rival === 1 ? [[16, 8], [c, 9]] : [[17, 17], [63, 16], [19, 15], [c + 1, 18]], iv: 15 }; }
  async function buildT(tr, iv, plus = 0) { const out = []; for (const [id, lv] of tr.t) out.push(await tMon(id, Math.min(100, lv + plus), (tr.iv || iv) + plus / 2)); await loadMoves(out); return out; }
  async function chainFight(G, list, reg = 'kanto', heal = false) {
    await prepAll(G); let cur = team(G).filter(m => obeys(G.p, m, reg)).map(m => ({ ...m, hp: m.max })); const log = []; let win = 1;
    if (!cur.length) return { win: 2, log: [{ t: `Nenhum Pokémon do seu time obedece nesta região (teto Nv ${capFor(G.p, reg)}).`, a: null, b: snap(list[0].team[0]) }] };
    for (const [k, x] of list.entries()) {
      const alive = cur.filter(m => m.hp > 0);
      log.push({ t: `${x.n} quer batalhar!${k && list.length > 1 && !heal ? ' (sem cura entre as lutas)' : ''}`, a: snap(alive[0]), b: snap(x.team[0]) });
      const res = sim(alive, x.team, true); log.push(...res.log);
      if (res.win !== 1) { win = 2; log.push({ t: `Você perdeu para ${x.n}. Treine mais seu time!`, a: null, b: snap(x.team[0]) }); break; }
      log.push({ t: `Você venceu ${x.n}!${heal && k < list.length - 1 ? ' Seu time foi curado.' : ''}`, a: snap(res.a.find(m => m.hp > 0)), b: null }); cur = heal ? res.a.map(m => ({ ...m, hp: m.max })) : res.a;
    }
    return { win, log };
  }
  async function fightRoute(G, gi) {
    const p = G.p; if (!ROUTES[gi] || !unlocked(p, gi)) throw new Error('Rota bloqueada.'); if (!commonsDone(p, gi)) throw new Error('Pegue todos os comuns da rota primeiro.');
    const tr = trainerDef(p, gi), res = await chainFight(G, [{ n: tr.n, team: await buildT(tr, 10) }], CITIES[ROUTES[gi].ci].reg);
    if (res.win === 1) { const first = !beat(p, 'r' + gi); p.beat['r' + gi] = beat(p, 'r' + gi) + 1;
      if (first) { const c = 50 * Math.max(...tr.t.map(x => x[1])); p.coins += c; event(G, `Venceu ${tr.n}! +${c}₽${ROUTES[gi + 1] && unlocked(p, gi + 1) ? ' · ' + ROUTES[gi + 1].n + ' liberada!' : ''}`, 'win'); } else event(G, `Venceu ${tr.n} de novo.`, 'win'); }
    else event(G, `${tr.n} venceu. Fortaleça seu time.`, 'lose');
    return { title: 'Você vs ' + tr.n, ...res };
  }
  async function fightGym(G, ci) {
    const p = G.p, c = CITIES[ci]; if (!c || !gymOpen(p, ci)) throw new Error('Ginásio fechado.');
    const g = c.gym, n = beat(p, 'g' + ci), plus = n * 10, list = [];
    for (const tr of g.tr) list.push({ n: tr.n, team: await buildT(tr, 15, plus) });
    const lead = c.league && /Rival/.test(g.leader.n) ? { ...g.leader, t: [...g.leader.t, [(CNT[p.starter] || 4) + 2, 65]] } : g.leader;
    list.push({ n: g.leader.n, team: await buildT(lead, 20, plus) });
    const res = await chainFight(G, list, c.reg, !!c.league);
    if (res.win === 1) {
      p.beat['g' + ci] = n + 1; const rw = g.reward; p.coins += rw.coins * (n + 1);
      if (!n) { if (rw.great) p.balls.great += rw.great; if (rw.ultra) p.balls.ultra += rw.ultra; if (rw.stone) p.items.stone = (p.items.stone || 0) + rw.stone;
        if (c.league) { p.beat['champ_' + c.reg] = 1; event(G, `${p.name} se tornou ${c.badge}! 🏆`, 'badge', { species: 0 }); }
        else event(G, `${p.name} conquistou a ${c.badge}!`, 'badge', { species: 0 }); }
      else { let it = ''; if (n === 1 && g.item && !p.items[g.item]) { p.items[g.item] = 1; it = ' e ganhou ' + ITEMS[g.item].n; } event(G, `Revanche ${n} em ${c.n} vencida! +${rw.coins * (n + 1)}₽${it}`, 'win'); }
    } else event(G, `O ginásio de ${c.n} venceu. Treine e volte!`, 'lose');
    return { title: (c.league ? 'Liga Pokémon' : 'Ginásio de ' + c.n) + (n ? ' · revanche ' + n : ''), ...res };
  }
  async function legend(G, i) {
    const p = G.p, L = LEGS[i]; p.legs = p.legs || {};
    if (!L) throw new Error('Lugar inválido.'); if (badges(p) < L.b) throw new Error(`Precisa de ${L.b} insígnias.`); if (p.legs[L.k]) throw new Error('Você já capturou esse lendário.');
    if (p.frag < FRAG_COST) throw new Error(`Precisa de ${FRAG_COST} fragmentos.`);
    p.frag -= FRAG_COST; await prepAll(G);
    const w = await newMon(L.id, L.lv, { rolls: rolls(p), g: null }); await loadMoves([w]); p.seen[w.species] = 1;
    const tm = team(G).map(m => ({ ...m, hp: m.max })), log = [], F = (t, a) => log.push({ t, a: snap(a), b: snap(w) });
    F(`${w.sh ? '✨ SHINY ✨ ' : ''}${name(w)} apareceu em ${L.n}! Sem fuga.`, tm[0]); let win = 2;
    for (let turn = 0; turn < 200; turn++) {
      const A = tm.find(m => m.hp > 0); if (!A) { F('Seu time caiu e o lendário foi embora…', null); break; }
      if (w.hp <= w.max * CATCH_HP) { const c = await tryCatch(G, w, true);
        if (c.res === 'noball') { F('Sem Pokébolas… o lendário foi embora.', A); break; }
        if (c.res === 'caught') { F(`${c.ball}… Pegou ${name(w)}!`, A); p.legs[L.k] = 1; win = 1; break; }
        F(`${c.ball}… ${name(w)} escapou!`, A); }
      const h = attack(A, w); w.hp = Math.max(1, w.hp - h.dmg); F(`${name(A)} usou ${cap(h.mv)}.${effTxt(h)}`, A);
      const r = attack(w, A); A.hp = Math.max(0, A.hp - r.dmg); F(`${name(w)} usou ${cap(r.mv)}.${A.hp <= 0 ? ' ' + name(A) + ' desmaiou!' : effTxt(r)}`, A);
    }
    return { title: L.n, win, log };
  }

  /* ---- PvP e raid ---- */
  function aiPick(def, att) {
    const score = m => { let s = pdp(m) / 400; for (const o of att) s += Math.max(...m.mv.map(n => mvCache[n] ? eff(mvCache[n].t, types(o)) : 1)) - .8 * Math.max(...o.mv.map(n => mvCache[n] ? eff(mvCache[n].t, types(m)) : 1)); return s; };
    return [...def].sort((a, b) => score(b) - score(a)).slice(0, 4);
  }
  async function pvp(mine, theirsAll) {
    for (const m of [...mine, ...theirsAll]) await prep(m); await loadMoves([...mine, ...theirsAll]);
    const theirs = aiPick(theirsAll, mine); return sim(mine, theirs);
  }
  async function raidFight(G, R) {
    await prepAll(G); const p = G.p;
    const w = await newMon(R.id, R.lv, { rolls: rolls(p), g: R.leg ? null : undefined }); await loadMoves([w]); p.seen[w.species] = 1;
    const mult = R.leg ? 5 : 4, BH = { ...w, max: w.max * mult, hp: w.max * mult };
    const tm = team(G).map(m => ({ ...m, hp: m.max })), log = [];
    const F = (t, a) => log.push({ t, a: snap(a), b: { s: w.species, sh: !!w.sh, hp: Math.max(0, BH.hp), max: BH.max, lv: w.lv, n: name(w) } });
    F(`${w.sh ? '✨ SHINY ✨ ' : ''}Raid: ${name(w)} Nv ${w.lv} apareceu!`, tm[0]);
    let beat = false;
    for (let turn = 0; turn < 90; turn++) {
      const A = tm.find(m => m.hp > 0); if (!A) { F('Seu time caiu… o chefe venceu a raid.', null); break; }
      const h = attack(A, w); BH.hp = Math.max(0, BH.hp - h.dmg); F(`${name(A)} usou ${cap(h.mv)}.${effTxt(h)}`, A);
      if (BH.hp <= 0) { beat = true; F(`${name(w)} foi derrotado! Hora da captura…`, A); break; }
      const r = attack(w, A); A.hp = Math.max(0, A.hp - Math.floor(r.dmg * .8)); F(`${name(w)} usou ${cap(r.mv)}.${A.hp <= 0 ? ' ' + name(A) + ' desmaiou!' : effTxt(r)}`, A);
    }
    if (!beat && tm.some(m => m.hp > 0)) F(`O tempo acabou e ${name(w)} fugiu.`, tm.find(m => m.hp > 0));
    let caught = null;
    if (beat) {
      const chance = R.tier >= 6 ? .02 : R.leg ? .03 : .15;
      for (let i = 1; i <= 5; i++) {
        if (Math.random() < chance) { const m = { ...w }; m.hp = m.max; addMon(G, m); p.stats.caught++; caught = m;
          const nice = m.sh || R.leg || ivp(m) === 100;
          event(G, `${p.name} pegou ${m.sh ? 'um ' + name(m) + ' SHINY ✨' : R.leg ? name(m) + ', o lendário!' : name(m)} na raid (IV ${ivp(m)}%)`, m.sh ? 'shiny' : 'catch', nice ? m : null);
          F(`Bola de Raid ${i}/5… Pegou ${name(w)}! (IV ${ivp(w)}%)`, null); break; }
        F(`Bola de Raid ${i}/5… ${name(w)} escapou!`, null);
      }
      if (!caught) F(`${name(w)} fugiu depois da última bola.`, null);
    }
    return { title: 'Raid: ' + name(w), win: beat ? 1 : 2, log, beat, caught: !!caught };
  }

  async function towerFight(G, floor) {
    await prepAll(G); const p = G.p, max = maxDex(p), lv = Math.min(100, 20 + floor * 2), iv = Math.min(31, 10 + Math.floor(floor / 2)), n = floor >= 50 ? 6 : floor >= 20 ? 5 : floor >= 10 ? 4 : 3;
    const opp = []; for (let k = 0; k < n; k++) { const sp = rnd(1, max); if ([132, 151, 251].includes(sp)) { k--; continue; } const om = await tMon(sp, lv, iv); if (floor > 40) { om.bst = 1 + (floor - 40) * .02; om.max = om.hp = stats(om)[0]; } opp.push(om); }
    await loadMoves(opp); const me = team(G).map(m => ({ ...m, hp: m.max }));
    if (!me.length) throw new Error('Seu time está vazio.');
    const res = sim(me, opp); return { title: `Torre de Batalha · andar ${floor}`, win: res.win, log: res.log };
  }

  /* ---- batalha por etapas (líderes, rivais, desafiantes): o jogador escolhe quem entra ---- */
  const SAY = {
    'Líder Brock': ['Minha defesa é dura como pedra. Vamos ver se você racha!', 'Você quebrou minha muralha. Leve a Insígnia Pedra.'],
    'Líder Misty': ['Meus Pokémon de água vão te dar um caldo!', 'Tá bom, tá bom… você venceu. Leve a Insígnia Cascata.'],
    'Líder Lt. Surge': ['Aqui é choque de verdade, recruta! Preparado?', 'Uau, que energia! A Insígnia Trovão é sua.'],
    'Líder Erika': ['Que dia lindo pra uma batalha entre flores…', 'Você tem talento. Aceite a Insígnia Arco-Íris.'],
    'Líder Koga': ['Veneno e paciência: a arte do ninja!', 'Hmph. Você enxergou através das sombras. Tome a Insígnia Alma.'],
    'Líder Sabrina': ['Eu já vi o fim desta luta… mas quero ver de novo.', 'Isso eu não previ. A Insígnia Pântano é sua.'],
    'Líder Blaine': ['Hah! Espero que tenha trazido Água Fresca!', 'Que derrota quente! Leve a Insígnia Vulcão.'],
    'Líder Giovanni': ['Você chegou longe. Agora conheça o verdadeiro poder.', 'Impressionante. A Insígnia Terra é sua, e eu me retiro.'],
    'Campeão Rival': ['Eu esperei por isso desde o começo da jornada!', 'Não acredito… você é o novo campeão.'],
    'Líder Falkner': ['Meus Pokémon voadores vão te tirar do chão!', 'Você cortou minhas asas. Insígnia Zéfiro, merecida.'],
    'Líder Bugsy': ['Estudei tudo sobre insetos. Vou te mostrar!', 'Aprendi algo hoje. Leve a Insígnia Colmeia.'],
    'Líder Whitney': ['Eu sou fofa, mas não pega leve não, hein!', 'Buáá… tá bom, toma a Insígnia Planície.'],
    'Líder Morty': ['Os espíritos me contaram que você viria.', 'Você enxerga o invisível. Leve a Insígnia Névoa.'],
    'Líder Chuck': ['TREINO TODO DIA DEBAIXO DA CACHOEIRA! VEM!', 'Força de verdade! A Insígnia Tempestade é sua!'],
    'Líder Jasmine': ['Meu aço é firme… mesmo eu sendo tímida.', 'Você foi muito bem. Insígnia Mineral pra você.'],
    'Líder Pryce': ['O inverno ensina paciência. Vamos ver a sua.', 'Você derreteu o gelo. Leve a Insígnia Glacial.'],
    'Líder Clair': ['Eu sou a mestra dos dragões. Ninguém passa!', '…Tá. Você venceu. A Insígnia Ascensão é sua.'],
    'Campeão Lance': ['Como campeão, aceito seu desafio com honra.', 'Que batalha! Você é o novo campeão de Johto.'],
    Rival: ['Ei! Vamos ver quem treinou mais!', 'Ah, que droga! Da próxima eu ganho!'],
  };
  const sayOf = (n, k) => SAY[n] ? SAY[n][k] : k ? ['Que batalha boa!', 'Você é forte mesmo!', 'Ah não, perdi!', 'Vou treinar mais!'][rnd(0, 3)] : ['Bora batalhar!', 'Ninguém passa sem lutar comigo!', 'Meu time está afiado!', 'Pode vir!'][rnd(0, 3)];
  const KIND = n => /^Campeão/.test(n) ? 'champ' : /^Líder/.test(n) ? 'leader' : /Elite 4|^Elite/.test(n) ? 'elite' : n === 'Rival' ? 'rival' : 'tr';
  const ACE = 1.1;
  async function battlePreview(G, kind, ref) {
    const p = G.p; let list = [];
    if (kind === 'gym') { const c = CITIES[ref]; if (!c || !gymOpen(p, ref)) throw new Error('Ginásio fechado.'); const n = beat(p, 'g' + ref), plus = n * 10;
      const lead = c.league && /Rival/.test(c.gym.leader.n) ? { ...c.gym.leader, t: [...c.gym.leader.t, [(CNT[p.starter] || 4) + 2, 65]] } : c.gym.leader;
      list = [...c.gym.tr.map(t => ({ ...t, base: 15 })), { ...lead, base: 20, boss: 1 }].map(t => ({ n: t.n, iv: t.iv, base: t.base, boss: t.boss, t: t.t.map(([id, lv]) => [id, Math.min(100, lv + plus)]), plus }));
    } else { if (!ROUTES[ref] || !unlocked(p, ref)) throw new Error('Rota bloqueada.'); if (!commonsDone(p, ref)) throw new Error('Pegue todos os comuns da rota primeiro.'); const tr = trainerDef(p, ref); list = [{ n: tr.n, iv: tr.iv, base: 10, boss: ROUTES[ref].tr.rival ? 1 : 0, t: tr.t, plus: 0 }]; }
    const out = []; for (const t of list) { const ms = []; for (const [id, lv] of t.t) { const d = await D.mon(id); S[id] = d; ms.push({ s: id, lv, t: d.t, n: cap(d.n), wk: Object.keys(CH).filter(x => eff(x, d.t) > 1) }); } out.push({ n: t.n, kind: KIND(t.n), say: sayOf(t.n, 0), mons: ms, boss: !!t.boss, iv: t.iv, base: t.base, plus: t.plus }); }
    const c = kind === 'gym' ? CITIES[ref] : CITIES[ROUTES[ref].ci];
    return { kind, ref, title: kind === 'gym' ? (c.league ? 'Liga ' + (c.reg === 'johto' ? 'de Johto' : 'Pokémon') : 'Ginásio de ' + c.n) + (beat(p, 'g' + ref) ? ' · revanche ' + beat(p, 'g' + ref) : '') : 'Você vs ' + out[0].n, reg: c.reg, heal: !!(kind === 'gym' && c.league), list: out };
  }
  async function battleStart(G, kind, ref, auto) {
    await prepAll(G); const pv = await battlePreview(G, kind, ref), p = G.p;
    const ours = team(G).filter(m => obeys(p, m, pv.reg)); if (!ours.length) throw new Error(`Nenhum Pokémon do seu time obedece nesta região (teto Nv ${capFor(p, pv.reg)}).`);
    const list = []; for (const t of pv.list) { const tm = []; for (const x of t.mons) tm.push(await tMon(x.s, x.lv, (t.iv || t.base) + t.plus / 2)); if (t.boss) { const L = tm[tm.length - 1]; L.bst = ACE; L.ace = 1; L.max = L.hp = stats(L)[0]; } list.push({ n: t.n, kind: t.kind, team: tm }); }
    p.bt = { kind, ref, title: pv.title, reg: pv.reg, heal: pv.heal, auto: !!auto, k: 0, j: 0, list, a: ours.map(m => ({ id: m.id, hp: m.max })), cur: ours[0].id, turns: 0, started: 0 };
    return battleRun(G, null);
  }
  async function battleRun(G, pick) {
    const p = G.p, B = p.bt; if (!B) throw new Error('Nenhuma batalha em andamento.');
    await prepAll(G); for (const t of B.list) { for (const m of t.team) await prep(m); await loadMoves(t.team); }
    const byId = id => G.mons.find(m => m.id === id), CL = {}, me = id => { if (CL[id]) return CL[id]; const r = B.a.find(x => x.id === id), m = byId(id); return r && m ? (CL[id] = { ...m, hp: r.hp }) : null; };
    const setHp = (m) => { const r = B.a.find(x => x.id === m.id); if (r) r.hp = m.hp; };
    const log = [], T = () => B.list[B.k], foe = () => T() && T().team[B.j];
    const pa = () => B.a.map(r => { const m = byId(r.id); return m ? Math.max(0, r.hp) / m.max : 0; }), pb = () => T() ? T().team.map(m => Math.max(0, m.hp) / m.max) : [];
    const fr = (t, o = {}) => { const x = B.cur && me(B.cur); log.push({ t, a: snap(x), b: snap(foe()), pa: pa(), pb: pb(), who: T() ? T().n : '', wk: T() ? T().kind : '', ...o }); };
    const alive = () => B.a.filter(r => r.hp > 0 && byId(r.id)).map(r => me(r.id));
    const score = (m, y) => { let v = 0; for (const n of m.mv) { const d = mvCache[n]; if (d && d.p) v = Math.max(v, eff(d.t, types(y)) * (types(m).includes(d.t) ? 1.5 : 1)); } let wk = 1; for (const t of types(y)) wk = Math.max(wk, eff(t, types(m))); return v / wk + m.hp / m.max * .3; };
    if (!B.started) { B.started = 1; fr(T().say || sayOf(T().n, 0), { k: 'intro' }); const x = me(B.cur); fr(`${T().n} envia ${name(foe())}! Vai, ${name(x)}!`, { k: 'send' }); }
    if (pick) { const x = me(pick); if (!x || x.hp <= 0) throw new Error('Esse Pokémon não pode lutar.'); B.cur = pick; fr(`Vai, ${name(x)}!`, { k: 'send' }); }
    let res = null;
    for (let guard = 0; guard < 500; guard++) {
      if (!foe()) { const t = T(); fr(`Você venceu ${t.n}!`, { k: 'beat' }); fr(sayOf(t.n, 1), { k: 'say', who: t.n }); B.k++; B.j = 0;
        if (B.heal) { B.a.forEach(r => { const m = byId(r.id); if (m) { r.hp = m.max; if (CL[r.id]) CL[r.id].hp = m.max; } }); }
        if (B.k >= B.list.length) { res = 1; break; }
        fr(T().n + ' quer batalhar!' + (B.heal ? ' Seu time foi curado.' : ' (sem cura entre as lutas)'), { k: 'intro' }); fr(sayOf(T().n, 0), { k: 'say' }); fr(`${T().n} envia ${name(foe())}!`, { k: 'send' }); continue; }
      let x = B.cur && me(B.cur);
      if (!x || x.hp <= 0) { const al = alive(); if (!al.length) { res = 2; break; }
        if (al.length > 1 && !B.auto) { B.cur = null; const y = foe(); return { log, choose: al.map(m => ({ id: m.id, s: m.species, sh: !!m.sh, n: m.nk || name(m), lv: m.lv, hp: m.hp, max: m.max, t: types(m), adv: Math.round(score(m, y) * 10) / 10 })), foe: snap(y), foeT: types(y), title: B.title }; }
        x = al.sort((a, b) => score(b, foe()) - score(a, foe()))[0]; B.cur = x.id; fr(`Vai, ${name(x)}!`, { k: 'send' }); }
      const y = foe(); if (++B.turns > 400) { res = 2; fr('A batalha demorou demais e o juiz encerrou.', {}); break; }
      if (y.ace && !y.aceSaid) { y.aceSaid = 1; fr(`${T().n}: "Este é o meu Ás! Não vou perder!" ${name(y)} está com tudo!`, { k: 'ace' }); }
      const vx = stats(x)[5], vy = stats(y)[5], order = vx > vy || (vx === vy && Math.random() < .5) ? [[x, y, 'b'], [y, x, 'a']] : [[y, x, 'a'], [x, y, 'b']];
      for (const [att, def, side] of order) {
        const r = attack(att, def); def.hp = Math.max(0, def.hp - r.dmg); if (side === 'a') setHp(def);
        fr(`${side === 'b' ? '' : 'Inimigo '}${name(att)} usou ${cap(r.mv)}!`, { k: 'hit', h: side, fx: fx(r, side), e: r.e, crit: !!r.crit, miss: !!r.miss, dmg: r.dmg });
        const et = effTxt(r).trim(); if (et) fr(et, { k: 'eff', e: r.e, crit: !!r.crit, miss: !!r.miss });
        if (def.hp <= 0) { fr(`${side === 'b' ? 'Inimigo ' : ''}${name(def)} desmaiou!`, { k: 'faint', h: side }); if (side === 'b') { B.j++; if (foe()) fr(`${T().n} envia ${name(foe())}!`, { k: 'send' }); } break; }
      }
    }
    // fim
    const kind = B.kind, ref = B.ref, title = B.title; delete p.bt;
    let msg; if (kind === 'gym') msg = gymResult(G, ref, res === 1); else msg = routeResult(G, ref, res === 1);
    if (res !== 1) fr(`Você perdeu para ${T() ? T().n : 'o adversário'}. Treine e volte!`, { k: 'lose' }); else fr(msg.txt, { k: 'win' });
    return { log, done: 1, win: res === 1 ? 1 : 2, title, reward: msg };
  }
  function routeResult(G, gi, won) {
    const p = G.p, tr = trainerDef(p, gi);
    if (!won) { event(G, `${tr.n} venceu. Fortaleça seu time.`, 'lose'); return { txt: '' }; }
    const first = !beat(p, 'r' + gi); p.beat['r' + gi] = beat(p, 'r' + gi) + 1;
    if (first) { const c = 50 * Math.max(...tr.t.map(x => x[1])), nx = ROUTES[gi + 1] && unlocked(p, gi + 1) ? ROUTES[gi + 1].n + ' liberada!' : ''; p.coins += c; event(G, `Venceu ${tr.n}! +${c}₽${nx ? ' · ' + nx : ''}`, 'win'); return { txt: `Vitória! +${c}₽${nx ? ' · ' + nx : ''}`, coins: c }; }
    event(G, `Venceu ${tr.n} de novo.`, 'win'); return { txt: 'Vitória!' };
  }
  function gymResult(G, ci, won) {
    const p = G.p, c = CITIES[ci], g = c.gym, n = beat(p, 'g' + ci);
    if (!won) { event(G, `O ginásio de ${c.n} venceu. Treine e volte!`, 'lose'); return { txt: '' }; }
    p.beat['g' + ci] = n + 1; const rw = g.reward, coins = rw.coins * (n + 1); p.coins += coins; const got = [];
    if (!n) { if (rw.great) { p.balls.great += rw.great; got.push(rw.great + ' Great Balls'); } if (rw.ultra) { p.balls.ultra += rw.ultra; got.push(rw.ultra + ' Ultra Balls'); } if (rw.stone) { p.items.stone = (p.items.stone || 0) + rw.stone; got.push(rw.stone + ' Pedra(s) da Evolução'); }
      if (c.league) { p.beat['champ_' + c.reg] = 1; event(G, `${p.name} se tornou ${c.badge}! 🏆`, 'badge', { species: 0 }); }
      else event(G, `${p.name} conquistou a ${c.badge}!`, 'badge', { species: 0 });
      return { txt: c.league ? `Você é o novo Campeão! +${coins}₽` : `Você ganhou a ${c.badge}! +${coins}₽`, badge: c.league ? null : { ci, n: c.badge, reg: c.reg, i: CITIES.filter(x => x.reg === c.reg && !x.league).indexOf(c) }, champ: !!c.league, coins, got }; }
    let it = ''; if (n === 1 && g.item && !p.items[g.item]) { p.items[g.item] = 1; it = ITEMS[g.item].n; }
    event(G, `Revanche ${n} em ${c.n} vencida! +${coins}₽${it ? ' e ganhou ' + it : ''}`, 'win'); return { txt: `Revanche vencida! +${coins}₽${it ? ' · ganhou ' + it : ''}`, coins };
  }
  function battlePending(p) { const B = p.bt; return B ? { title: B.title, who: B.list[B.k] ? B.list[B.k].n : '' } : null; }

  /* ---- visão pro cliente ---- */
  function view(m) {
    const st = stats(m);
    return { id: m.id, s: m.species, n: name(m), t: types(m), lv: m.lv, xp: m.xp, nx: need(m.lv + 1), px: need(m.lv), iv: m.iv, nat: m.nat, g: m.g, sh: !!m.sh, ot: m.ot, otn: m.otn,
      mv: m.mv.map(n => ({ n: cap(n), ...(mvCache[n] || { p: 40, t: 'normal' }) })), hp: m.hp, max: st[0], st, pdp: pdp(m), ivp: ivp(m), loc: m.loc, pos: m.pos, rg: m.rg || 'kanto', nk: m.nk || '', fav: !!m.fav, lk: !!m.lk, pk: m.pk || 0, egm: m.egm || [] };
  }
  async function viewAsync(m) { await prep(m); await loadMoves([m]); return view(m); }
  function journey(p) {
    return CITIES.map((c, ci) => ({ n: c.n, reg: c.reg, league: !!c.league, badge: c.badge, beat: beat(p, 'g' + ci), gymOpen: gymOpen(p, ci),
      gym: { tr: c.gym.tr.map(t => t.n), leader: c.gym.leader.n },
      routes: c.routes.map(r => ({ gi: r.gi, n: r.n, th: r.th, min: r.min, max: r.max, c: r.c, r: r.r, nt: r.nt || [], tr: trainerDef(p, r.gi).n, open: unlocked(p, r.gi), beat: beat(p, 'r' + r.gi), ready: commonsDone(p, r.gi) })) }));
  }
  return { battlePreview, battleStart, battleRun, battlePending, towerFight, regionOf, capFor, obeys, newMon, prep, prepAll, stats, ivp, pdp, name, view, viewAsync, sim, sync, newState, badges, kanto, johto, johtoOpen, maxDex, regionBadges, team, addMon, event, canBreed, fightRoute, fightGym, legend, pvp, raidFight, journey, unlocked, loadMoves, mvCache, wantCatch };
}
