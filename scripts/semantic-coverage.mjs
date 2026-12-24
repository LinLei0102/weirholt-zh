#!/usr/bin/env node
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const locale=read('locales/zh-CN.json'); const T=locale.translations; const R=(locale.patterns||[]).map(p=>({id:p.id,re:new RegExp(p.regex,'iu'),replace:p.replace}));
const inv=read('extract/data/ui-strings-all.json'); const validation=read('extract/data/validation-strings.json'); const gameLogs=read('extract/data/game-log-messages.json'); const items=read('extract/data/items.json'); const quests=read('extract/data/quests.json'); const recipes=read('extract/data/recipes.json'); const logs=read('extract/data/changelog.json'); const pack=read('locales/changelog-zh.json'); const cardsIn=read('work/translation-tasks/cards.input.json'); const cardsOut=read('work/translations/cards.json');
const cjk=s=>/[\u3400-\u9fff]/.test(s||'');
function directPart(p){if(Object.hasOwn(T,p)){const z=T[p];if(z&&z!==p)return z;}const l=p.toLowerCase();if(l!==p&&Object.hasOwn(T,l)){const z=T[l];if(z&&z!==l)return z;}return null;}
function qty(p){const m=/^([+\-]?[\d.,]+%?)\s+([A-Za-z][A-Za-z0-9' -]*)$/.exec(p);if(!m)return null;const z=directPart(m[2]);return z?m[1]+' '+z:null;}
function translateCore(text){
  if(!text)return null;
  if(Object.hasOwn(T,text)){const d=T[text];if(d&&d!==text)return d;}
  const lk=text.toLowerCase();if(lk!==text&&Object.hasOwn(T,lk)&&T[lk]&&T[lk]!==lk)return T[lk];const uk=text.toUpperCase();if(uk!==text&&Object.hasOwn(T,uk)&&T[uk]&&T[uk]!==uk)return T[uk];const tk=text.charAt(0).toUpperCase()+text.slice(1).toLowerCase();if(tk!==text&&tk!==lk&&tk!==uk&&Object.hasOwn(T,tk)&&T[tk]&&T[tk]!==tk)return T[tk];
  if(text.length>2&&text[0]==='"'&&text.endsWith('"')){const q=translateCore(text.slice(1,-1));if(q)return '“'+q+'”';}
  const online=/^(.+) · (\d+) adventurers? online$/.exec(text);if(online){const pl=translateCore(online[1]);if(pl)return pl+' · '+online[2]+' 名冒险者在线';}
  const optionLevelClass=new RegExp('^(.+?) \\(lv (\\d+) (Warrior|Mage|Priest|Dikles|Assassin|Spiritmancer|Paladin)\\)$','i').exec(text);if(optionLevelClass){const cls=translateCore(optionLevelClass[3])||optionLevelClass[3];return optionLevelClass[1]+'（'+optionLevelClass[2]+' 级 '+cls+'）';}
  const itemStackOption=/^(.+?) \((?:×|[xX])(\d+)\)$/.exec(text);if(itemStackOption){const it=translateCore(itemStackOption[1])||itemStackOption[1];return it+'（×'+itemStackOption[2]+'）';}
  const questCountDone=/^(\d+) quests? · (.+) has completed (\d+)\.$/.exec(text);if(questCountDone)return '共 '+questCountDone[1]+' 个任务，'+questCountDone[2]+' 已完成 '+questCountDone[3]+' 个。';
  const questCountNone=/^(\d+) quests?(?: ·)? (.+) hasn['’]t completed(?: any)? yet\.$/.exec(text);if(questCountNone)return '共 '+questCountNone[1]+' 个任务，'+questCountNone[2]+' 尚未完成任何任务。';
  const questCountAllDone=/^(\d+) quests? (.+) has completed\.$/.exec(text);if(questCountAllDone)return '共 '+questCountAllDone[1]+' 个任务，'+questCountAllDone[2]+' 已完成。';
  const questCountLead=/^(\d+) quests?(?: ·)?$/.exec(text);if(questCountLead)return '共 '+questCountLead[1]+' 个任务，';
  const questCountHasDone=/^has completed (\d+)\.$/.exec(text);if(questCountHasDone)return '已完成 '+questCountHasDone[1]+' 个。';
  const questCountHasAll=/^has completed\.$/.exec(text);if(questCountHasAll)return '已完成。';
  const questCountHasNone=/^hasn['’]t completed(?: any)? yet\.$/.exec(text);if(questCountHasNone)return '尚未完成任何任务。';
  const itemEquipCount=/^(\d+) items? (.+) can equip\.$/.exec(text);if(itemEquipCount)return '共 '+itemEquipCount[1]+' 件物品，'+itemEquipCount[2]+' 可装备。';
  const itemCountLead=/^(\d+) items?$/.exec(text);if(itemCountLead)return '共 '+itemCountLead[1]+' 件物品，';
  const canEquipTail=/^can equip\.$/.exec(text);if(canEquipTail)return '可装备。';
  const targetHudMsg=/^Target: (.+?)(?: \(([^()]+)\))?$/.exec(text);if(targetHudMsg){const tn=translateCore(targetHudMsg[1])||targetHudMsg[1];return '目标：'+tn+(targetHudMsg[2]?'（'+(translateCore(targetHudMsg[2])||targetHudMsg[2])+'）':'');}
  const levelMatchTitle=/^Level (\d+) \(([^()]+)\)$/.exec(text);if(levelMatchTitle)return '等级 '+levelMatchTitle[1]+'（'+(translateCore(levelMatchTitle[2])||levelMatchTitle[2])+'）';
  const healthAria=/^(\d+) of (\d+) health$/.exec(text);if(healthAria)return '生命 '+healthAria[1]+'/'+healthAria[2];
  const ctrlAlias=/^Ctrl\+(\d+) or Ctrl\+Num(\d+)$/.exec(text);if(ctrlAlias)return 'Ctrl+'+ctrlAlias[1]+' 或 Ctrl+Num'+ctrlAlias[2];
  const creatureNoTarget=/^(\d+) creatures? here, no target yet\.$/.exec(text);if(creatureNoTarget)return '这里有 '+creatureNoTarget[1]+' 只生物，尚未选择目标。';
  const examineCreatureMsg=/^An? (.+?) \(level (\d+)\)\. (.+)$/.exec(text);if(examineCreatureMsg){const d=translateCore(examineCreatureMsg[3]);if(d)return (translateCore(examineCreatureMsg[1])||examineCreatureMsg[1])+'（'+examineCreatureMsg[2]+' 级）。'+d;}
  const wearMsg=/^You (wear|remove) the (.+)\.$/.exec(text);if(wearMsg)return '你'+(wearMsg[1]==='wear'?'穿上了':'卸下了')+(translateCore(wearMsg[2])||wearMsg[2])+'。';
  const wornSlotMsg=/^worn in your (main hand|off hand|head|chest|hands|legs|feet|ring|weapon|offhand)$/i.exec(text);if(wornSlotMsg){const z={'main hand':'主手','off hand':'副手',offhand:'副手',head:'头部',chest:'胸部',hands:'手部',legs:'腿部',feet:'脚部',ring:'戒指',weapon:'武器'};return '装备在'+z[wornSlotMsg[1].toLowerCase()];}
  const nothingSlotMsg=/^Nothing worn in your (.+) slot$/.exec(text);if(nothingSlotMsg){const z={'main hand':'主手','off hand':'副手',offhand:'副手',head:'头部',chest:'胸部',hands:'手部',legs:'腿部',feet:'脚部',ring:'戒指',weapon:'武器'};const k=nothingSlotMsg[1].toLowerCase();if(z[k])return z[k]+'装备栏为空';}
  const classOnlyMsg=/^(.+?) only$/i.exec(text);if(classOnlyMsg){const z={warrior:'战士',warriors:'战士',mage:'法师',mages:'法师',priest:'牧师',priests:'牧师',dikles:'枯荣师',assassin:'刺客',assassins:'刺客',spiritmancer:'通灵师',spiritmancers:'通灵师',paladin:'圣骑士',paladins:'圣骑士'};const r=classOnlyMsg[1].split(/,? and |, /).map(x=>z[x.toLowerCase()]);if(r.every(Boolean))return '仅限'+r.join('和');}
  const meterRowTitle=/^(.+): ([\d.,]+) \(([\d.]+) per second\)$/.exec(text);if(meterRowTitle)return meterRowTitle[1]+'：'+meterRowTitle[2]+'（每秒 '+meterRowTitle[3]+'）';
  const ruleTitleMsg=/^Rule (\d+): what to cast$/.exec(text);if(ruleTitleMsg)return '规则 '+ruleTitleMsg[1]+'：施放什么';
  const moveRuleUpMsg=/^Move rule (\d+) up$/.exec(text);if(moveRuleUpMsg)return '将规则 '+moveRuleUpMsg[1]+' 上移';
  const moveRuleDownMsg=/^Move rule (\d+) down$/.exec(text);if(moveRuleDownMsg)return '将规则 '+moveRuleDownMsg[1]+' 下移';
  const removeRuleAriaMsg=/^Remove rule (\d+)$/.exec(text);if(removeRuleAriaMsg)return '移除规则 '+removeRuleAriaMsg[1];
  const rankMsg=/^(.+) is now rank (\d+)!$/.exec(text);if(rankMsg){const ab=translateCore(rankMsg[1])||rankMsg[1];return ab+'已升至第 '+rankMsg[2]+' 阶！';}
  const statRise=/^Your (Strength|Constitution|Agility|Intelligence|Wisdom|Charisma) rises by (\d+)\.$/.exec(text);if(statRise){const st=translateCore(statRise[1])||statRise[1];return '你的'+st+'提升了 '+statRise[2]+' 点。';}
  const proficiencyRise=/^Your (.+) proficiency rises to (\d+) \(([+-]?\d+(?:\.\d+)?%)\)\.$/.exec(text);if(proficiencyRise)return '你的'+(translateCore(proficiencyRise[1])||proficiencyRise[1])+'熟练度提升至 '+proficiencyRise[2]+'（'+proficiencyRise[3]+'）。';
  const standingMsg=/^(.+) is standing here\.$/.exec(text);if(standingMsg)return standingMsg[1]+' 站在这里。';
  const dirZh={north:'北边',south:'南边',east:'东边',west:'西边',up:'上方',down:'下方'};const mobZh=s=>translateCore(s)||translateCore('The '+s)||s;
  const returnInMsg=/^Returning in (\d+)(?: seconds?)?$/.exec(text);if(returnInMsg)return returnInMsg[1]+' 秒后返回';
  const playerSlainMsg=/^You have been slain by (?:the )?(.+?)!$/.exec(text);if(playerSlainMsg)return '你被'+mobZh(playerSlainMsg[1])+'杀死了！';
  const darknessMsg=/^Darkness takes you\. You are dragged down to (.+?)(?:\.\.\.|…)$/.exec(text);if(darknessMsg)return '黑暗将你吞没。你被拖入了'+(translateCore(darknessMsg[1])||darknessMsg[1])+'……';
  const returnLivingSecMsg=/^You will return to the land of the living in (\d+) seconds?\.$/.exec(text);if(returnLivingSecMsg)return '你将在 '+returnLivingSecMsg[1]+' 秒后重返生者的世界。';
  const returnLivingPlaceMsg=/^You will return to the living in (.+)\.$/.exec(text);if(returnLivingPlaceMsg)return '你将在'+(translateCore(returnLivingPlaceMsg[1])||returnLivingPlaceMsg[1])+'重返生者之间。';
  const furtherThisWayMsg=/^(.+) \(further this way\)$/.exec(text);if(furtherThisWayMsg)return (translateCore(furtherThisWayMsg[1])||furtherThisWayMsg[1])+'（沿此方向前往）';
  const handInMsg=/^(Done: )?Hand in to ([^(]+?)(?: \((.+)\))?([.!]?)$/i.exec(text);if(handInMsg){const npc=translateCore(handInMsg[2])||handInMsg[2];const place=handInMsg[3]?'（'+(translateCore(handInMsg[3])||handInMsg[3])+'）':'';return (handInMsg[1]?'已完成：交给':'交给')+npc+place+(handInMsg[4]?'。':'');}
  const sayMsg=/^(.+?) says, "(.*)"$/.exec(text);if(sayMsg){const said=translateCore(sayMsg[2])||sayMsg[2];const speaker=translateCore(sayMsg[1])||sayMsg[1];return speaker+' 说：“'+said+'”';}
  const colonQuoteMsg=/^(.+?): "(.*)"$/.exec(text);if(colonQuoteMsg){const cs=translateCore(colonQuoteMsg[1])||colonQuoteMsg[1];const cq=translateCore('"'+colonQuoteMsg[2]+'"');if(cq||cs!==colonQuoteMsg[1])return cs+'：'+(cq||'"'+colonQuoteMsg[2]+'"');}
  const broadcastMsg=/^\[Broadcast\] (.+?): (.*)$/.exec(text);if(broadcastMsg){const said=translateCore(broadcastMsg[2])||broadcastMsg[2];return '[广播] '+broadcastMsg[1]+'：'+said;}
  const arriveMsg=/^(.+?) arrives from the (north|south|east|west)\.$/.exec(text);if(arriveMsg)return arriveMsg[1]+' 从'+dirZh[arriveMsg[2]]+'走来。';
  const chargeInMsg=/^(?:A|An|The) (.+?) charges in from the (north|south|east|west|up|down)!$/.exec(text);if(chargeInMsg)return mobZh(chargeInMsg[1])+'从'+dirZh[chargeInMsg[2]]+'冲了进来！';
  const caughtUpMsg=/^You(?:['’]re| are) caught up in the fight! You can move again in ([\d.]+)s\.$/.exec(text);if(caughtUpMsg)return '你被卷入了战斗！'+caughtUpMsg[1]+' 秒后才能再次移动。';
  const moveAgainMsg=/^You can move again in ([\d.]+)s\.$/.exec(text);if(moveAgainMsg)return moveAgainMsg[1]+' 秒后才能再次移动。';
  const caughtFightMsg=/^You(?:['’]re| are) caught up in the fight!$/.exec(text);if(caughtFightMsg)return '你被卷入了战斗！';
  const wanderInA=/^A (.+) wanders in from the (north|south|east|west)\.$/.exec(text);if(wanderInA)return mobZh(wanderInA[1])+'从'+dirZh[wanderInA[2]]+'游荡进来。';
  const wanderOff=/^(?:The |A |An )?(.+) wanders off to the (north|south|east|west)\.$/.exec(text);if(wanderOff)return mobZh(wanderOff[1])+'向'+dirZh[wanderOff[2]]+'游荡而去。';
  const hereA=/^A (.+) is here\.(×\d+)?$/.exec(text);if(hereA)return mobZh(hereA[1])+' 在这里。'+(hereA[2]||'');
  const hereTitledMsg=/^(.+?), (.+?), is here\.$/.exec(text);if(hereTitledMsg){const hn=translateCore(hereTitledMsg[1]);const ht=translateCore(hereTitledMsg[2]);if(hn&&ht)return hn+'（'+ht+'）在这里。';}
  const hereGeneric=/^(.+) is here\.$/.exec(text);if(hereGeneric)return mobZh(hereGeneric[1])+' 在这里。';
  const targetMsg=/^You are now targeting the (.+)\.$/.exec(text);if(targetMsg)return '你现在的目标是'+mobZh(targetMsg[1])+'。';
  const alreadyMsg=/^You are already attacking the (.+)!$/.exec(text);if(alreadyMsg)return '你已经在攻击'+mobZh(alreadyMsg[1])+'了！';
  const attackMsg=/^You attack the (.+)!$/.exec(text);if(attackMsg)return '你向'+mobZh(attackMsg[1])+'发起攻击！';
  const hitMsg=/^You hit the (.+) for (\d+) damage\.$/.exec(text);if(hitMsg)return '你击中了'+mobZh(hitMsg[1])+'，造成 '+hitMsg[2]+' 点伤害。';
  const critHitMsg=/^You critically hit the (.+) for (\d+) damage!$/.exec(text);if(critHitMsg)return '你暴击了'+mobZh(critHitMsg[1])+'，造成 '+critHitMsg[2]+' 点伤害！';
  const missMsg=/^You miss the (.+)\.$/.exec(text);if(missMsg)return '你未命中'+mobZh(missMsg[1])+'。';
  const abilityCritMsg=/^Your (.+?) critically hits the (.+?) for (\d+) damage!$/.exec(text);if(abilityCritMsg)return '你的'+(translateCore(abilityCritMsg[1])||abilityCritMsg[1])+'暴击了'+mobZh(abilityCritMsg[2])+'，造成 '+abilityCritMsg[3]+' 点伤害！';
  const mobCritMsg=/^(?:The|A|An) (.+?) critically hits you for (\d+) damage([.!])$/.exec(text);if(mobCritMsg)return mobZh(mobCritMsg[1])+'暴击了你，造成 '+mobCritMsg[2]+' 点伤害'+(mobCritMsg[3]==='!'?'！':'。');
  const abilityMissMsg=/^Your (.+) misses the (.+)\.$/.exec(text);if(abilityMissMsg)return '你的'+(translateCore(abilityMissMsg[1])||abilityMissMsg[1])+'未命中'+mobZh(abilityMissMsg[2])+'。';
  const abilityHitMsg=/^Your (.+) hits the (.+) for (\d+) damage\.$/.exec(text);if(abilityHitMsg)return '你的'+(translateCore(abilityHitMsg[1])||abilityHitMsg[1])+'击中了'+mobZh(abilityHitMsg[2])+'，造成 '+abilityHitMsg[3]+' 点伤害。';
  const useAbilityMsg=/^You use (.+)\.$/.exec(text);if(useAbilityMsg)return '你使用了'+(translateCore(useAbilityMsg[1])||useAbilityMsg[1])+'。';
  const mobMissMsg=/^The (.+) misses you\.$/.exec(text);if(mobMissMsg)return mobZh(mobMissMsg[1])+'未命中你。';
  const stunMsg=/^The (.+) is stunned for (\d+(?:\.\d+)?)s!$/.exec(text);if(stunMsg)return mobZh(stunMsg[1])+'被眩晕了 '+stunMsg[2]+' 秒！';
  const mobAttackMsg=/^(?:(?:The|A|An) )?(.+?) attacks you([.!])$/.exec(text);if(mobAttackMsg)return mobZh(mobAttackMsg[1])+'攻击你'+(mobAttackMsg[2]==='!'?'！':'。');
  const mobHitMsg=/^The (.+?) (viciously )?(pecks|nips|kicks|bites) you for (\d+) damage([.!]?)$/.exec(text);if(mobHitMsg){const v={pecks:'啄',nips:'轻咬',kicks:'踢',bites:'咬'}[mobHitMsg[3]];return mobZh(mobHitMsg[1])+(mobHitMsg[2]?'狠狠':'')+v+'你，造成 '+mobHitMsg[4]+' 点伤害'+(mobHitMsg[5]==='!'?'！':'。');}
  const mobHitAnyMsg=/^(?:The|A|An) (.+?) (viciously )?([a-z]+) you for (\d+) damage([.!]?)$/.exec(text);if(mobHitAnyMsg){const av={rakes:'抓挠',claws:'抓',mauls:'撕咬',gores:'顶撞',stings:'蜇刺',strikes:'击打',slams:'猛撞',smashes:'猛砸',crushes:'压打',tears:'撕扯',rends:'撕裂',savages:'撕咬',pummels:'连续猛击',tramples:'踩踏',headbutts:'头撞',slashes:'劈砍',whips:'抽打'}[mobHitAnyMsg[3]]||'攻击';return mobZh(mobHitAnyMsg[1])+(mobHitAnyMsg[2]?'狠狠':'')+av+'你，造成 '+mobHitAnyMsg[4]+' 点伤害'+(mobHitAnyMsg[5]==='!'?'！':'。');}
  const healthMsg=/^The (.+) is in perfect health\. (It's a fair fight|It should be easy)\.$/.exec(text);if(healthMsg)return mobZh(healthMsg[1])+'状态绝佳。'+(healthMsg[2]==="It's a fair fight"?'这是一场势均力敌的战斗。':'这应该很轻松。');
  const woundedHealthMsg=/^The (.+) (is wounded|is barely standing)\. (It's a fair fight|It should be easy)\.$/.exec(text);if(woundedHealthMsg)return mobZh(woundedHealthMsg[1])+(woundedHealthMsg[2]==='is wounded'?'受了伤。':'已经快站不稳了。')+(woundedHealthMsg[3]==="It's a fair fight"?'这是一场势均力敌的战斗。':'这应该很轻松。');
  const appearMsg=/^(?:A|An|The) (.+?) appears\.$/.exec(text);if(appearMsg)return mobZh(appearMsg[1])+'出现了。';
  const slainMsg=/^You have slain the (.+)!$/.exec(text);if(slainMsg)return '你击杀了'+mobZh(slainMsg[1])+'！';
  const huntUnlockMsg=/^You have killed enough of the (.+) \((\d+) of (\d+)\): you can hunt it now\. Type \/hunt to set off\.$/.exec(text);if(huntUnlockMsg)return '你已击杀了足够多的'+mobZh(huntUnlockMsg[1])+'（'+huntUnlockMsg[2]+'/'+huntUnlockMsg[3]+'）：现在可以狩猎它了。输入 /hunt 出发。';
  const xpMsg=/^You gain (\d+) experience\.$/.exec(text);if(xpMsg)return '你获得了 '+xpMsg[1]+' 点经验。';
  function lootPart(p){const q=/^(\d+)\s+(.+)$/.exec(p);if(q)return q[1]+' '+mobZh(q[2]);const a=/^(?:a|an) (.+)$/.exec(p);if(a)return mobZh(a[1]);return mobZh(p);}
  const lootMsg=/^You loot (.+)\.$/.exec(text);if(lootMsg){const lp=lootMsg[1].split(' and ').map(lootPart);return '你拾取了'+lp.map((x,i)=>i===0?x:(/^\d/.test(x)?'和 ':'和')+x).join('')+'。';}
  const cardDropMsg=/^A collectible card drops: (.+)! It goes into your album \((\d+) of (\d+) cards\)\.$/.exec(text);if(cardDropMsg)return '一张收藏卡牌掉落：'+mobZh(cardDropMsg[1])+'！它已收入你的图鉴（第 '+cardDropMsg[2]+' / '+cardDropMsg[3]+' 张）。';
  const needTargetMsg=/^Use (.+) on what\? Pick a target or type \/cast (.+) <target>\.$/.exec(text);if(needTargetMsg)return '要对谁使用'+(translateCore(needTargetMsg[1])||needTargetMsg[1])+'？请选择一个目标，或输入 /cast '+needTargetMsg[2]+' <目标>。';
  const dontSeeMsg=/^You don't see (.+) here\.$/.exec(text);if(dontSeeMsg)return '你在此处没看到'+mobZh(dontSeeMsg[1])+'。';
  const levelMsg=/^You are now level (\d+)! You feel stronger\.$/.exec(text);if(levelMsg)return '你现在升到了 '+levelMsg[1]+' 级！你感觉更强壮了。';
  const exitsMsg=/^Exits: ((?:north|south|east|west|up|down)(?:, (?:north|south|east|west|up|down))*)(?:\.)?$/.exec(text);if(exitsMsg){const ez={north:'北',south:'南',east:'东',west:'西',up:'上',down:'下'};return '出口：'+exitsMsg[1].split(', ').map(d=>ez[d]).join('、')+'。';}
  const onlineNoDotMsg=/^Adventurers online: (\d+)$/.exec(text);if(onlineNoDotMsg)return '当前在线冒险者：'+onlineNoDotMsg[1]+' 人';
  const equipLineMsg=/^(weapon|offhand|head|chest|hands|legs|feet|ring|axe|pickaxe|shovel|hammer|saw|chisel|sickle|knife|needle|pestle) (.+)$/.exec(text);if(equipLineMsg){const sz={weapon:'武器',offhand:'副手',head:'头部',chest:'胸部',hands:'手部',legs:'腿部',feet:'脚部',ring:'戒指',axe:'斧',pickaxe:'镐',shovel:'铲',hammer:'锤',saw:'锯',chisel:'凿',sickle:'镰刀',knife:'刀',needle:'针',pestle:'杵'};const wi=equipLineMsg[2]==='nothing'?'无':(translateCore(equipLineMsg[2])||equipLineMsg[2]);return sz[equipLineMsg[1]]+'：'+wi;}
  function skillCostZh(cost){if(cost==='no rage')return '无怒气';if(cost==='no mana')return '无法力';return cost.replace(/^(\d+) rage$/,'$1 怒气').replace(/^(\d+) mana$/,'$1 法力');}
  const lackResourceMsg=/^You don't have enough (rage|mana|energy|focus) for (.+?) \(it costs (\d+)\)\.$/.exec(text);if(lackResourceMsg){const rz={rage:'怒气',mana:'法力',energy:'能量',focus:'集中值'}[lackResourceMsg[1]];return '你的'+rz+'不足，无法使用'+(translateCore(lackResourceMsg[2])||lackResourceMsg[2])+'（需要 '+lackResourceMsg[3]+' 点）。';}
  const rotationSavedMsg=/^Rotation saved: (\d+) rules?\.$/.exec(text);if(rotationSavedMsg)return '技能循环已保存：'+rotationSavedMsg[1]+' 条规则。';
  const rotationSavedBareMsg=/^Rotation saved\.$/.exec(text);if(rotationSavedBareMsg)return '技能循环已保存。';
  const learnedAbilityMsg=/^You have learned (.+)!$/.exec(text);if(learnedAbilityMsg)return '你已学会'+(translateCore(learnedAbilityMsg[1])||learnedAbilityMsg[1])+'！';
  function abilityMetaPartZh(part){if(/^instant$/i.test(part))return '瞬发';const r=/^(no|\d+) (rage|mana)$/i.exec(part);if(r)return r[1].toLowerCase()==='no'?'无'+(r[2].toLowerCase()==='rage'?'怒气':'法力'):r[1]+' '+(r[2].toLowerCase()==='rage'?'怒气':'法力');const c=/^(\d+(?:\.\d+)?)\s*(s|seconds?|m|min|minutes?) cast$/i.exec(part);if(c)return '施法 '+c[1]+(/^(m|min|minutes?)$/i.test(c[2])?' 分钟':' 秒');const d=/^(\d+(?:\.\d+)?)\s*(s|seconds?|m|min|minutes?) cooldown$/i.exec(part);if(d)return d[1]+(/^(m|min|minutes?)$/i.test(d[2])?' 分钟':' 秒')+'冷却';return null;}
  if(text.indexOf(' · ')!==-1&&/^(?:no|\d+) (?:rage|mana)$/i.test(text.split(' · ')[0])){const mo=text.split(' · ').map(abilityMetaPartZh);if(mo.every(Boolean))return mo.join(' · ');}
  const learnedFooterMsg=/^Learned\. (.+?)\. Rank (\d+)\/(\d+)\.$/.exec(text);if(learnedFooterMsg){const mp=learnedFooterMsg[1].split(', ').map(part=>{if(part==='instant')return '瞬发';const r=/^(no|\d+) (rage|mana)$/.exec(part);if(r)return r[1]==='no'?'无'+(r[2]==='rage'?'怒气':'法力'):r[1]+' '+(r[2]==='rage'?'怒气':'法力');const cd=/^(\d+)\s*(s|seconds?|m|min|minutes?) cooldown$/.exec(part);if(cd)return '冷却 '+cd[1]+(/^(m|min|minutes?)$/.test(cd[2])?' 分钟':' 秒');return null;});if(mp.every(Boolean))return '已学会。'+mp.join('，')+'。第 '+learnedFooterMsg[2]+' 阶 / 共 '+learnedFooterMsg[3]+' 阶。';}
  const typedAbilityMsg=/^(.+) \((skill|spell|ability|food|potion)\)$/.exec(text);if(typedAbilityMsg){const tb=translateCore(typedAbilityMsg[1]);const tz={skill:'技能',spell:'法术',ability:'技能',food:'食物',potion:'药水'}[typedAbilityMsg[2]];if(tb)return tb+'（'+tz+'）';}
  const skillLearnedMsg=/^(.+) (no rage|no mana|\d+ rage|\d+ mana), learned$/.exec(text);if(skillLearnedMsg)return (translateCore(skillLearnedMsg[1])||skillLearnedMsg[1])+'：'+skillCostZh(skillLearnedMsg[2])+'，已学会';
  const skillUnlockMsg=/^(.+) (no rage|no mana|\d+ rage|\d+ mana), unlocks at level (\d+)$/.exec(text);if(skillUnlockMsg)return (translateCore(skillUnlockMsg[1])||skillUnlockMsg[1])+'：'+skillCostZh(skillUnlockMsg[2])+'，'+skillUnlockMsg[3]+' 级解锁';
  const guildRankMsg=/^(\d+)\. (.+) <([^>]+)> - level (\d+), prestige (\d+), (\d+) members?$/.exec(text);if(guildRankMsg)return guildRankMsg[1]+'. '+guildRankMsg[2]+' <'+guildRankMsg[3]+'> - '+guildRankMsg[4]+' 级，威望 '+guildRankMsg[5]+'，'+guildRankMsg[6]+' 名成员';
  const nextLevelXpMsg=/^You need (\d+) experience to reach the next level\.$/.exec(text);if(nextLevelXpMsg)return '你还需要 '+nextLevelXpMsg[1]+' 点经验才能升至下一级。';
  const unknownCmdMsg=/^Unknown command: (\/\S+)\. Type \/help for a list of commands\.$/.exec(text);if(unknownCmdMsg)return '未知命令：'+unknownCmdMsg[1]+'。输入 /help 查看命令列表。';
  const attackWhoMsg=/^Attack what\? Pick a target or type \/attack <name>\.$/.exec(text);if(attackWhoMsg)return '攻击谁？请选择一个目标，或输入 /attack <名称>。';
  const offlinePlayerMsg=/^No one called (.+) is online\.$/.exec(text);if(offlinePlayerMsg)return '没有名为 '+offlinePlayerMsg[1]+' 的玩家在线。';
  const dashLineMsg=/^(.+) - (.+)$/.exec(text);if(dashLineMsg){const lz=translateCore(dashLineMsg[1]);const rz=translateCore(dashLineMsg[2]);if(lz||rz)return (lz||dashLineMsg[1])+' - '+(rz||dashLineMsg[2]);}
  const questGiverTitleMsg=/^Has a quest for you: talk to (.+)$/.exec(text);if(questGiverTitleMsg)return '有任务交给你：与'+(translateCore(questGiverTitleMsg[1])||questGiverTitleMsg[1])+'交谈';
  const cardDetailSlay=/^Not found yet\. Slay (.+) for a chance at its card\.$/.exec(text);if(cardDetailSlay)return '尚未发现。击杀'+(translateCore(cardDetailSlay[1])||cardDetailSlay[1])+'有机会掉落其卡牌。';
  const cardDetailGather=/^Not found yet\. Gather (.+) for a chance at its card\.$/.exec(text);if(cardDetailGather)return '尚未发现。采集'+(translateCore(cardDetailGather[1])||cardDetailGather[1])+'有机会掉落其卡牌。';
  const mapQuestOnOffer=/^(.+) · A quest on offer$/.exec(text);if(mapQuestOnOffer)return (translateCore(mapQuestOnOffer[1])||mapQuestOnOffer[1])+' · 有可接任务';
  const mapQuestFurther=/^(.+) · A quest on offer \(further this way\)$/.exec(text);if(mapQuestFurther)return (translateCore(mapQuestFurther[1])||mapQuestFurther[1])+' · 有可接任务（沿此方向前往）';
  const mapLeadsTo=/^(.+) · Leads (north|south|east|west) to (.+)$/.exec(text);if(mapLeadsTo)return (translateCore(mapLeadsTo[1])||mapLeadsTo[1])+' · 向'+dirZh[mapLeadsTo[2]]+'通往'+(translateCore(mapLeadsTo[3])||mapLeadsTo[3]);
  const serverLevelNews=/^(.+) has reached level (\d+)!$/.exec(text);if(serverLevelNews)return serverLevelNews[1]+' 已升至 '+serverLevelNews[2]+' 级！';
  const serverCardNews=/^(.+) has found a collectible card: (.+)!$/.exec(text);if(serverCardNews)return serverCardNews[1]+' 发现了一张收藏卡牌：'+(translateCore(serverCardNews[2])||serverCardNews[2])+'！';
  const mapDirToMsg=/^(north|south|east|west|up|down) to (.+)$/i.exec(text);if(mapDirToMsg){const mz={north:'北',south:'南',east:'东',west:'西',up:'上',down:'下'};return '向'+mz[mapDirToMsg[1].toLowerCase()]+'通往'+(translateCore(mapDirToMsg[2])||mapDirToMsg[2]);}
  const tradeWithMsg=/^Trade with (.+)$/.exec(text);if(tradeWithMsg)return '与'+(translateCore(tradeWithMsg[1])||tradeWithMsg[1])+'交易';
  const questProgressNpcMsg=/^Quest in progress: talk to (.+)$/.exec(text);if(questProgressNpcMsg)return '任务进行中：与'+(translateCore(questProgressNpcMsg[1])||questProgressNpcMsg[1])+'交谈';
  const craftStationTitleMsg=/^(.+): (.+)\. Click to craft\.$/.exec(text);if(craftStationTitleMsg)return (translateCore(craftStationTitleMsg[1])||craftStationTitleMsg[1])+'：'+(translateCore(craftStationTitleMsg[2])||craftStationTitleMsg[2])+'。点击制作。';
  const profAllMsg=/^(.+) proficiency: (\d+) exp in all$/.exec(text);if(profAllMsg)return (translateCore(profAllMsg[1])||profAllMsg[1])+'熟练度：总经验 '+profAllMsg[2];
  const spendAbilityMsg=/^Spend an ability point: (.+) to rank (\d+)$/.exec(text);if(spendAbilityMsg)return '花费技能点：将'+(translateCore(spendAbilityMsg[1])||spendAbilityMsg[1])+'升至第 '+spendAbilityMsg[2]+' 阶';
  const questAcceptedMsg=/^Quest accepted: (.+?)\.?$/.exec(text);if(questAcceptedMsg)return '已接取任务：'+(translateCore(questAcceptedMsg[1])||questAcceptedMsg[1])+'。';
  const questCompleteMsg=/^Quest complete: (.+?)[.!]?$/.exec(text);if(questCompleteMsg)return '任务完成：'+(translateCore(questCompleteMsg[1])||questCompleteMsg[1])+'！';
  const questDoneMsg=/^(.+) is done: hand it in to (.+)\.$/.exec(text);if(questDoneMsg)return '《'+(translateCore(questDoneMsg[1])||questDoneMsg[1])+'》已经完成：去找'+(translateCore(questDoneMsg[2])||questDoneMsg[2])+'交付。';
  const npcWaitingHint=/^(.+?) is here, waiting to hear how it went\.$/.exec(text);if(npcWaitingHint)return (translateCore(npcWaitingHint[1])||npcWaitingHint[1])+'在这里，等着听事情的经过。';
  const npcWorkHint=/^(.+?) is here and has work for you\.$/.exec(text);if(npcWorkHint)return (translateCore(npcWorkHint[1])||npcWorkHint[1])+'在这里，有活儿交给你。';
  const npcNothingHint=/^(.+?) has nothing for you right now\.$/.exec(text);if(npcNothingHint)return (translateCore(npcNothingHint[1])||npcNothingHint[1])+'现在没有活儿交给你。';
  const npcMapWorkHint=/^(.+?) has work for you: look for the ! on the map\.$/.exec(text);if(npcMapWorkHint)return (translateCore(npcMapWorkHint[1])||npcMapWorkHint[1])+'有活儿给你：在地图上寻找 ! 标记。';
  const questBackHint=/^Go back to (.+?)(?: \(the ([^()]+?) on the map\))? to hand in a quest\.$/.exec(text);if(questBackHint){const bm=(questBackHint[2]||'').trim();const bz=bm?(/^\d+$/.test(bm)?'（地图上的 '+bm+' 号标记）':'（地图上的标记）'):'';return '回到'+(translateCore(questBackHint[1])||questBackHint[1])+'那里'+bz+'交付任务。';}
  function rewardPart(p){const e=/^([\d,]+) experience$/.exec(p);if(e)return e[1]+' 点经验';const g=/^([\d,]+) gold$/.exec(p);if(g)return g[1]+' 金币';const c=/^(\d+) (.+)$/.exec(p);if(c)return c[1]+' '+(translateCore(c[2])||c[2]);return translateCore(p)||p;}
  const receiveMsg=/^You receive (.+?)(?:\.)?$/.exec(text);if(receiveMsg){const parts=receiveMsg[1].split(' · ').flatMap(x=>x.split(', ')).flatMap(x=>x.split(' and ')).map(rewardPart);return '你获得了 '+parts.map((x,i)=>i===0?x:(i===parts.length-1?'与 ':'、')+x).join('')+'。';}
  const consumeMsg=/^You consume (?:the )?(.+) and recover (\d+) health\.$/.exec(text);if(consumeMsg)return '你吃下了'+(translateCore(consumeMsg[1])||consumeMsg[1])+'，恢复了 '+consumeMsg[2]+' 点生命值。';
  const stillFullMsg=/^You(?:'|’)re still full \(([\d.]+)s\)\.$/.exec(text);if(stillFullMsg)return '你还很饱（还需 '+stillFullMsg[1]+' 秒）。';
  const alreadyFineSaveMsg=/^You(?:'re|’re| are) already in fine shape\. Save the (.+) for later\.$/.exec(text);if(alreadyFineSaveMsg)return '你的状态已经很好。把'+(translateCore(alreadyFineSaveMsg[1])||alreadyFineSaveMsg[1])+'留到以后吧。';
  const alreadyFineMsg=/^You(?:'re|’re| are) already in fine shape\.$/.exec(text);if(alreadyFineMsg)return '你的状态已经很好。';
  const buyMsg=/^You buy (.+?) for (\d+) gold\.$/.exec(text);if(buyMsg)return '你购买了'+(translateCore(buyMsg[1])||buyMsg[1])+'，花费 '+buyMsg[2]+' 金币。';
  const sellMsg=/^You sell (.+?) for (\d+) gold\.$/.exec(text);if(sellMsg)return '你卖出了'+(translateCore(sellMsg[1])||sellMsg[1])+'，获得 '+sellMsg[2]+' 金币。';
  const gatherVerbZh={mining:'开采',chopping:'砍伐',cutting:'砍伐',digging:'挖掘',gathering:'采集',picking:'采集',harvesting:'采集'};
  const startGatherMsg=/^You start (mining|chopping|cutting|digging|gathering|picking|harvesting) (.+)\.$/.exec(text);if(startGatherMsg){const t=startGatherMsg[2].replace(/^the /,'');return '你开始'+gatherVerbZh[startGatherMsg[1]]+(translateCore(t)||t)+'。';}
  const stopGatherMsg=/^You stop (mining|chopping|cutting|digging|gathering|picking|harvesting) (.+)\.$/.exec(text);if(stopGatherMsg){const t=stopGatherMsg[2].replace(/^the /,'');return '你停止了'+gatherVerbZh[stopGatherMsg[1]]+(translateCore(t)||t)+'。';}
  const getGatherMsg=/^You get (\d+) (.+)\. \(\+(\d+) (.+) XP\)$/.exec(text);if(getGatherMsg)return '你获得了 '+getGatherMsg[1]+' '+(translateCore(getGatherMsg[2])||getGatherMsg[2])+'（+'+getGatherMsg[3]+' '+(translateCore(getGatherMsg[4])||getGatherMsg[4])+'经验）。';
  const getPlainMsg=/^You get (\d+) (.+)\.$/.exec(text);if(getPlainMsg)return '你获得了 '+getPlainMsg[1]+' '+(translateCore(getPlainMsg[2])||getPlainMsg[2])+'。';
  const profXpGainMsg=/^([A-Za-z][A-Za-z' -]*) XP ([+-]\d+)$/.exec(text);if(profXpGainMsg){const pz=translateCore(profXpGainMsg[1]);if(pz)return pz+' 经验 '+profXpGainMsg[2];}
  const profXpLabelMsg=/^([A-Za-z][A-Za-z' -]*) XP$/.exec(text);if(profXpLabelMsg){const pz=translateCore(profXpLabelMsg[1]);if(pz)return pz+' 经验';}
  function titleWords(s){return (s||'').replace(/\b[a-z]/g,c=>c.toUpperCase());}
  function nodeNameZh(s){return translateCore(s)||translateCore(titleWords(s))||s;}
  const fightInterruptMsg=/^The fight interrupts your (.+) work\.$/.exec(text);if(fightInterruptMsg)return '战斗打断了你的'+nodeNameZh(fightInterruptMsg[1])+'采集工作。';
  const goBackNodeMsg=/^You go back to (?:the )?(.+)\.$/.exec(text);if(goBackNodeMsg)return '你回到了'+nodeNameZh(goBackNodeMsg[1])+'。';
  const craftStartMsg=/^You start (?:making|crafting|cooking|smelting|smithing|sewing|tanning|weaving|brewing|mixing|building|working on) (.+)\.$/.exec(text);if(craftStartMsg)return '你开始制作'+(translateCore(craftStartMsg[1])||craftStartMsg[1])+'。';
  const craftMakeMsg=/^You (?:make|craft|create) (\d+) (.+)\. \(\+(\d+) (.+) XP\)$/.exec(text);if(craftMakeMsg)return '你制作了 '+craftMakeMsg[1]+' '+(translateCore(craftMakeMsg[2])||craftMakeMsg[2])+'（+'+craftMakeMsg[3]+' '+(translateCore(craftMakeMsg[4])||craftMakeMsg[4])+'经验）。';
  const craftPlainMsg=/^You (?:make|craft|create) (.+)\.$/.exec(text);if(craftPlainMsg)return '你制作了'+(translateCore(craftPlainMsg[1])||craftPlainMsg[1])+'。';
  const needSkillMsg=/^You need (.+) (\d+) to work this\.$/.exec(text);if(needSkillMsg)return '你需要'+(translateCore(needSkillMsg[1])||needSkillMsg[1])+' '+needSkillMsg[2]+' 才能进行这项工作。';
  const needsLevelMsg=/^Needs (.+) (\d+)$/.exec(text);if(needsLevelMsg)return '需要'+(translateCore(needsLevelMsg[1])||needsLevelMsg[1])+' '+needsLevelMsg[2];
  const nodeTitleMsg=/^(.+): gives (.+)\. Click to gather\.$/.exec(text);if(nodeTitleMsg)return (translateCore(nodeTitleMsg[1])||nodeTitleMsg[1])+'：产出'+(translateCore(nodeTitleMsg[2])||nodeTitleMsg[2])+'。点击采集。';
  const craftXpMsg=/^(\d+)\/(\d+) XP$/.exec(text);if(craftXpMsg)return craftXpMsg[1]+'/'+craftXpMsg[2]+' 经验';
  const progressMatMsg=/^(\d+)\/(\d+) ([A-Za-z][A-Za-z' -]*)$/.exec(text);if(progressMatMsg){const item=translateCore(progressMatMsg[3]);if(item)return progressMatMsg[1]+'/'+progressMatMsg[2]+' '+item;}
  const stackMsg=/^(.+) ×(\d+)$/.exec(text);if(stackMsg){const item=stackMsg[1]==='All'?'全部':translateCore(stackMsg[1]);if(item)return item+' ×'+stackMsg[2];}
  const stackLowerMsg=/^(.+) x(\d+)$/.exec(text);if(stackLowerMsg){const item=translateCore(stackLowerMsg[1]);if(item)return item+' ×'+stackLowerMsg[2];}
  const canMakeMsg=/^Can make (\d+)$/.exec(text);if(canMakeMsg)return '可制作 '+canMakeMsg[1];
  const nameColonMsg=/^(.+?):$/.exec(text);if(nameColonMsg){const cn=translateCore(nameColonMsg[1]);if(cn)return cn+'：';}
  const labeledTipMsg=/^([^:]{1,50}): (.+)$/.exec(text);if(labeledTipMsg){const l=translateCore(labeledTipMsg[1]);const b=translateCore(labeledTipMsg[2]);if(l&&b)return l+'：'+b;}
  const abandonConfirm=/^Abandon (.+?)\? Its progress is lost\.$/.exec(text);if(abandonConfirm)return '要放弃任务“'+(translateCore(abandonConfirm[1])||abandonConfirm[1])+'”吗？已取得的进度将会丢失。';
  const deleteConfirm=/^Delete (.+?)\? This cannot be undone\.$/.exec(text);if(deleteConfirm)return '要删除角色“'+deleteConfirm[1]+'”吗？此操作无法撤销。';
  for(const r of R){if(r.re.test(text)){const o=text.replace(r.re,r.replace);if(o&&o!==text)return o;}}
  const parts=text.split(', ');if(parts.length>1){const q=parts.map(qty);if(q.every(Boolean))return q.join('，');const t=parts.map(p=>translateCore(p));if(t.every(Boolean))return t.join('、');}
  const q=qty(text);if(q)return q;
  if(text.includes(' · ')){const o=text.split(' · ').map(p=>translateCore(p));if(o.every(Boolean))return o.join(' · ');}
  if(text.startsWith('· ')){const i=translateCore(text.slice(2));if(i)return '· '+i;}
  if(text[0]==='('&&text.endsWith(')')){const i=translateCore(text.slice(1,-1));if(i)return '（'+i+'）';}
  const a=/^After (.+)$/.exec(text);if(a){const z=translateCore(a[1]);if(z)return '在「'+z+'」之后';}
  const pm=/^(from|in) (.+)$/.exec(text);if(pm){const z=translateCore(pm[2]);if(z)return (pm[1]==='from'?'来自':'在')+z;}
  const gm=/^Starting gear for (.+)$/.exec(text);if(gm){const z=translateCore(gm[1])||gm[1];return '初始装备：'+z;}
  const am=/^(Bring|Slay|Talk to|Collect|Gather|Find|Use) (.+)$/.exec(text);if(am){const q=/^(.+?)\s+(\d+)\s*\/\s*(\d+)([.!]?)$/.exec(am[2]);const z=q?translateCore(q[1]):translateCore(am[2]);if(am[1]!=='Talk to'&&!q&&!z)return null;const t=q&&z?z:(z||am[2]);const sfx=q&&z?' '+q[2]+'/'+q[3]+(q[4]==='!'?'！':q[4]==='.'?'。':''):'';if(am[1]==='Talk to')return '与'+t+'交谈'+sfx;const vs={Bring:'带来',Slay:'击杀',Collect:'收集',Gather:'采集',Find:'寻找',Use:'使用'};return vs[am[1]]+t+sfx;}
  const pr=/^([A-Za-z' ]+) (\d+)$/.exec(text);if(pr){const z=directPart(pr[1]);if(z)return z+' '+pr[2];}
  return null;
}
const keepRegex=/^(Discord|Wayfareradte|Wayfinder[a-f0-9]+|<ACE>|Gityx|Gyrthadyn|GyrthFerguson|GyrthMayge|GyrthPriyst|GyrthSassyn|GyrthSpyryt|GyrthWarryor|Pain|Samoura|Templar|TestAssassin|TestPaladin|TestPriest|Ctrl\+.*|Num\d+|PgDn|PgUp|Enter|Shift\+.*|Wayfareradte says, "help")$/;
function isKeep(s,entry){
  if(keepRegex.test(s))return true;
  if((entry.sources||[]).some(x=>x==='changelog'))return false;
  if((entry.sources||[]).every(x=>x==='play-ranks'))return true;
  if((entry.sources||[]).every(x=>x==='play-keys'))return true;
  return false;
}
// 1) Leaf-string runtime coverage
const leftover=[]; let engineCovered=0, structuredChangelog=0, intentionalKeeps=0;
for(const s of inv.strings||[]){if(translateCore(s.en)!==null){engineCovered++;continue;}const sources=s.sources||[];if(sources.length&&sources.every(x=>x==='changelog')){structuredChangelog++;continue;}if(isKeep(s.en,s)){intentionalKeeps++;continue;}leftover.push({en:s.en,sources});}
const attrLeft=[];let attrCovered=0,attrKept=0;
for(const a of inv.attributes||[]){if(translateCore(a.en)!==null){attrCovered++;continue;}if(keepRegex.test(a.en)||(a.sources||[]).every(x=>x==='play-ranks'||x==='play-keys'))attrKept++;else attrLeft.push({en:a.en,sources:a.sources});}
const totalStrings=(inv.strings||[]).length;
const effectiveCovered=totalStrings-leftover.length;
const coverage={totalStrings,engineCovered,structuredChangelog,intentionalKeeps,effectiveCovered,uncovered:leftover.length,effectivePercent:+(100*effectiveCovered/totalStrings).toFixed(2),attributes:{total:(inv.attributes||[]).length,engineCovered:attrCovered,intentionalKeeps:attrKept,uncovered:attrLeft.length},leftover:leftover.slice(0,100),attributeLeftover:attrLeft};
// 2) Structured content domains
const domains={};
function chkList(arr){return {total:arr.length,covered:arr.filter(Boolean).length};}
const itemChecks=[];let itemFields={name:0,subtitle:0,description:0};
for(const it of items){for(const f of ['name','subtitle','description']){if(f==='description'&&!it[f])continue;itemFields[f]++;if(translateCore(it[f])===null&&!cjk(T[it[f]]))itemChecks.push({slug:it.slug,field:f,en:it[f]});}}
domains.items={total:items.length,name:items.filter(x=>!!T[x.name]).length,subtitle:items.filter(x=>!!T[x.subtitle]).length,description:items.filter(x=>!x.description||!!T[x.description]).length,missing:itemChecks.slice(0,50)};
domains.quests={total:quests.length,names:quests.filter(q=>!!T[q.name]).length,descriptions:quests.filter(q=>!!T[q.description]).length,givers:quests.filter(q=>!!T[q.giver]).length,places:quests.filter(q=>!!T[q.place]).length,asksTotal:quests.reduce((n,q)=>n+q.asks.length,0),asksCovered:quests.reduce((n,q)=>n+q.asks.filter(x=>translateCore(x)!==null||T[x]).length,0),rewardsTotal:quests.reduce((n,q)=>n+q.rewards.length,0),rewardsCovered:quests.reduce((n,q)=>n+q.rewards.filter(x=>translateCore(x)!==null||T[x]).length,0)};
const recFields=['name','needsRaw','takesRaw','makesRaw'];const recMissing=[];
for(const r of recipes)for(const f of recFields)if(translateCore(r[f])===null)recMissing.push({id:r.id,field:f,en:r[f]});
domains.recipes={total:recipes.length,fieldsTotal:recipes.length*recFields.length,fieldsCovered:recipes.length*recFields.length-recMissing.length,missing:recMissing.slice(0,30)};
// Changelog pack structural validation
let blocks=0,listItems=0,paragraphs=0,logMissing=[];
const taskEntries=[...read('work/translation-tasks/changelog-a.input.json').entries,...read('work/translation-tasks/changelog-b.input.json').entries,...read('work/translation-tasks/changelog-c.input.json').entries];
for(const l of logs){const target=pack.find(x=>x.index===l.index);const srcEntry=taskEntries.find(x=>x.index===l.index);if(!target||!cjk(target.title)){logMissing.push({index:l.index,reason:'missing title'});continue;}if(!srcEntry||!Array.isArray(target.blocks)||target.blocks.length!==srcEntry.blocks.length){logMissing.push({index:l.index,reason:'block count'});continue;}for(let i=0;i<srcEntry.blocks.length;i++){blocks++;const sb=srcEntry.blocks[i],tb=target.blocks[i];if(sb.type==='ul'){if(tb.type!=='ul'||tb.items.length!==sb.items.length||tb.items.some(x=>!cjk(x)))logMissing.push({index:l.index,block:i,reason:'ul'});listItems+=sb.items.length;}else{paragraphs++;if(tb.type!=='p'||!cjk(tb.text))logMissing.push({index:l.index,block:i,reason:'p'});}}}
domains.changelog={entries:logs.length,translatedEntries:pack.filter(x=>cjk(x.title)&&x.blocks?.length).length,titles:pack.filter(x=>cjk(x.title)).length,blocks,paragraphs,listItems,missing:logMissing.slice(0,20)};
// Cards: every input either translated with CJK or explicitly kept
const ct=cardsOut.translations||{},ck=cardsOut.kept||[];const cardMissing=(cardsIn.strings||[]).filter(en=>!(Object.hasOwn(ct,en)&&cjk(ct[en]))&&!ck.includes(en));
domains.cards={total:(cardsIn.strings||[]).length,translated:Object.keys(ct).length,kept:ck.length,covered:(cardsIn.strings||[]).length-cardMissing.length,missing:cardMissing.slice(0,30)};
// Dynamic registration/login validation messages captured from the live form
const valInput=[...(validation.register||[]),...(validation.login||[]),...(validation.buttonStates||[])]; const valMissing=valInput.filter(en=>translateCore(en)===null);
domains.validationMessages={total:valInput.length,covered:valInput.length-valMissing.length,missing:valMissing};
// Captured dynamic game-log messages and representative template variants
const gameLogInput=[...(gameLogs.captured||[]),...(gameLogs.derivedExamples||[])]; const gameLogMissing=gameLogInput.filter(en=>translateCore(en)===null);
domains.gameLogMessages={total:gameLogInput.length,covered:gameLogInput.length-gameLogMissing.length,missing:gameLogMissing};
// Overall semantic units
const units={uiStrings:{total:totalStrings,covered:effectiveCovered},uiAttributes:{total:coverage.attributes.total,covered:coverage.attributes.total-attrLeft.length},items:{total:itemFields.name+itemFields.subtitle+itemFields.description,covered:(itemFields.name+itemFields.subtitle+itemFields.description)-itemChecks.length},quests:{total:quests.length*4+domains.quests.asksTotal+domains.quests.rewardsTotal,covered:domains.quests.names+domains.quests.descriptions+domains.quests.givers+domains.quests.places+domains.quests.asksCovered+domains.quests.rewardsCovered},recipes:{total:domains.recipes.fieldsTotal,covered:domains.recipes.fieldsCovered},changelog:{total:logs.length+blocks,covered:(logs.length-logs.filter(l=>!pack.some(x=>x.index===l.index)).length)+blocks-logMissing.length},cards:{total:domains.cards.total,covered:domains.cards.covered},validationMessages:{total:domains.validationMessages.total,covered:domains.validationMessages.covered},gameLogMessages:{total:domains.gameLogMessages.total,covered:domains.gameLogMessages.covered}};
let totalUnits=0,coveredUnits=0;for(const v of Object.values(units)){totalUnits+=v.total;coveredUnits+=v.covered;}
const ok=leftover.length===0&&attrLeft.length===0&&itemChecks.length===0&&recMissing.length===0&&logMissing.length===0&&cardMissing.length===0&&valMissing.length===0&&gameLogMissing.length===0&&coveredUnits===totalUnits;
const result={generatedAt:new Date().toISOString(),ok,coverage,domains,units,overall:{totalUnits,coveredUnits,percent:+(100*coveredUnits/totalUnits).toFixed(2)}};
fs.writeFileSync('extract/coverage-final.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({ok,overall:result.overall,coverage:{...coverage,leftover:coverage.leftover.slice(0,10),attributeLeftover:coverage.attributeLeftover.slice(0,80)},domains:{items:{name:domains.items.name,subtitle:domains.items.subtitle,description:domains.items.description,missing:domains.items.missing.length},quests:{...domains.quests},recipes:{total:domains.recipes.total,fieldsCovered:domains.recipes.fieldsCovered,fieldsTotal:domains.recipes.fieldsTotal,missing:domains.recipes.missing.slice(0,5)},changelog:domains.changelog,cards:domains.cards,validationMessages:domains.validationMessages,gameLogMessages:domains.gameLogMessages}},null,2));
if(!ok)process.exitCode=2;
