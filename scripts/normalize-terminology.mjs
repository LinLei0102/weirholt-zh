#!/usr/bin/env node
import fs from 'node:fs';
const rules=[
  // Canonical names and wording after terminology review
  {id:'ash-tree',from:'梣',to:'白蜡'},
  {id:'menders-a',from:'缝补者',to:'疗伤者'},
  {id:'menders-b',from:'医者',to:'疗伤者'},
  {id:'kindler-abbess-a',from:'投火女院长',to:'燃火女院长'},
  {id:'kindler-abbess-b',from:'司火女院长',to:'燃火女院长'},
  {id:'kindlers-a',from:'投火者',to:'燃火者'},
  {id:'kindlers-b',from:'司火者',to:'燃火者'},
  {id:'kindlers-c',from:'司火师',to:'燃火者'},
  {id:'kindlers-d',from:'纵火者',to:'燃火者'},
  {id:'outrider-captain',from:'斥候队长',to:'游骑兵队长'},
  {id:'ebbing',from:'退潮镇',to:'埃宾'},
  {id:'ninetines-a',from:'九叉老鹿',to:'老九叉'},
  {id:'ninetines-b',from:'老九十九',to:'老九叉'},
  {id:'ninetines-c',from:'老鹿“老九叉”',to:'老九叉'},
  {id:'gyrth-a',from:'吉尔思',to:'格尔斯'},
  {id:'gyrth-wyrm',from:'格斯巨龙',to:'格尔斯龙'},
  {id:'black-wat',from:'黑瓦特',to:'黑沃特'},
  {id:'likenesses-a',from:'拟形水影',to:'拟像'},
  {id:'likenesses-b',from:'摹容',to:'拟像'},
  {id:'first-brand-a',from:'初印之龙',to:'初烙'},
  {id:'first-brand-b',from:'第一烙印',to:'初烙'},
  {id:'marshal-weapon',from:'执法官短杖',to:'元帅权杖'},
  {id:'marshal-rank',from:'执法官',to:'元帅'},
  {id:'melt-sick-a',from:'融水病患',to:'融疫者'},
  {id:'melt-sick-b',from:'融水病',to:'融疫'},
  {id:'malachy',from:'马拉基',to:'马拉奇'},
  {id:'ysane',from:'伊萨妮',to:'伊珊'},
  {id:'ysane-cup',from:'伊珊的酒杯',to:'伊珊之杯'},
  {id:'word-downstream',from:'顺流传信',to:'顺流传言'},
  {id:'hagg-inn',from:'牧贩客栈',to:'哈格客栈'},
  {id:'hanger-axe',from:'悬木斧',to:'汉格斧'},
  {id:'hanger-wood',from:'悬木林',to:'汉格伍德'},
  {id:'hask',from:'哈斯的盾墙盾',to:'哈斯克的盾墙盾'},
  {id:'fennick-hythe',from:'芬尼克的渡口',to:'芬尼克渡口'},
  {id:'hospice-a',from:'善堂',to:'安养院'},
  {id:'hospice-b',from:'收容所',to:'安养院'},
  {id:'hospice-c',from:'医所',to:'安养院'},
  {id:'postern',from:'后门',to:'边门'},
  {id:'bridge-warden-a',from:'桥守卫',to:'桥戍官'},
  {id:'bridge-warden-blade',from:'守卫之刃',to:'桥戍官之刃'},
  {id:'bridge-warden-glaive',from:'守卫的长柄刀',to:'桥戍官的长柄刀'},
  {id:'wardens-lodge',from:'守望者小屋',to:'守林人小屋'},
  {id:'wyrmkeeper-a',from:'蛟龙看守',to:'驯龙人'},
  {id:'wyrmkeeper-b',from:'龙兽看守',to:'驯龙人'},
  {id:'wyrmmaster',from:'御龙大师',to:'御龙总管'},
  {id:'wyrm-general',from:'蛟龙',to:'龙兽'},
  {id:'hartwood',from:'哈特伍德',to:'牡鹿林'},
  {id:'beaver-pond',from:'河狸塘',to:'河狸池'},
  {id:'sallow-river',from:'苍柳泽',to:'苍柳河'},
  {id:'hoarfrost-deserters',from:'霜寒逃兵',to:'白霜逃兵'},
  {id:'armor-word',from:'甲胄',to:'护甲'},
  {id:'arming-sword',from:'王冠骑士剑',to:'王冠武装剑'},
  {id:'hythe-port',from:'港口',to:'海港'},
  {id:'bull-femur',from:'公驼鹿腿骨',to:'公驼鹿股骨'},
  {id:'miners-pickaxe',from:'矿镐',to:'矿工镐'},
  {id:'diggers-shovel',from:'挖掘铲',to:'挖掘工的铲子'},
  {id:'tarn-gate',from:'暗湖门',to:'暗湖关'}
];
function mapString(s){if(typeof s!=='string')return {value:s,changes:[]};let out=s;const changes=[];for(const r of rules){if(out.includes(r.from)){const n=out.split(r.from).length-1;out=out.split(r.from).join(r.to);changes.push({id:r.id,n});}}return {value:out,changes};}
const locale=JSON.parse(fs.readFileSync('locales/zh-CN.json','utf8'));
const pack=JSON.parse(fs.readFileSync('locales/changelog-zh.json','utf8'));
const counts={}; let totalChanged=0;
function record(changes){if(!changes.length)return;totalChanged++;for(const c of changes)counts[c.id]=(counts[c.id]||0)+c.n;}
for(const [k,v] of Object.entries(locale.translations)){const r=mapString(v);if(r.changes.length){locale.translations[k]=r.value;record(r.changes);}}
for(const p of locale.patterns||[]){const r=mapString(p.replace);if(r.changes.length){p.replace=r.value;record(r.changes);}}
for(const e of pack){let r=mapString(e.title);if(r.changes.length){e.title=r.value;record(r.changes);}for(const b of e.blocks||[]){if(b.type==='ul'){b.items=(b.items||[]).map(x=>{const rr=mapString(x);record(rr.changes);return rr.value;});}else{const rr=mapString(b.text||'');if(rr.changes.length){b.text=rr.value;record(rr.changes);}}}}
// Direct additions for remaining UI labels
const additions={
  'Swing speed':'挥舞速度','Required level':'所需等级','Shop price':'商店价格','Where to find it':'获取途径',
  'Sold by':'出售者','Crafted at a':'制作于','Dropped by':'掉落者','Reward for':'任务奖励','Bonuses':'加成',
  'Restores health':'恢复生命','Restores mana':'恢复法力',
  'Nobody knows yet. It may come from a dungeon or a rare event.':'尚无人知晓。它可能来自地下城或稀有事件。',
  'to see which quests your characters have done.':'后即可查看你的角色完成过哪些任务。',
  'Boar Leather':'野猪皮革','Deer Leather':'鹿皮革','Wolf Leather':'狼皮革','Hazel Handles':'榛木柄','Pine Handles':'松木柄',
  'Pine Planks':'松木板','Spruce Beam':'云杉木梁','Spruce Planks':'云杉木板','Tamarack Beams':'落叶松木梁','Venison Roast':'烤鹿肉',
  'Asks':'需求','Pays':'报酬','From':'来自','Repeatable':'可重复','Grey Iron':'灰铁',
  'Search by name, story or who gives it':'按名称、故事或发布者搜索',
  'Fox Pelt':'狐皮','Grouse Feather':'松鸡羽毛','Heron Plume':'鹭羽','Hoarfrost Token':'白霜帮信物','Poacher\'s Snare':'偷猎者的陷阱','Porcupine Quill':'豪猪刺','Rimed Pelt':'凝霜毛皮','Stolen Silver':'失窃的白银','Wyrm Collar':'龙兽项圈','Grey Iron Cramp':'灰铁扒钉',
  'Crownhythe: The Chancellery':'王冠港：大臣官署','Crownhythe: The Palace Kitchen':'王冠港：王宫厨房','Sallowford: The Wheelwright\'s Yard':'苍柳渡：车匠作坊','Saltreve: Saltreve':'盐岸城','Tarnholm: The Ferry Landing':'暗湖镇：渡船码头','The High Coll: The Tarn Gate':'高岭口：暗湖关','The King\'s Approach: The Water Gate':'国王前道：水门',
  'Abel Tolly':'阿贝尔·托利','Ansel Reeve':'安塞尔·里夫','Armourer Galt':'军械师加尔特','Cass Hobb':'卡斯·霍布','Dorcas Wherry':'多卡斯·韦里','Goodman Hew':'休老伯','Goodwife Orla':'奥拉大婶','Hester Dunmore':'赫丝特·邓莫尔','Hewel Brannock':'休厄尔·布拉诺克','Hild Garrow':'希尔德·加罗','Jasper Quill':'贾斯珀·奎尔','Jem Lockyer':'杰姆·洛克耶','Kit Mallow':'基特·马洛','Linnet Shaw':'林内特·肖','Lisabet Crane':'莉萨贝特·克兰','Mab Sutton':'梅布·萨顿','Mercy Perrin':'梅西·佩兰','Nan Hollis':'南·霍利斯','Ned Ashby':'内德·阿什比','Old Cobb':'老科布','Osgar Venn':'奥斯加·文','Quartermaster Dunn':'军需官邓恩','Rafe Tarrant':'雷夫·塔兰特','Sergeant Ama Holt':'阿玛·霍尔特中士','Tobias Fenn':'托拜厄斯·芬恩','Wenna Lusk':'温娜·卢斯克',
  'Ability details':'技能详情','Experience':'经验','Kinds of ability':'技能类型',
  'Alchemy experience':'炼金术经验','Alchemy proficiency: 0 exp in all':'炼金术熟练度：总经验 0','Carpentry experience':'木工经验','Carpentry proficiency: 0 exp in all':'木工熟练度：总经验 0','Cooking experience':'烹饪经验','Cooking proficiency: 0 exp in all':'烹饪熟练度：总经验 0','Digging experience':'挖掘经验','Digging proficiency: 0 exp in all':'挖掘熟练度：总经验 0','Herbalism experience':'草药学经验','Herbalism proficiency: 0 exp in all':'草药学熟练度：总经验 0','Leatherworking experience':'制皮经验','Leatherworking proficiency: 0 exp in all':'制皮熟练度：总经验 0','Masonry experience':'石工经验','Masonry proficiency: 0 exp in all':'石工熟练度：总经验 0','Mining experience':'采矿经验','Mining proficiency: 0 exp in all':'采矿熟练度：总经验 0','Smelting experience':'冶炼经验','Smelting proficiency: 0 exp in all':'冶炼熟练度：总经验 0','Smithing experience':'锻造经验','Smithing proficiency: 0 exp in all':'锻造熟练度：总经验 0','Tailoring experience':'裁缝经验','Tailoring proficiency: 0 exp in all':'裁缝熟练度：总经验 0','Woodcutting experience':'伐木经验','Woodcutting proficiency: 0 exp in all':'伐木熟练度：总经验 0',
  'Auto-gather the nodes whose cards you own':'自动采集你已拥有卡牌的节点','Every quest in the wiki, with the ones you haven\'t done':'百科收录全部任务，并标出你尚未完成的那些','One character for every class in the game':'每种职业各有一个角色',
  'Remove the Chainmail Shirt':'卸下锁子甲衫','Remove the Rusty Longsword':'卸下生锈长剑','Remove the Worn Boots':'卸下破旧靴子',
  'Report':'战报','Report to the room (say)':'向房间报告（说）','Reset':'重置','Reset the meter':'重置统计','What to count':'统计内容','Which fights':'战斗范围',
  'Search your backpack':'搜索你的背包','Search, e.g. bronze, bread, pelt':'搜索，例如 bronze、bread、pelt','Show only the cards you haven\'t found yet':'只显示你尚未发现的卡牌','Yours once you own every card of the set':'集齐该套装的所有卡牌后归你所有',
  'Spend a stat point: +1 Agility':'花费 1 点属性：+1 敏捷','Spend a stat point: +1 Charisma':'花费 1 点属性：+1 魅力','Spend a stat point: +1 Constitution':'花费 1 点属性：+1 体质','Spend a stat point: +1 Intelligence':'花费 1 点属性：+1 智力','Spend a stat point: +1 Strength':'花费 1 点属性：+1 力量','Spend a stat point: +1 Wisdom':'花费 1 点属性：+1 智慧','Spend an ability point: Bash to rank 2':'花费 1 点技能点：重击升至第 2 阶',
  'Store your whole backpack and materials bag':'将整个背包和材料袋存入','You are in a town: you can put things in and take them out.':'你正在城镇中：可以存入和取出物品。',
  'can only use letters, numbers, _ and -':'只能使用字母、数字、下划线和连字符',
  'does not match password':'两次输入的密码不一致','can\'t be blank':'不能为空','is already taken':'该用户名已被占用','Invalid username or password':'用户名或密码错误',
  'should be at least 3 character(s)':'至少需要 3 个字符','should be at least 8 character(s)':'至少需要 8 个字符','should be at most 20 character(s)':'最多只能有 20 个字符',
  'Creating account...':'注册中……','Logging in...':'登录中……','Respec':'洗点',
  "West Gate": "西门",
  "Cart Trail": "大车道",
  "Cold Creek": "冷溪",
  "Creekside Path": "溪畔小径",
  "Edge of the Reach": "落叶松原边缘",
  "Log Bridge": "原木桥",
  "Spruce Wood": "云杉林",
  "The Carter's Yard": "车夫院子",
  "The Gatekeeper's House": "守门人之家",
  "The Midwife's House": "助产士之家",
  "The Weaver's House": "织工之家",
  "A blanket is two-thirds done on the loom. It is the size for a child.": "织机上的毯子已织好三分之二，尺寸是给孩子用的。",
  "A footpath between the creek and the town wall. The wall is in good repair. There is no way through it.": "一条夹在溪流与城墙之间的小径。城墙修葺完好，没有可以穿过去的地方。",
  "A kettle hangs over a banked hearth. The ashes are cold. The kettle is full.": "水壶悬在封了火的壁炉上。炉灰冰冷，壶里却装满了水。",
  "A narrow street between shuttered fronts. Every lantern is trimmed and filled. None is lit.": "一条夹在紧闭门面之间的窄街。每盏灯都剪好了灯芯、添满了油，却没有一盏点亮。",
  "A ring of keys hangs on its hook. The hook beside it is empty.": "钩子上挂着一串钥匙，旁边的钩子却空着。",
  "A slate lies on every bench, a sum half worked on each.": "每条长凳上都放着一块石板，每块石板上的算术题都只做了一半。",
  "A table laid for four. The bread has gone hard but not green.": "桌上摆好了四人份的餐具。面包已经变硬，但还没发霉。",
  "Black spruce, close and dark, hung with old man's beard.": "黑云杉密密匝匝，幽暗阴森，枝上垂着松萝。",
  "Cobbles swept clean of everything but leaves. Your footsteps are the loudest thing here.": "鹅卵石路面被扫得干干净净，只剩落叶。这里最响的便是你的脚步声。",
  "Every cup, jug and basin in the house has been turned upside down.": "屋里所有的杯子、水壶和盆都倒扣了过来。",
  "Feathers, bones and polished stones dangle from the awning. Something on a shelf is ticking.": "羽毛、骨头和磨光的石头垂挂在遮阳篷下。架子上有什么东西在滴答作响。",
  "Harness hangs on the wall. There is no cart and no horse. Ruts lead out toward the West Gate.": "挽具挂在墙上，却不见大车，也不见马。车辙一直延伸向西门。",
  "Shelves of bread, jars and bottles crowd a narrow stall. Marta, the owner, misses nothing.": "狭窄的摊位上挤满了面包、罐子和瓶子。店主玛塔什么都不会看漏。",
  "Split logs over fast brown water. The creek runs east, toward town.": "湍急的褐色溪水上横架着劈开的原木。溪水向东流向镇子。",
  "Still black water, skinned with ice at the edges.": "黑色的静水，边缘结着一层薄冰。",
  "The gate stands open and unguarded, its hinges freshly oiled. Cart ruts run out through it toward the woods.": "城门敞开着，无人看守，门轴刚上过油。车辙穿过城门，伸向林间。",
  "The trail leaves the West Gate behind and goes in under the spruce. The ruts are deep and all of them point west.": "小径把西门抛在身后，钻入云杉林下。车辙很深，全都指向西方。",
  "There was a grate in the street here. The hole has been filled with pale new mortar, trowelled smooth.": "这里街面上原本有一块格栅。如今洞口已被灰白的新砂浆填满，抹得平平整整。",
  "Two deep ruts in frozen mud, heading west.": "冻泥上留着两道深深的车辙，朝西延伸。",
  "Wanna join a gang?": "想入伙吗？",
  "Bread, potions, gloves. I brew my own small beer and I'd drink that if I were you. What can I get you?": "面包、药水、手套。我自己酿淡啤酒，要是换作我，我就喝那个。想来点什么？",
  "Staves, trinkets, things that hum at night. The stall was standing empty, dear, so I took it. Nobody's asked for it back.": "法杖、小玩意儿，还有夜里会嗡嗡响的东西。亲爱的，这摊子一直空着，我就接手了。没人来讨回去过。",
  "Hello": "你好",
  "Marta, Marta's General Goods, is here.": "玛塔（玛塔杂货铺）在这里。",
  "Old Ysolde, The Curio Stall, is here.": "老伊索尔德（古玩摊）在这里。",
  "A Spruce Grouse (level 1). A plump, unhurried bird that lets you walk right up to it.": "云杉松鸡（1 级）。一只肥嘟嘟、不慌不忙的鸟，任你径直走到它跟前。",
  "You can't go that way.": "那边走不通。",
  "Spend your new points on your Character Sheet.": "在角色面板上花费新获得的点数吧。"
};
const overrides={
  'A Book of Tide Tables':'潮汐表册','A Chapter Daybook':'分会日志簿','A Face in the Glass':'镜中面孔','Bronze Gauntlets':'青铜护手甲',
  'Eel Glaive':'鳗鱼长戟','The Warden\'s Blade':'桥戍官之刃','The Warden\'s Glaive':'桥戍官的长柄刀','Tup\'s Horn Helm':'种公羊角盔',
  'Bearded Axe of the Hythe':'海港长须斧'
};
Object.assign(locale.translations,additions,overrides);
function patchValue(key,oldSnippet,newSnippet,label){const cur=locale.translations[key];if(typeof cur!=='string'){(patchFailures||=[]).push({label,key,reason:'key absent'});return;}if(cur.includes(newSnippet)&&!cur.includes(oldSnippet)){patchSkipped[label]=(patchSkipped[label]||0)+1;return;}if(!cur.includes(oldSnippet)){patchFailures.push({label,key,reason:'snippet absent',current:cur});return;}locale.translations[key]=cur.replace(oldSnippet,newSnippet);patchCounts[label]=(patchCounts[label]||0)+1;}
const patchFailures=[]; const patchCounts={}; const patchSkipped={};
// Exact quality fixes from quality-review.json
patchValue('A bronze saw blade in a hazel frame. It bites on the push.','推出去时最咬木。','往前推时，锯齿才咬进木头。','bronze-saw');
patchValue('Soft boots that grip a wet plank. Ferrymen wear nothing else.','摆渡人脚上只穿这个。','摆渡人除了这个，什么都不穿。','ebbing-eelskin-boots');
patchValue('A pick from the gangs that cut the Long Tunnel, left halfway, and found.','来自开凿长隧道的那群工人，活计半途而废，镐却被人捡了回来。','来自开凿长隧道的那群工人的一把镐，被落在半路，又被人捡了回来。','navvys-pick');
locale.translations['Polished antler, cut from a tine Old Ninetines shed ten autumns ago.']='抛光鹿角，取自老九叉十个秋天前脱落的一根角枝。';
locale.translations['Soft-soled, for galleries and long corridors. They make no sound at all.']='软底便鞋，适合在廊道与长廊里穿。走起来悄无声息。';
locale.translations['Ash, eight feet, with a hook under the point. Every ship out of the Hythe carries a rack of them.']='白蜡木杆，长八英尺，矛尖下带一只钩。凡是驶出海港的船，都会备上一架。';
locale.translations['Hythe Ring']='海港戒指';
locale.translations['Black oak shod with brass, notched every foot for sounding the Hythe at low water.']='包着黄铜的黑色橡木杖，每隔一英尺刻一道痕，用来测低潮时海港的水深。';
// Cloudy tincture naming family: explicit type prefix and clearer stat wording
for(const [k,v] of Object.entries(locale.translations)){
  if(k.startsWith('Cloudy ')&&typeof v==='string'&&v.startsWith('浑浊')){
    let nv=v.replace(/^浑浊(?:型|·)+/,'浑浊·').replace(/^浑浊·(.+?)生命回复酊剂（每 5 秒）$/,'浑浊·$1每 5 秒生命回复酊剂').replace(/^浑浊·(.+?)法力回复酊剂（每 5 秒）$/,'浑浊·$1每 5 秒法力回复酊剂').replace('每 5 秒回复生命酊剂','每 5 秒生命回复酊剂').replace('每 5 秒回复法力酊剂','每 5 秒法力回复酊剂');
    if(nv!==v){locale.translations[k]=nv;patchCounts.cloudy=(patchCounts.cloudy||0)+1;}
  }
}
// Changelog fixes by index and exact snippet
function packContains(e,snippet){if(e.title&&e.title.includes(snippet))return true;for(const b of e.blocks||[]){if(b.type==='ul'){if((b.items||[]).some(x=>x.includes(snippet)))return true;}else if(b.text&&b.text.includes(snippet))return true;}return false;}
function patchPack(index,oldSnippet,newSnippet,label){const e=pack.find(x=>x.index===index);if(!e){(packFailures||=[]).push({label,index,reason:'entry absent'});return;}if(packContains(e,newSnippet)&&!packContains(e,oldSnippet)){packSkipped[label]=(packSkipped[label]||0)+1;return;}let found=false;if(e.title&&e.title.includes(oldSnippet)){e.title=e.title.replace(oldSnippet,newSnippet);found=true;}for(const b of e.blocks||[]){if(b.type==='ul'){b.items=b.items.map(x=>x.includes(oldSnippet)?(found=true,x.replace(oldSnippet,newSnippet)):x);}else if(b.text&&b.text.includes(oldSnippet)){b.text=b.text.replace(oldSnippet,newSnippet);found=true;}}if(found)packCounts[label]=(packCounts[label]||0)+1;else (packFailures||=[]).push({label,index,reason:'snippet absent'});}
const packFailures=[]; const packCounts={}; const packSkipped={};
patchPack(105,'新的地下城寒冰地窖最多可容纳五人，从霜落谷的下层即可进入，5 级开放。','落叶松原以北、冰层之下，便是霜落谷，适合 5 至 8 级。白霜帮已经盘踞于此。','cl105-duplicate');
patchPack(15,'冰霜护甲：选择任一专精后，每阶 +5 护甲。选择冰霜专精时，每阶使每次命中你的攻击有 3% 的几率冰冻攻击者，并将其冻结四分之一秒。','冰霜护甲：选择任一专精后，每阶 +5 护甲。选择冰霜专精时，每次命中你的攻击有 3% 的几率将攻击者冻结四分之一秒；每提升一阶，几率再增加 3%，冻结时长再增加四分之一秒。','cl15-frost');
patchPack(15,'每层还会使火球术与炎爆术的施法速度提高 15%、法力消耗降低 10%，最多叠加 5 层。','每层（最多计前 5 层）还会使火球术与炎爆术的施法速度提高 15%、法力消耗降低 10%。','cl15-heating');
patchPack(48,'一炉成品达到良好或更高品质','一炉成品达到精良或更高品质','cl48-fine');
patchPack(90,'冰镐暴徒（战士，7 级）','冰镐重锤（战士，7 级）','cl90-icepick');
patchPack(92,'开赛时间可从未来一周内选择一刻钟的整点时刻','开赛时间可在未来一周内按刻钟选择（每 15 分钟一个时刻）','cl92-quarter');
const extraPatterns=[
  {id:'level-plus-count',regex:'^level (\\\\d+)\\\\+ · ×(\\\\d+)$',replace:'$1 级+ · ×$2'},
  {id:'level-plus',regex:'^level (\\\\d+)\\\\+$',replace:'$1 级+'}
];
extraPatterns.push({id:'at-least-chars',regex:/^should be at least (\d+) character\(s\)$/.source,replace:'至少需要 $1 个字符'});
extraPatterns.push({id:'at-most-chars',regex:/^should be at most (\d+) character\(s\)$/.source,replace:'最多只能有 $1 个字符'});
for(const ep of extraPatterns)if(!(locale.patterns||[]).some(p=>p.id===ep.id))locale.patterns.push(ep);
locale.version='1.0.4'; locale.status='reviewed'; locale.updatedAt='2026-12-19';
fs.writeFileSync('locales/zh-CN.json',JSON.stringify(locale,null,2)+'\n');
fs.writeFileSync('locales/changelog-zh.json',JSON.stringify(pack,null,2)+'\n');
const report={generatedAt:new Date().toISOString(),rules,counts,totalChangedStrings:totalChanged,additions:Object.keys(additions).length,overrides:Object.keys(overrides).length,patchCounts,patchSkipped,packCounts,packSkipped,patchFailures,packFailures};
fs.writeFileSync('work/reviews/terminology-normalization.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
