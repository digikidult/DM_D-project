'use strict';

const main = document.querySelector('#main');
const nav = document.querySelector('#nav');
const locale = document.querySelector('#locale');
const data = window.guideData;
const localeKey = 'digikidult.d-project.language';
const books = {
  zh: '1-6JkMRpm-hLBA2znmy6Fa8rI7uhk2IC8woO3_9Pq2wI',
  en: '1FWjNVGwpuqjQgj14EFWB6HkTaJqRKSe6x0xbiW-z2aw',
};
let lang = 'zh';
try {
  if (localStorage.getItem(localeKey) === 'en') lang = 'en';
} catch {}

const t = (zh, en) => lang === 'zh' ? zh : en;
const labels = {
  home: ['首頁', 'Home'], controls: ['基本操作', 'Controls'], map: ['地圖', 'Map'],
  story: ['流程攻略', 'Walkthrough'], postgame: ['通關後', 'Post-game'],
  evolution: ['進化條件', 'Digivolution'], jogress: ['合體進化', 'Jogress'],
  eggs: ['數碼蛋密碼', 'DigiEgg codes'], items: ['道具密碼', 'Item codes'],
  boosts: ['能力加乘', 'Stat boosts'], rewards: ['獎勵事件', 'Rewards'],
  source: ['資料來源', 'Sources'],
};
const groups = [
  ['controls', 'map'], ['story', 'postgame', 'rewards'],
  ['evolution', 'jogress', 'boosts'], ['eggs', 'items'],
];
const descriptions = {
  controls: ['按鍵、選單和狀態圖示', 'Buttons, menu commands and status icons'],
  map: ['地區路線、放養地點和地形加乘', 'Routes, roaming areas and terrain bonuses'],
  story: ['從家中出發，逐區解鎖並挑戰首領', 'From your first egg at home to the final boss'],
  postgame: ['各區強化戰與對手陣容', 'Regional rematches and enemy lineups'],
  evolution: ['按數碼獸名稱或系列查找培育條件', 'Find training requirements by Digimon or line'],
  jogress: ['按合體結果或隊伍成員反查組合', 'Look up recipes by result or teammate'],
  eggs: ['查找特殊密碼及七位數字的效果', 'Special codes and the effect of each digit'],
  items: ['肉食、戰魂及武裝進化', 'Meat, Spirits and Spirit Evolution'],
  boosts: ['查閱有利時段、地區及疊加倍率', 'Time windows, area bonuses and stacking'],
  rewards: ['育成欄位、電腦功能與圖鑑的解鎖條件', 'Unlock partner slots, PC features and the dictionary'],
  source: ['DigiKidult 雙語工作表及資料核對紀錄', 'DigiKidult’s bilingual workbooks and source notes'],
};

function label(key) {
  return t(...labels[key]);
}

function element(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, val);
  el.append(...children.flat(Infinity).filter(child => child != null));
  return el;
}

const e = element;
const p = text => text ? e('p', {class:'copy'}, text) : null;
const note = text => e('aside', {class:'note'}, text);
const rowRange = (rows, start, end = start) => rows.filter(r => r.n >= start && r.n <= end);
const rowAt = (rows, n) => rows.find(r => r.n === n);
const val = (row, col = 1) => row?.c[col] || '';
const between = (start, end) => Array.from({length:end-start+1}, (_, i) => start+i);
const flatten = text => text.replace(/\s+/g, ' ').trim();
const normalized = text => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const nameFor = name => lang === 'zh' ? name.replaceAll('機械暴龍獸','機械飛龍獸').replaceAll('完全体','完全體').replaceAll('究極体','究極體') : name;
const routeLink = (key, className = '') => e('a', {href:'#'+key, class:className}, label(key));
const sourceUrl = (key, language) => {
  const {id} = data[language][key];
  return 'https://docs.google.com/spreadsheets/d/'+books[language]+'/edit#gid='+id;
};

function image(pic, alt, eager = false) {
  const [,file,width,height] = pic;
  return e('a', {class:'guide-image', href:'images/'+file},
    e('img', {src:'images/'+file, width, height, alt, loading:eager?'eager':'lazy'}));
}

function gallery(rows, alt, include = () => true) {
  const pics = rows.flatMap(r => r.p.filter(include).map(pic => image(pic, alt)));
  return pics.length ? e('div',{class:'image-group'},pics) : null;
}

function block(title, content, id = '') {
  const attrs = {class:'block'};
  if (id) attrs.id = id;
  return e('section', attrs, title ? e('header',{},e('h2',{},title)) : null, content);
}

function table(title, headers, rows, width = '') {
  const grid = e('table', {style:width ? 'min-width:'+width : ''},
    e('thead',{},e('tr',{},headers.map(h=>e('th',{scope:'col'},h)))),
    e('tbody',{},rows.map(row=>e('tr',{},row.map(cell=>e('td',{},cell || '—'))))));
  return e('div',{class:'table-wrap',tabindex:'0',role:'region','aria-label':title},grid);
}

function dataTable(title, rows, headerRow, last, cols, width = '', transform = nameFor) {
  return table(title, cols.map(c=>val(rowAt(rows,headerRow),c)),
    rowRange(rows, headerRow+1,last).filter(r=>val(r,cols[0])).map(r=>cols.map(c=>transform(val(r,c),r,c))),width);
}

function home() {
  const map = rowAt(data[lang].map.rows,7).p.find(pic=>pic[2]>500);
  const featured = ['controls','map','story','postgame','evolution','jogress','eggs','items','boosts','rewards'];
  return [
    e('section',{class:'hero'},e('div',{class:'hero-copy'},
      e('p',{class:'kicker'},'WonderSwan Color'),
      e('h1',{},e('span',{},t('數碼暴龍','DIGIMON')),'D-Project'),
      p(t('培育你的數碼獸，查找進化條件、合體組合與區域攻略。','Raise your Digimon, plan its evolution, and find your way through every area.')),
      e('div',{class:'actions'},routeLink('story','button primary'),routeLink('evolution','button')),
      lang === 'zh' ? e('a',{
        class:'edition-link',
        href:'https://digikidult.github.io/wonderswan/#project/d-project',
        target:'_blank',
        rel:'noopener noreferrer',
        'aria-label':'了解 D-Project 繁中版（在新分頁開啟）',
      },e('span',{},'繁中版'),'了解中文化計劃') : null),
    e('div',{class:'hero-art'},image(map,t('原遊戲世界地圖','Original game world map'),true))),
    e('section',{class:'quick'},e('h2',{},t('查閱攻略','Explore the guide')),
      e('div',{class:'tiles'},featured.map(key=>e('a',{class:'tile',href:'#'+key},
        e('strong',{},label(key)),e('span',{},t(...descriptions[key])))))),
  ];
}

function controls(rows) {
  const [controlRow,menuTitle,menuPic,statusTitle,start,moods] = t([5,19,22,28,39,48],[6,20,23,29,40,49]);
  const statusRows = rowRange(rows,start,start+7);
  const menu = rowRange(rows,menuPic,menuPic+4);
  const moodRows = rowRange(rows,moods+1, rows.at(-1).n);
  return [
    block(label('controls'),gallery(rowRange(rows,controlRow),t('WonderSwan Color 操作按鍵圖','WonderSwan Color button diagram'))),
    block(t('遊戲選單','Game menu'),[p(val(rowAt(rows,menuTitle+1))),
      e('div',{class:'two'},e('ul',{},menu.map(r=>e('li',{},val(r,2)))),gallery(menu,t('遊戲選單截圖','In-game menu screenshot')))]),
    block(flatten(val(rowAt(rows,statusTitle))).replace(/[：:]$/,''),[
      gallery(rowRange(rows,30),t('數碼獸狀態畫面及欄位編號','Digimon status screen with numbered fields'),pic=>pic[2]>500),
      e('div',{class:'status-list'},[1,2,5,6].flatMap(col=>statusRows.map(r=>p(val(r,col)))))]),
    block(val(rowAt(rows,moods)),moodRows.map(r=>r.p.length ?
      e('div',{class:'status'},image(r.p[0],val(r)),p(val(r))) : p(val(r)))),
  ];
}

function mapGuide(rows) {
  const header = t(7,8);
  const dimension = t(53,54);
  return [
    block(t('世界地圖','World map'),[p(val(rowAt(rows,t(4,5)))),
      gallery(rowRange(rows,7),t('有地區標示的世界地圖','World map with area labels'),pic=>pic[2]>500)]),
    block(t('地區與放養','Areas and roaming'), dataTable(label('map'),rows,header,header+14,[10,9,11])),
    block(val(rowAt(rows,dimension)),gallery(rowRange(rows,dimension+1),t('魔空間地圖','Dimension map'))),
  ];
}

const bossFights = {
  2: {
    rounds: [[['小惡魔獸','DemiDevimon',330]]],
    unlock: ['森林、第 2 個育成位置','Forest and the second partner slot'],
  },
  3: {
    rounds: [[['小妖獸','Impmon',400],['煙霧獸','Maoumon',200,2]]],
    unlock: ['神殿','Sanctuary'],
  },
  4: {
    rounds: [[['惡魔獸','Devimon',440],['柏古獸','Pagumon',250,2]],[['青龍獸','Azulongmon',600]]],
    unlock: ['初始之街','Start'],
  },
  5: {
    rounds: [[['木乃伊獸','Mummymon',530],['小惡魔獸','DemiDevimon',400,2]]],
    unlock: ['家中電腦的存放功能','Digimon storage on the home PC'],
  },
  6: {
    rounds: [[['邪龍獸','Devidramon',450],['煙霧獸','Maoumon',250,2]]],
    unlock: ['不思議町、第 3 個育成位置','Mystery and the third partner slot'],
  },
  7: {
    rounds: [[['吸血魔獸','Myotismon',560],['惡魔獸','Devimon',450,2]],[['朱雀獸','Zhuqiaomon',720]]],
    unlock: ['海岸；波高獸和問答獸在家中出現','Seaside; Bokomon and Neemon appear at home'],
  },
  8: {
    rounds: [[['亞基利獸','Arukenimon',750],['木乃伊獸','Mummymon',700]]],
    unlock: ['神舍','Shrine'],
  },
  9: {
    rounds: [[['女惡魔獸','LadyDevimon',600],['小惡魔獸','DemiDevimon',500,2]],[['白虎獸','Baihumon',750]]],
    unlock: ['雪原','Snowfield'],
  },
  10: {
    rounds: [[['阿寶加利獸','Apokarimon',700]]],
    unlock: ['溶岩、電腦存放上限 +1','Lava Pool and one extra PC storage slot'],
  },
  11: {
    rounds: [[['黑戰鬥暴龍獸','BlackWarGreymon',800]]],
    unlock: ['崖的上半部分','Upper Cliffs'],
  },
  12: {
    rounds: [[['究極吸血魔獸','VenomVamdemon',650],['惡魔獸','Devimon',500,2]]],
    unlock: ['魔空間入口','Entrance to Dimension'],
  },
  13: {
    rounds: [[['玄武獸','Xuanwumon',850]]],
    next: ['返回家中準備最終戰','Return home for the final battle'],
  },
  14: {
    rounds: [[['基路比獸（善）','Cherubimon (Good)',999]],[['基路比獸（惡）','Cherubimon (Black)',999],
      ['究極吸血魔獸','VenomVamdemon',650],['墮天地獄獸','Beelzebumon',650]]],
    unlock: ['通關，解鎖圖鑑和背景音樂功能','Clear the game and unlock the Digi-dictionary and BGM features'],
  },
};

function bossSummary(fight) {
  if (!fight) return null;
  const showEnemy = ([zh,en,hp,count]) => t(zh,en)+' · '+hp+' HP'+(count ? ' ×'+count : '');
  return e('section',{class:'boss-summary'},
    e('h3',{},t('首領戰速覽','Boss fight at a glance')),
    e('dl',{},fight.rounds.flatMap(([boss,...allies],i)=>[
      e('dt',{},fight.rounds.length===1 ? t('首領','Boss') : t('第 '+(i+1)+' 戰','Round '+(i+1))),
      e('dd',{},e('strong',{},showEnemy(boss))),
      ...(allies.length ? [e('dt',{},t('隨行敵人','Accompanying enemies')),e('dd',{},allies.map(showEnemy).join(t('；','; ')))] : []),
    ]),e('dt',{},fight.unlock ? t('戰勝後解鎖','Unlocks') : t('下一步','Next step')),
    e('dd',{},t(...(fight.unlock || fight.next)))));
}

function walkthrough(rows) {
  const chapters = [];
  const final = t(58,60);
  for (const row of rows.slice(1)) {
    if (row.n === final || (row.n < final && row.p.length)) {
      chapters.push({title:val(row),pics:[...row.p],steps:[]});
    } else if (chapters.length && val(row) !== 'END') {
      const chapter = chapters.at(-1);
      chapter.pics.push(...row.p);
      if (val(row)) chapter.steps.push(nameFor(val(row)));
    }
  }
  return [
    note(t('以下包含劇情及首領資料。兩份工作表對神殿首戰方向的記載不同。惡魔獸戰在中文版記為南方，英文版記為西方，正確方向有待實機核對。','Contains story and boss spoilers. The Chinese sheet places Sanctuary’s Devimon fight to the south, while the English sheet says west. The correct direction is unverified.')),
    p(val(rows[0])),
    e('nav',{class:'jump','aria-label':t('攻略章節','Walkthrough chapters')},
      chapters.map((ch,i)=>e('a',{href:'#story/'+(i+1)},flatten(ch.title).split(/[（(]/)[0].trim()))),
    chapters.map((ch,i)=>block('',e('div',{class:'chapter'},
      e('div',{},e('h2',{},flatten(ch.title)),bossSummary(bossFights[i+1]),ch.steps.map(p)),
      e('figure',{},ch.pics.map(pic=>image(pic,t('遊戲截圖：','Game screenshot: ')+flatten(ch.title))))),'section-'+(i+1))),
  ];
}

function postgame(rows) {
  let area = '';
  const tableRows = rows.slice(2).filter(r=>val(r,2)).map(r=>{
    area = flatten(val(r)) || area;
    return [area,val(r,2),nameFor(val(r,3))];
  });
  return [p(val(rows[0])),block(t('地圖對手與強化陣容','Map opponents and rematch lineups'),
    table(label('postgame'),[t('地區','Area'),t('地圖上的數碼獸','Digimon on map'),t('對戰陣容','Battle lineup')],tableRows,'35rem'))];
}

function evolutionLines(rows) {
  const lines = [];
  for (const r of rows) {
    if (val(r).includes('SKILL:')) lines.push({heading:r, entries:[]});
    if (lines.length && val(r,3) && val(r,1) !== 'DM' && val(r,1) !== '名稱') lines.at(-1).entries.push(r);
  }
  return lines;
}

function filterBox(prompt, cards, sections) {
  const input = e('input',{type:'search',placeholder:prompt,id:'guide-query',autocomplete:'off'});
  const status = e('p',{role:'status',class:'meta'});
  const update = () => {
    const query = normalized(input.value);
    let count = 0;
    for (const [card, names] of cards) {
      card.hidden = !normalized(names).includes(query);
      if (!card.hidden) count++;
    }
    for (const [section, jump] of sections) {
      section.hidden = !section.querySelector('.card:not([hidden])');
      if (jump) jump.hidden = section.hidden;
    }
    status.textContent = count ? t(count+' 項結果',count+(count===1?' result':' results')) : t('沒有符合的結果','No matching results');
  };
  input.addEventListener('input',update);
  update();
  return e('div',{class:'filter'},e('label',{for:'guide-query'},prompt),input,status);
}

function evolution(rows, target) {
  const opposite = evolutionLines(data[t('en','zh')].evolution.rows);
  const mergedAreas = data[lang].evolution.mergedAreas;
  const cards = [];
  const sections = [];
  const jumps = [];
  const stats = t(
    ['放養地區','進化時間','愛情度','訓練／戰鬥','生病次數','空腹次數','睡眠受擾','備註'],
    ['Roaming area','Evolution time','Happiness','Training / battles','Sickness','Hunger','Sleep interruptions','Note']);
  evolutionLines(rows).forEach((line,i)=>{
    const title = flatten(val(line.heading)).split(/(?:LEADER )?SKILL:/)[0].trim().replace('Hopy-type','Holy-type');
    const entries = line.entries.map((r,j)=>{
      const paired = opposite[i]?.entries[j];
      const area = val(r,4) || mergedAreas[r.n] || '';
      const name = nameFor(val(r));
      const entryName = val(lang==='en' ? r : paired);
      const key = 'digimon-'+entryName.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      const card = e('article',{class:target===key?'card entry-selected':'card',id:'section-'+key},
        e('div',{class:'card-top'},r.p[0]?image(r.p[0],name):null,e('div',{},e('h3',{},name),p(nameFor(val(r,3))))),
        e('dl',{},stats.flatMap((key,k)=>{
          const value = nameFor(k===0 ? area : val(r,k+4));
          return value && value !== '-' ? [e('dt',{},key),e('dd',{},value)] : [];
        })),
        e('a',{class:'entry-link',href:'#evolution/'+key,
          'aria-label':t('開啟 '+name+' 的專屬連結','Open the direct link for '+name)},t('專屬連結','Direct link')));
      cards.push([card,[title,name,val(r),val(paired),area,val(r,3),...Object.values(r.c)].join(' | ')]);
      return card;
    });
    const key = 'line-'+(i+1);
    const jump = e('a',{href:'#evolution/'+key},title);
    const ability = flatten(val(line.heading)).split('SKILL:')[1]?.trim();
    const section = block(title,[p(ability ? t('隊長技能：','Leader skill: ')+ability : ''),
      e('div',{class:'cards'},entries)],'section-'+key);
    jumps.push(jump);
    sections.push([section,jump]);
  });
  return [
    ...rows.slice(0,3).map(r=>p(val(r).replace(/^[*>]+|[*<]+$/g,''))),
    note(t('數值按來源列出。空白及破折號代表該列未列出條件；同一系列的排列次序不代表已確認的進化分支。','Values follow the workbook. Blank fields and dashes mark conditions not listed on that row. A line’s row order does not establish a branching evolution route.')),
    filterBox(t('搜尋數碼獸、系列或條件','Search Digimon, lines or requirements'),cards,sections),
    e('nav',{class:'jump','aria-label':t('進化系列','Evolution lines')},jumps),sections.map(([section])=>section),
  ];
}

function jogress(rows) {
  const opposite = data[t('en','zh')].jogress.rows.slice(2);
  const cards = rows.slice(2).map((r,i)=>{
    const name = nameFor(val(r));
    const effects = ['140 damage to one enemy','140 damage to one enemy','Restores 280 HP to all allies','75 damage to all enemies','110 damage to one enemy'];
    const effect = t(nameFor(val(r,5)),effects[i]+' (Chinese source)');
    const card = e('article',{class:'card'},
      e('div',{class:'card-top'},r.p[0]?image(r.p[0],name):null,e('div',{},e('h3',{},name),e('p',{lang:'ja'},val(r,2)))),
      e('dl',{},e('dt',{},t('組合','Recipe')),e('dd',{},nameFor(val(r,4))),e('dt',{},t('效果','Effect')),e('dd',{},effect)));
    const alias = i===0 ? 'WarGreymon MetalGarurumon 奧米加獸 戰鬥暴龍獸 鋼鐵加魯魯獸' : '';
    return [card,[...Object.values(r.c),...Object.values(opposite[i]?.c || {}),alias].join(' | ')];
  });
  return [p(t('符合組合時，合體進化會在戰鬥中隨機發動。每組以「＋」分隔，組內的「／」代表可選成員。','Jogress can trigger at random in battle. A plus separates required groups, and a slash separates alternatives within a group.')),
    filterBox(t('按成員或合體結果搜尋','Search by teammate or result'),cards,[]),
    block(t('合體組合','Jogress recipes'),e('div',{class:'cards jogress'},cards.map(([card])=>card)))];
}

function eggs(rows) {
  const intro = t(4,6);
  const split = t(12,14);
  const special = [7,9,10,11,12,13,14,15];
  return [
    block(t('七位數字怎樣影響數碼蛋','What the seven digits do'),[
      ...rowRange(rows,intro,intro+6).map(r=>p(val(r))),
      gallery(rowRange(rows,intro-1,intro+1),t('數碼蛋密碼示意圖','DigiEgg code diagrams'))]),
    block(t('特殊數碼蛋密碼','Special DigiEgg codes'),dataTable(label('eggs'),rows,intro+1,intro+6,special,'39rem')),
    note(t('蛋種表與例子 101-8050 有出入：蛋種表將 101 列為亞古系，例子則列為 V 龍系。兩處均保留原表記載，尚待實機核對。','The species table and the example code 101-8050 disagree: the table places 101 in the Agumon line, while the example labels it Veedramon. Both are shown as written. The example has not been verified in-game.')),
    e('div',{class:'two'},[[1,2],[4,5,6],[8,9],[11,12,13,14]].map(cols=>{
      const col = cols[0];
      const title = flatten(val(rowAt(rows,split),col));
      const headers = col===1 ? [t('密碼範圍','Code range'),t('蛋種','Species')] : cols.map(c=>val(rowAt(rows,split+2),c));
      const values = rowRange(rows,split+(col===1?2:3),rows.at(-1).n)
        .filter(r=>val(r,col) && val(r,col)!=='END').map(r=>cols.map(c=>val(r,c)));
      return block(title,[p(val(rowAt(rows,split+1),col)),table(title,headers,values)]);
    })),
  ];
}

function items(rows) {
  const meat = t(4,6);
  const spirit = t(23,25);
  return [
    block(t('肉食密碼與偏好','Meat codes and preferences'),[
      gallery(rowRange(rows,meat-1),t('肉機畫面','Item machine screen')),
      p(val(rowAt(rows,meat+1))),p(val(rowAt(rows,meat+2))),
      dataTable(label('items'),rows,meat+3,meat+17,between(1,8),'48rem')]),
    block(t('戰魂與武裝進化','Spirits and Spirit Evolution'),[
      p(val(rowAt(rows,spirit+1))),
      table(t('戰魂密碼','Spirit codes'),
        [t('密碼','Code'),t('戰魂','Spirit'),t('效果','Effect'),t('圖像','Image')],
        rowRange(rows,spirit+3,spirit+7).map(r=>[val(r),val(r,2),val(r,3),r.p[0]?image(r.p[0],val(r,2)):null]),'32rem')]),
  ];
}

function boosts(rows) {
  const shift = t(0,1);
  return [
    block(t('有利時段','Time-of-day boosts'),[
      dataTable(label('boosts'),rows,5+shift,8+shift,[1,2,3], '', (value,row,col)=>col===3?t('×1.2（推定）','+20%'):value),
      note(t('病毒種時段跨越午夜。中文版時段表的「x1.2%」與英文版「+20%」及兩表的最終倍率不符，這裏按 ×1.2 解讀，尚未實機確認。','The Virus window crosses midnight. The Chinese timeslot table says “x1.2%”. The English table says “+20%”, which agrees with the combined multiplier shown in both sheets. The value is unverified in-game.'))]),
    block(t('地區加乘','Area boosts'),dataTable(label('boosts'),rows,11+shift,25+shift,[1,2,3])),
    block(t('疊加效果','Stacking bonuses'),dataTable(label('boosts'),rows,29+shift,32+shift,[1,2,3])),
  ];
}

function rewards(rows) {
  const header = t(4,6);
  return [block(t('獎勵與解鎖條件','Rewards and unlock conditions'),
    dataTable(label('rewards'),rows,header,header+7,[1,2]))];
}

function sources(rows) {
  return [
    block(t('版本與原始工作表','Edition and original workbooks'),[
      p(t('此攻略整理 WonderSwan Color 原作的兩份 DigiKidult 工作表。數值和遊戲條件來自工作表，未另作實機驗證。原圖取自兩份工作表匯出的內嵌圖像，保留檔案內容及原比例。','This guide covers the WonderSwan Color game using DigiKidult’s two workbooks. Values and conditions are sourced from the sheets and were not independently verified in-game. Embedded images are preserved from the two workbook exports at their original aspect ratios.')),
      e('ul',{},e('li',{},e('a',{href:sourceUrl('source','zh')},'WSC Digimon D-project 資料整合')),
        e('li',{},e('a',{href:sourceUrl('source','en')},'WSC Digimon D-project ENG Guide'))),
      p(t('香港用詞「機械飛龍獸」對應原表的「機械暴龍獸」。來源連結保留原文。','The Hong Kong guide uses 機械飛龍獸 for MetalGreymon. Source links lead to each workbook’s original wording.'))]),
    block(t('工作表附圖','Workbook illustrations'),
      gallery(rows,t('DigiKidult 工作表的原始插圖','Original DigiKidult workbook illustration'))),
    block(t('更新紀錄','Workbook revision notes'),
      rows.filter(r=>/^\d{4}-\d{2}-\d{2}/.test(val(r))).map(r=>p(Object.values(r.c).join(' · ')))),
  ];
}

const pages = {controls,map:mapGuide,story:walkthrough,postgame,evolution,jogress,eggs,items,boosts,rewards,source:sources};

function render({scroll=false, focus=false}={}) {
  const [requested, section] = location.hash.slice(1).split('/');
  const route = Object.hasOwn(pages,requested) ? requested : 'home';
  document.documentElement.lang = t('zh-HK','en');
  document.title = (route==='home' ? t('數碼暴龍 D-Project 攻略','Digimon D-Project Guide') : label(route)+' · D-Project')+' · DigiKidult';
  document.querySelector('meta[name=description]').content = t('DigiKidult 的 WonderSwan Color 數碼暴龍 D-Project 雙語攻略','DigiKidult’s bilingual WonderSwan Color Digimon D-Project guide');
  locale.textContent = t('English','繁體中文');
  locale.lang = t('en','zh-HK');
  document.querySelector('#skip').textContent = t('跳至攻略','Skip to guide');
  document.querySelector('#footer-source').textContent = label('source');
  const social = document.querySelector('.bottom-social-banner');
  social.setAttribute('aria-label',t('關注 DigiKidult','Follow DigiKidult'));
  social.querySelector('.social-links').setAttribute('aria-label',t('DigiKidult 社交平台','DigiKidult social platforms'));
  social.querySelectorAll('a').forEach((link,index)=>{
    const platform = ['Facebook','Instagram','Threads','X'][index];
    link.setAttribute('aria-label',t('DigiKidult 的 '+platform+'（在新分頁開啟）','DigiKidult on '+platform+' (opens in a new tab)'));
  });
  nav.setAttribute('aria-label',t('主要導覽','Primary navigation'));
  const group = groups.find(keys=>keys.includes(route));
  const navLabel = {controls:t('入門','Start here'),story:t('流程','Walkthrough'),evolution:t('培育','Raise Digimon'),eggs:t('密碼','Codes')};
  nav.replaceChildren(...['home',...groups.map(keys=>keys[0]),'source'].map(key=>{
    const link = e('a',{href:'#'+key},navLabel[key] || label(key));
    if (route===key || group?.[0]===key) link.setAttribute('aria-current','page');
    return link;
  }));
  if (route==='home') main.replaceChildren(...home());
  else {
    const subnav = group ? e('nav',{class:'subnav','aria-label':t('相關分類','Related guide sections')},
      group.map(key=>{
        const link = routeLink(key);
        if (route===key) link.setAttribute('aria-current','page');
        return link;
      })) : null;
    main.replaceChildren(e('header',{class:'page-head'},e('p',{class:'kicker'},'Digimon D-Project'),
      e('h1',{},label(route)),p(t(...descriptions[route]))),
    ...[subnav,...pages[route](data[lang][route].rows,section)].flat(Infinity).filter(Boolean));
  }
  const destination = section ? document.getElementById('section-'+section) : null;
  if (destination) {
    destination.tabIndex = -1;
    if (focus) destination.focus({preventScroll:true});
    destination.scrollIntoView();
  } else if (scroll) {
    if (focus) main.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}

locale.addEventListener('click',()=>{
  lang = t('en','zh');
  try { localStorage.setItem(localeKey,lang); } catch {}
  render();
});
document.querySelector('#skip').addEventListener('click',event=>{
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});
window.addEventListener('hashchange',()=>render({scroll:true,focus:true}));
render();
