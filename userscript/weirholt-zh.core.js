(function () {
  'use strict';

  // Compiled from locales/zh-CN.json by scripts/build-userscript.mjs. Do not hand-edit the userscript.
  const LOCALE = __LOCALE_JSON__;
  const TRANSLATIONS = LOCALE.translations || {};
  const RULES = (LOCALE.patterns || []).map(function (p) {
    return { id: p.id, re: new RegExp(p.regex, 'iu'), replace: p.replace };
  });
  const CHANGELOG = LOCALE.changelog || [];
  const CHANGELOG_BY_KEY = new Map();
  for (let ci = 0; ci < CHANGELOG.length; ci++) {
    const ce = CHANGELOG[ci];
    if (ce && ce.date && ce.titleOriginal) CHANGELOG_BY_KEY.set(ce.date + '|' + ce.titleOriginal, ce);
  }
  const WATCHED_ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'label', 'aria-valuetext'];
  const SKIP_SELECTOR = 'script,style,noscript,template,title,code,pre,svg,math,textarea,[data-wh-zh-ignore]';
  const STORE_PREFIX = 'weirholt_zh_';
  const hasOwn = Object.prototype.hasOwnProperty;

  function gmGet(key, fallback) {
    try {
      if (typeof globalThis.GM_getValue === 'function') {
        const v = globalThis.GM_getValue(STORE_PREFIX + key, fallback);
        if (v && typeof v.then === 'function') return fallback;
        if (typeof v === 'boolean') return v;
        if (v === 'true') return true;
        if (v === 'false') return false;
        return v;
      }
      const raw = window.localStorage.getItem(STORE_PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function gmSet(key, value) {
    try {
      if (typeof globalThis.GM_setValue === 'function') {
        const r = globalThis.GM_setValue(STORE_PREFIX + key, value);
        if (r && typeof r.catch === 'function') r.catch(function () {});
      }
    } catch (e) {}
    try { window.localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value)); } catch (e) {}
  }

  let enabled = gmGet('enabled', true) !== false;
  const textStates = new Map();
  const attrStates = new Map();
  const changelogStates = new Map();
  const richStates = new Map();
  let titleState = null;
  let originalLang = '';
  const stats = { textHits: 0, attributeHits: 0, scans: 0, changelogHits: 0 };

  function normalizeSpace(s) {
    return (s || '').replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g, '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function translateCore(text) {
    if (!text) return null;
    if (hasOwn.call(TRANSLATIONS, text)) {
      const direct = TRANSLATIONS[text];
      if (typeof direct === 'string' && direct && direct !== text) return direct;
    }
    const lowerKey = text.toLowerCase();
    if (lowerKey !== text && hasOwn.call(TRANSLATIONS, lowerKey)) {
      const lowerDirect = TRANSLATIONS[lowerKey];
      if (typeof lowerDirect === 'string' && lowerDirect && lowerDirect !== lowerKey) return lowerDirect;
    }
    const upperKey = text.toUpperCase();
    if (upperKey !== text && hasOwn.call(TRANSLATIONS, upperKey)) {
      const upperDirect = TRANSLATIONS[upperKey];
      if (typeof upperDirect === 'string' && upperDirect && upperDirect !== upperKey) return upperDirect;
    }
    const titleKey = text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    if (titleKey !== text && titleKey !== lowerKey && titleKey !== upperKey && hasOwn.call(TRANSLATIONS, titleKey)) {
      const titleDirect = TRANSLATIONS[titleKey];
      if (typeof titleDirect === 'string' && titleDirect && titleDirect !== titleKey) return titleDirect;
    }
    if (text.length > 2 && text.charAt(0) === '"' && text.charAt(text.length - 1) === '"') {
      const quoted = translateCore(text.slice(1, -1));
      if (quoted) return '“' + quoted + '”';
    }
    const online = /^(.+) · (\d+) adventurers? online$/.exec(text);
    if (online) {
      const place = translateCore(online[1]);
      if (place) return place + ' · ' + online[2] + ' 名冒险者在线';
    }
    const classAlt = 'Warrior|Mage|Priest|Dikles|Assassin|Spiritmancer|Paladin';
    const levelClassLoc = new RegExp('^Level (\\d+) (' + classAlt + ') · (.+)$').exec(text);
    if (levelClassLoc) {
      const cls = translateCore(levelClassLoc[2]) || levelClassLoc[2];
      const loc = translateCore(levelClassLoc[3]) || levelClassLoc[3];
      return levelClassLoc[1] + ' 级 ' + cls + ' · ' + loc;
    }
    const levelClassOnly = new RegExp('^Level (\\d+) (' + classAlt + ')$').exec(text);
    if (levelClassOnly) {
      const cls = translateCore(levelClassOnly[2]) || levelClassOnly[2];
      return levelClassOnly[1] + ' 级 ' + cls;
    }
    const optionLevelClass = new RegExp('^(.+?) \\(lv (\\d+) (' + classAlt + ')\\)$', 'i').exec(text);
    if (optionLevelClass) {
      const cls = translateCore(optionLevelClass[3]) || optionLevelClass[3];
      return optionLevelClass[1] + '（' + optionLevelClass[2] + ' 级 ' + cls + '）';
    }
    const itemStackOption = /^(.+?) \((?:×|[xX])(\d+)\)$/.exec(text);
    if (itemStackOption) {
      const item = translateCore(itemStackOption[1]) || itemStackOption[1];
      return item + '（×' + itemStackOption[2] + '）';
    }
    const questCountDone = /^(\d+) quests? · (.+) has completed (\d+)\.$/.exec(text);
    if (questCountDone) return '共 ' + questCountDone[1] + ' 个任务，' + questCountDone[2] + ' 已完成 ' + questCountDone[3] + ' 个。';
    const questCountNone = /^(\d+) quests?(?: ·)? (.+) hasn['’]t completed(?: any)? yet\.$/.exec(text);
    if (questCountNone) return '共 ' + questCountNone[1] + ' 个任务，' + questCountNone[2] + ' 尚未完成任何任务。';
    const questCountAllDone = /^(\d+) quests? (.+) has completed\.$/.exec(text);
    if (questCountAllDone) return '共 ' + questCountAllDone[1] + ' 个任务，' + questCountAllDone[2] + ' 已完成。';
    const questCountLead = /^(\d+) quests?(?: ·)?$/.exec(text);
    if (questCountLead) return '共 ' + questCountLead[1] + ' 个任务，';
    const questCountHasDone = /^has completed (\d+)\.$/.exec(text);
    if (questCountHasDone) return '已完成 ' + questCountHasDone[1] + ' 个。';
    const questCountHasAll = /^has completed\.$/.exec(text);
    if (questCountHasAll) return '已完成。';
    const questCountHasNone = /^hasn['’]t completed(?: any)? yet\.$/.exec(text);
    if (questCountHasNone) return '尚未完成任何任务。';
    const itemEquipCount = /^(\d+) items? (.+) can equip\.$/.exec(text);
    if (itemEquipCount) return '共 ' + itemEquipCount[1] + ' 件物品，' + itemEquipCount[2] + ' 可装备。';
    const itemCountLead = /^(\d+) items?$/.exec(text);
    if (itemCountLead) return '共 ' + itemCountLead[1] + ' 件物品，';
    const canEquipTail = /^can equip\.$/.exec(text);
    if (canEquipTail) return '可装备。';
    const targetHudMsg = /^Target: (.+?)(?: \(([^()]+)\))?$/.exec(text);
    if (targetHudMsg) {
      const targetName = translateCore(targetHudMsg[1]) || targetHudMsg[1];
      if (targetHudMsg[2]) return '目标：' + targetName + '（' + (translateCore(targetHudMsg[2]) || targetHudMsg[2]) + '）';
      return '目标：' + targetName;
    }
    const levelMatchTitle = /^Level (\d+) \(([^()]+)\)$/.exec(text);
    if (levelMatchTitle) return '等级 ' + levelMatchTitle[1] + '（' + (translateCore(levelMatchTitle[2]) || levelMatchTitle[2]) + '）';
    const healthAria = /^(\d+) of (\d+) health$/.exec(text);
    if (healthAria) return '生命 ' + healthAria[1] + '/' + healthAria[2];
    const ctrlAlias = /^Ctrl\+(\d+) or Ctrl\+Num(\d+)$/.exec(text);
    if (ctrlAlias) return 'Ctrl+' + ctrlAlias[1] + ' 或 Ctrl+Num' + ctrlAlias[2];
    const creatureNoTarget = /^(\d+) creatures? here, no target yet\.$/.exec(text);
    if (creatureNoTarget) return '这里有 ' + creatureNoTarget[1] + ' 只生物，尚未选择目标。';
    const examineCreatureMsg = /^An? (.+?) \(level (\d+)\)\. (.+)$/.exec(text);
    if (examineCreatureMsg) {
      const examineDesc = translateCore(examineCreatureMsg[3]);
      if (examineDesc) return (translateCore(examineCreatureMsg[1]) || examineCreatureMsg[1]) + '（' + examineCreatureMsg[2] + ' 级）。' + examineDesc;
    }
    const wearMsg = /^You (wear|remove) the (.+)\.$/.exec(text);
    if (wearMsg) return '你' + (wearMsg[1] === 'wear' ? '穿上了' : '卸下了') + (translateCore(wearMsg[2]) || wearMsg[2]) + '。';
    const wornSlotMsg = /^worn in your (main hand|off hand|head|chest|hands|legs|feet|ring|weapon|offhand)$/i.exec(text);
    if (wornSlotMsg) {
      const wornSlotZh = { 'main hand': '主手', 'off hand': '副手', offhand: '副手', head: '头部', chest: '胸部', hands: '手部', legs: '腿部', feet: '脚部', ring: '戒指', weapon: '武器' };
      return '装备在' + wornSlotZh[wornSlotMsg[1].toLowerCase()];
    }
    const nothingSlotMsg = /^Nothing worn in your (.+) slot$/.exec(text);
    if (nothingSlotMsg) {
      const nothingSlotZh = { 'main hand': '主手', 'off hand': '副手', offhand: '副手', head: '头部', chest: '胸部', hands: '手部', legs: '腿部', feet: '脚部', ring: '戒指', weapon: '武器' };
      const nothingSlotKey = nothingSlotMsg[1].toLowerCase();
      if (nothingSlotZh[nothingSlotKey]) return nothingSlotZh[nothingSlotKey] + '装备栏为空';
    }
    const classOnlyMsg = /^(.+?) only$/i.exec(text);
    if (classOnlyMsg) {
      const classOnlyZh = { warrior: '战士', warriors: '战士', mage: '法师', mages: '法师', priest: '牧师', priests: '牧师', dikles: '枯荣师', assassin: '刺客', assassins: '刺客', spiritmancer: '通灵师', spiritmancers: '通灵师', paladin: '圣骑士', paladins: '圣骑士' };
      const restricted = classOnlyMsg[1].split(/,? and |, /).map(function (x) { return classOnlyZh[x.toLowerCase()]; });
      if (restricted.every(Boolean)) return '仅限' + restricted.join('和');
    }
    const meterRowTitle = /^(.+): ([\d.,]+) \(([\d.]+) per second\)$/.exec(text);
    if (meterRowTitle) return meterRowTitle[1] + '：' + meterRowTitle[2] + '（每秒 ' + meterRowTitle[3] + '）';
    const ruleTitleMsg = /^Rule (\d+): what to cast$/.exec(text);
    if (ruleTitleMsg) return '规则 ' + ruleTitleMsg[1] + '：施放什么';
    const moveRuleUpMsg = /^Move rule (\d+) up$/.exec(text);
    if (moveRuleUpMsg) return '将规则 ' + moveRuleUpMsg[1] + ' 上移';
    const moveRuleDownMsg = /^Move rule (\d+) down$/.exec(text);
    if (moveRuleDownMsg) return '将规则 ' + moveRuleDownMsg[1] + ' 下移';
    const removeRuleAriaMsg = /^Remove rule (\d+)$/.exec(text);
    if (removeRuleAriaMsg) return '移除规则 ' + removeRuleAriaMsg[1];
    const rankMsg = /^(.+) is now rank (\d+)!$/.exec(text);
    if (rankMsg) {
      const ability = translateCore(rankMsg[1]) || rankMsg[1];
      return ability + '已升至第 ' + rankMsg[2] + ' 阶！';
    }
    const statRise = /^Your (Strength|Constitution|Agility|Intelligence|Wisdom|Charisma) rises by (\d+)\.$/.exec(text);
    if (statRise) {
      const stat = translateCore(statRise[1]) || statRise[1];
      return '你的' + stat + '提升了 ' + statRise[2] + ' 点。';
    }
    const proficiencyRise = /^Your (.+) proficiency rises to (\d+) \(([+-]?\d+(?:\.\d+)?%)\)\.$/.exec(text);
    if (proficiencyRise) {
      const prof = translateCore(proficiencyRise[1]) || proficiencyRise[1];
      return '你的' + prof + '熟练度提升至 ' + proficiencyRise[2] + '（' + proficiencyRise[3] + '）。';
    }
    const standingMsg = /^(.+) is standing here\.$/.exec(text);
    if (standingMsg) return standingMsg[1] + ' 站在这里。';
    const dirZh = { north: '北边', south: '南边', east: '东边', west: '西边', up: '上方', down: '下方' };
    const mobZh = (s) => translateCore(s) || translateCore('The ' + s) || s;
    const returnInMsg = /^Returning in (\d+)(?: seconds?)?$/.exec(text);
    if (returnInMsg) return returnInMsg[1] + ' 秒后返回';
    const playerSlainMsg = /^You have been slain by (?:the )?(.+?)!$/.exec(text);
    if (playerSlainMsg) return '你被' + mobZh(playerSlainMsg[1]) + '杀死了！';
    const darknessMsg = /^Darkness takes you\. You are dragged down to (.+?)(?:\.\.\.|…)$/.exec(text);
    if (darknessMsg) return '黑暗将你吞没。你被拖入了' + (translateCore(darknessMsg[1]) || darknessMsg[1]) + '……';
    const returnLivingSecMsg = /^You will return to the land of the living in (\d+) seconds?\.$/.exec(text);
    if (returnLivingSecMsg) return '你将在 ' + returnLivingSecMsg[1] + ' 秒后重返生者的世界。';
    const returnLivingPlaceMsg = /^You will return to the living in (.+)\.$/.exec(text);
    if (returnLivingPlaceMsg) return '你将在' + (translateCore(returnLivingPlaceMsg[1]) || returnLivingPlaceMsg[1]) + '重返生者之间。';
    const furtherThisWayMsg = /^(.+) \(further this way\)$/.exec(text);
    if (furtherThisWayMsg) return (translateCore(furtherThisWayMsg[1]) || furtherThisWayMsg[1]) + '（沿此方向前往）';
    const handInMsg = /^(Done: )?Hand in to ([^(]+?)(?: \((.+)\))?([.!]?)$/i.exec(text);
    if (handInMsg) {
      const npc = translateCore(handInMsg[2]) || handInMsg[2];
      const place = handInMsg[3] ? '（' + (translateCore(handInMsg[3]) || handInMsg[3]) + '）' : '';
      return (handInMsg[1] ? '已完成：交给' : '交给') + npc + place + (handInMsg[4] ? '。' : '');
    }
    const sayMsg = /^(.+?) says, "(.*)"$/.exec(text);
    if (sayMsg) {
      const said = translateCore(sayMsg[2]) || sayMsg[2];
      const speaker = translateCore(sayMsg[1]) || sayMsg[1];
      return speaker + ' 说：“' + said + '”';
    }
    const colonQuoteMsg = /^(.+?): "(.*)"$/.exec(text);
    if (colonQuoteMsg) {
      const cqSpeaker = translateCore(colonQuoteMsg[1]) || colonQuoteMsg[1];
      const cqQuoted = translateCore('"' + colonQuoteMsg[2] + '"');
      if (cqQuoted || cqSpeaker !== colonQuoteMsg[1]) return cqSpeaker + '：' + (cqQuoted || '"' + colonQuoteMsg[2] + '"');
    }
    const broadcastMsg = /^\[Broadcast\] (.+?): (.*)$/.exec(text);
    if (broadcastMsg) {
      const said = translateCore(broadcastMsg[2]) || broadcastMsg[2];
      return '[广播] ' + broadcastMsg[1] + '：' + said;
    }
    const arriveMsg = /^(.+?) arrives from the (north|south|east|west)\.$/.exec(text);
    if (arriveMsg) return arriveMsg[1] + ' 从' + dirZh[arriveMsg[2]] + '走来。';
    const chargeInMsg = /^(?:A|An|The) (.+?) charges in from the (north|south|east|west|up|down)!$/.exec(text);
    if (chargeInMsg) return mobZh(chargeInMsg[1]) + '从' + dirZh[chargeInMsg[2]] + '冲了进来！';
    const caughtUpMsg = /^You(?:['’]re| are) caught up in the fight! You can move again in ([\d.]+)s\.$/.exec(text);
    if (caughtUpMsg) return '你被卷入了战斗！' + caughtUpMsg[1] + ' 秒后才能再次移动。';
    const moveAgainMsg = /^You can move again in ([\d.]+)s\.$/.exec(text);
    if (moveAgainMsg) return moveAgainMsg[1] + ' 秒后才能再次移动。';
    const caughtFightMsg = /^You(?:['’]re| are) caught up in the fight!$/.exec(text);
    if (caughtFightMsg) return '你被卷入了战斗！';
    const wanderInA = /^A (.+) wanders in from the (north|south|east|west)\.$/.exec(text);
    if (wanderInA) return mobZh(wanderInA[1]) + '从' + dirZh[wanderInA[2]] + '游荡进来。';
    const wanderOff = /^(?:The |A |An )?(.+) wanders off to the (north|south|east|west)\.$/.exec(text);
    if (wanderOff) return mobZh(wanderOff[1]) + '向' + dirZh[wanderOff[2]] + '游荡而去。';
    const hereA = /^A (.+) is here\.(×\d+)?$/.exec(text);
    if (hereA) return mobZh(hereA[1]) + ' 在这里。' + (hereA[2] || '');
    const hereTitledMsg = /^(.+?), (.+?), is here\.$/.exec(text);
    if (hereTitledMsg) {
      const hereName = translateCore(hereTitledMsg[1]);
      const hereTitle = translateCore(hereTitledMsg[2]);
      if (hereName && hereTitle) return hereName + '（' + hereTitle + '）在这里。';
    }
    const hereGeneric = /^(.+) is here\.$/.exec(text);
    if (hereGeneric) return mobZh(hereGeneric[1]) + ' 在这里。';
    const targetMsg = /^You are now targeting the (.+)\.$/.exec(text);
    if (targetMsg) return '你现在的目标是' + mobZh(targetMsg[1]) + '。';
    const alreadyMsg = /^You are already attacking the (.+)!$/.exec(text);
    if (alreadyMsg) return '你已经在攻击' + mobZh(alreadyMsg[1]) + '了！';
    const attackMsg = /^You attack the (.+)!$/.exec(text);
    if (attackMsg) return '你向' + mobZh(attackMsg[1]) + '发起攻击！';
    const hitMsg = /^You hit the (.+) for (\d+) damage\.$/.exec(text);
    if (hitMsg) return '你击中了' + mobZh(hitMsg[1]) + '，造成 ' + hitMsg[2] + ' 点伤害。';
    const critHitMsg = /^You critically hit the (.+) for (\d+) damage!$/.exec(text);
    if (critHitMsg) return '你暴击了' + mobZh(critHitMsg[1]) + '，造成 ' + critHitMsg[2] + ' 点伤害！';
    const missMsg = /^You miss the (.+)\.$/.exec(text);
    if (missMsg) return '你未命中' + mobZh(missMsg[1]) + '。';
    const abilityCritMsg = /^Your (.+?) critically hits the (.+?) for (\d+) damage!$/.exec(text);
    if (abilityCritMsg) {
      const critAbility = translateCore(abilityCritMsg[1]) || abilityCritMsg[1];
      return '你的' + critAbility + '暴击了' + mobZh(abilityCritMsg[2]) + '，造成 ' + abilityCritMsg[3] + ' 点伤害！';
    }
    const mobCritMsg = /^(?:The|A|An) (.+?) critically hits you for (\d+) damage([.!])$/.exec(text);
    if (mobCritMsg) return mobZh(mobCritMsg[1]) + '暴击了你，造成 ' + mobCritMsg[2] + ' 点伤害' + (mobCritMsg[3] === '!' ? '！' : '。');
    const abilityMissMsg = /^Your (.+) misses the (.+)\.$/.exec(text);
    if (abilityMissMsg) return '你的' + (translateCore(abilityMissMsg[1]) || abilityMissMsg[1]) + '未命中' + mobZh(abilityMissMsg[2]) + '。';
    const abilityHitMsg = /^Your (.+) hits the (.+) for (\d+) damage\.$/.exec(text);
    if (abilityHitMsg) {
      const ability = translateCore(abilityHitMsg[1]) || abilityHitMsg[1];
      return '你的' + ability + '击中了' + mobZh(abilityHitMsg[2]) + '，造成 ' + abilityHitMsg[3] + ' 点伤害。';
    }
    const useAbilityMsg = /^You use (.+)\.$/.exec(text);
    if (useAbilityMsg) return '你使用了' + (translateCore(useAbilityMsg[1]) || useAbilityMsg[1]) + '。';
    const mobMissMsg = /^The (.+) misses you\.$/.exec(text);
    if (mobMissMsg) return mobZh(mobMissMsg[1]) + '未命中你。';
    const stunMsg = /^The (.+) is stunned for (\d+(?:\.\d+)?)s!$/.exec(text);
    if (stunMsg) return mobZh(stunMsg[1]) + '被眩晕了 ' + stunMsg[2] + ' 秒！';
    const mobAttackMsg = /^(?:(?:The|A|An) )?(.+?) attacks you([.!])$/.exec(text);
    if (mobAttackMsg) return mobZh(mobAttackMsg[1]) + '攻击你' + (mobAttackMsg[2] === '!' ? '！' : '。');
    const mobHitMsg = /^The (.+?) (viciously )?(pecks|nips|kicks|bites) you for (\d+) damage([.!]?)$/.exec(text);
    if (mobHitMsg) {
      const verbZh = { pecks: '啄', nips: '轻咬', kicks: '踢', bites: '咬' }[mobHitMsg[3]];
      return mobZh(mobHitMsg[1]) + (mobHitMsg[2] ? '狠狠' : '') + verbZh + '你，造成 ' + mobHitMsg[4] + ' 点伤害' + (mobHitMsg[5] === '!' ? '！' : '。');
    }
    const mobHitAnyMsg = /^(?:The|A|An) (.+?) (viciously )?([a-z]+) you for (\d+) damage([.!]?)$/.exec(text);
    if (mobHitAnyMsg) {
      const anyVerbZh = { rakes: '抓挠', claws: '抓', mauls: '撕咬', gores: '顶撞', stings: '蜇刺', strikes: '击打', slams: '猛撞', smashes: '猛砸', crushes: '压打', tears: '撕扯', rends: '撕裂', savages: '撕咬', pummels: '连续猛击', tramples: '踩踏', headbutts: '头撞', slashes: '劈砍', whips: '抽打' }[mobHitAnyMsg[3]] || '攻击';
      return mobZh(mobHitAnyMsg[1]) + (mobHitAnyMsg[2] ? '狠狠' : '') + anyVerbZh + '你，造成 ' + mobHitAnyMsg[4] + ' 点伤害' + (mobHitAnyMsg[5] === '!' ? '！' : '。');
    }
    const healthMsg = /^The (.+) is in perfect health\. (It's a fair fight|It should be easy)\.$/.exec(text);
    if (healthMsg) return mobZh(healthMsg[1]) + '状态绝佳。' + (healthMsg[2] === "It's a fair fight" ? '这是一场势均力敌的战斗。' : '这应该很轻松。');
    const woundedHealthMsg = /^The (.+) (is wounded|is barely standing)\. (It's a fair fight|It should be easy)\.$/.exec(text);
    if (woundedHealthMsg) {
      const woundZh = woundedHealthMsg[2] === 'is wounded' ? '受了伤。' : '已经快站不稳了。';
      return mobZh(woundedHealthMsg[1]) + woundZh + (woundedHealthMsg[3] === "It's a fair fight" ? '这是一场势均力敌的战斗。' : '这应该很轻松。');
    }
    const appearMsg = /^(?:A|An|The) (.+?) appears\.$/.exec(text);
    if (appearMsg) return mobZh(appearMsg[1]) + '出现了。';
    const slainMsg = /^You have slain the (.+)!$/.exec(text);
    if (slainMsg) return '你击杀了' + mobZh(slainMsg[1]) + '！';
    const huntUnlockMsg = /^You have killed enough of the (.+) \((\d+) of (\d+)\): you can hunt it now\. Type \/hunt to set off\.$/.exec(text);
    if (huntUnlockMsg) {
      return '你已击杀了足够多的' + mobZh(huntUnlockMsg[1]) + '（' + huntUnlockMsg[2] + '/' + huntUnlockMsg[3] + '）：现在可以狩猎它了。输入 /hunt 出发。';
    }
    const xpMsg = /^You gain (\d+) experience\.$/.exec(text);
    if (xpMsg) return '你获得了 ' + xpMsg[1] + ' 点经验。';
    function lootPart(p) {
      const q = /^(\d+)\s+(.+)$/.exec(p);
      if (q) return q[1] + ' ' + mobZh(q[2]);
      const a = /^(?:a|an) (.+)$/.exec(p);
      if (a) return mobZh(a[1]);
      return mobZh(p);
    }
    const lootMsg = /^You loot (.+)\.$/.exec(text);
    if (lootMsg) {
      const lootParts = lootMsg[1].split(' and ').map(lootPart);
      return '你拾取了' + lootParts.map(function (x, i) { return i === 0 ? x : (/^\d/.test(x) ? '和 ' : '和') + x; }).join('') + '。';
    }
    const cardDropMsg = /^A collectible card drops: (.+)! It goes into your album \((\d+) of (\d+) cards\)\.$/.exec(text);
    if (cardDropMsg) return '一张收藏卡牌掉落：' + mobZh(cardDropMsg[1]) + '！它已收入你的图鉴（第 ' + cardDropMsg[2] + ' / ' + cardDropMsg[3] + ' 张）。';
    const needTargetMsg = /^Use (.+) on what\? Pick a target or type \/cast (.+) <target>\.$/.exec(text);
    if (needTargetMsg) return '要对谁使用' + (translateCore(needTargetMsg[1]) || needTargetMsg[1]) + '？请选择一个目标，或输入 /cast ' + needTargetMsg[2] + ' <目标>。';
    const dontSeeMsg = /^You don't see (.+) here\.$/.exec(text);
    if (dontSeeMsg) return '你在此处没看到' + mobZh(dontSeeMsg[1]) + '。';
    const levelMsg = /^You are now level (\d+)! You feel stronger\.$/.exec(text);
    if (levelMsg) return '你现在升到了 ' + levelMsg[1] + ' 级！你感觉更强壮了。';
    const exitsMsg = /^Exits: ((?:north|south|east|west|up|down)(?:, (?:north|south|east|west|up|down))*)(?:\.)?$/.exec(text);
    if (exitsMsg) {
      const exitZh = { north: '北', south: '南', east: '东', west: '西', up: '上', down: '下' };
      return '出口：' + exitsMsg[1].split(', ').map(function (d) { return exitZh[d]; }).join('、') + '。';
    }
    const onlineNoDotMsg = /^Adventurers online: (\d+)$/.exec(text);
    if (onlineNoDotMsg) return '当前在线冒险者：' + onlineNoDotMsg[1] + ' 人';
    const equipLineMsg = /^(weapon|offhand|head|chest|hands|legs|feet|ring|axe|pickaxe|shovel|hammer|saw|chisel|sickle|knife|needle|pestle) (.+)$/.exec(text);
    if (equipLineMsg) {
      const slotZh = { weapon: '武器', offhand: '副手', head: '头部', chest: '胸部', hands: '手部', legs: '腿部', feet: '脚部', ring: '戒指', axe: '斧', pickaxe: '镐', shovel: '铲', hammer: '锤', saw: '锯', chisel: '凿', sickle: '镰刀', knife: '刀', needle: '针', pestle: '杵' };
      const wornItem = equipLineMsg[2] === 'nothing' ? '无' : (translateCore(equipLineMsg[2]) || equipLineMsg[2]);
      return slotZh[equipLineMsg[1]] + '：' + wornItem;
    }
    const lackResourceMsg = /^You don't have enough (rage|mana|energy|focus) for (.+?) \(it costs (\d+)\)\.$/.exec(text);
    if (lackResourceMsg) {
      const resourceZh = { rage: '怒气', mana: '法力', energy: '能量', focus: '集中值' }[lackResourceMsg[1]];
      return '你的' + resourceZh + '不足，无法使用' + (translateCore(lackResourceMsg[2]) || lackResourceMsg[2]) + '（需要 ' + lackResourceMsg[3] + ' 点）。';
    }
    const rotationSavedMsg = /^Rotation saved: (\d+) rules?\.$/.exec(text);
    if (rotationSavedMsg) return '技能循环已保存：' + rotationSavedMsg[1] + ' 条规则。';
    const rotationSavedBareMsg = /^Rotation saved\.$/.exec(text);
    if (rotationSavedBareMsg) return '技能循环已保存。';
    const learnedAbilityMsg = /^You have learned (.+)!$/.exec(text);
    if (learnedAbilityMsg) return '你已学会' + (translateCore(learnedAbilityMsg[1]) || learnedAbilityMsg[1]) + '！';
    function abilityMetaPartZh(part) {
      if (/^instant$/i.test(part)) return '瞬发';
      const resource = /^(no|\d+) (rage|mana)$/i.exec(part);
      if (resource) return resource[1].toLowerCase() === 'no' ? '无' + (resource[2].toLowerCase() === 'rage' ? '怒气' : '法力') : resource[1] + ' ' + (resource[2].toLowerCase() === 'rage' ? '怒气' : '法力');
      const cast = /^(\d+(?:\.\d+)?)\s*(s|seconds?|m|min|minutes?) cast$/i.exec(part);
      if (cast) return '施法 ' + cast[1] + (/^(m|min|minutes?)$/i.test(cast[2]) ? ' 分钟' : ' 秒');
      const cooldown = /^(\d+(?:\.\d+)?)\s*(s|seconds?|m|min|minutes?) cooldown$/i.exec(part);
      if (cooldown) return cooldown[1] + (/^(m|min|minutes?)$/i.test(cooldown[2]) ? ' 分钟' : ' 秒') + '冷却';
      return null;
    }
    if (text.indexOf(' · ') !== -1 && /^(?:no|\d+) (?:rage|mana)$/i.test(text.split(' · ')[0])) {
      const metaOut = text.split(' · ').map(abilityMetaPartZh);
      if (metaOut.every(Boolean)) return metaOut.join(' · ');
    }
    const learnedFooterMsg = /^Learned\. (.+?)\. Rank (\d+)\/(\d+)\.$/.exec(text);
    if (learnedFooterMsg) {
      const metaParts = learnedFooterMsg[1].split(', ').map(function (part) {
        if (part === 'instant') return '瞬发';
        const resource = /^(no|\d+) (rage|mana)$/.exec(part);
        if (resource) return resource[1] === 'no' ? '无' + (resource[2] === 'rage' ? '怒气' : '法力') : resource[1] + ' ' + (resource[2] === 'rage' ? '怒气' : '法力');
        const cooldown = /^(\d+)\s*(s|seconds?|m|min|minutes?) cooldown$/.exec(part);
        if (cooldown) return '冷却 ' + cooldown[1] + (/^(m|min|minutes?)$/.test(cooldown[2]) ? ' 分钟' : ' 秒');
        return null;
      });
      if (metaParts.every(Boolean)) return '已学会。' + metaParts.join('，') + '。第 ' + learnedFooterMsg[2] + ' 阶 / 共 ' + learnedFooterMsg[3] + ' 阶。';
    }
    const typedAbilityMsg = /^(.+) \((skill|spell|ability|food|potion)\)$/.exec(text);
    if (typedAbilityMsg) {
      const typedBase = translateCore(typedAbilityMsg[1]);
      const typedZh = { skill: '技能', spell: '法术', ability: '技能', food: '食物', potion: '药水' }[typedAbilityMsg[2]];
      if (typedBase) return typedBase + '（' + typedZh + '）';
    }
    function skillCostZh(cost) {
      if (cost === 'no rage') return '无怒气';
      if (cost === 'no mana') return '无法力';
      return cost.replace(/^(\d+) rage$/, '$1 怒气').replace(/^(\d+) mana$/, '$1 法力');
    }
    const skillLearnedMsg = /^(.+) (no rage|no mana|\d+ rage|\d+ mana), learned$/.exec(text);
    if (skillLearnedMsg) return (translateCore(skillLearnedMsg[1]) || skillLearnedMsg[1]) + '：' + skillCostZh(skillLearnedMsg[2]) + '，已学会';
    const skillUnlockMsg = /^(.+) (no rage|no mana|\d+ rage|\d+ mana), unlocks at level (\d+)$/.exec(text);
    if (skillUnlockMsg) return (translateCore(skillUnlockMsg[1]) || skillUnlockMsg[1]) + '：' + skillCostZh(skillUnlockMsg[2]) + '，' + skillUnlockMsg[3] + ' 级解锁';
    const guildRankMsg = /^(\d+)\. (.+) <([^>]+)> - level (\d+), prestige (\d+), (\d+) members?$/.exec(text);
    if (guildRankMsg) return guildRankMsg[1] + '. ' + guildRankMsg[2] + ' <' + guildRankMsg[3] + '> - ' + guildRankMsg[4] + ' 级，威望 ' + guildRankMsg[5] + '，' + guildRankMsg[6] + ' 名成员';
    const nextLevelXpMsg = /^You need (\d+) experience to reach the next level\.$/.exec(text);
    if (nextLevelXpMsg) return '你还需要 ' + nextLevelXpMsg[1] + ' 点经验才能升至下一级。';
    const unknownCmdMsg = /^Unknown command: (\/\S+)\. Type \/help for a list of commands\.$/.exec(text);
    if (unknownCmdMsg) return '未知命令：' + unknownCmdMsg[1] + '。输入 /help 查看命令列表。';
    const attackWhoMsg = /^Attack what\? Pick a target or type \/attack <name>\.$/.exec(text);
    if (attackWhoMsg) return '攻击谁？请选择一个目标，或输入 /attack <名称>。';
    const offlinePlayerMsg = /^No one called (.+) is online\.$/.exec(text);
    if (offlinePlayerMsg) return '没有名为 ' + offlinePlayerMsg[1] + ' 的玩家在线。';
    const dashLineMsg = /^(.+) - (.+)$/.exec(text);
    if (dashLineMsg) {
      const leftZh = translateCore(dashLineMsg[1]);
      const rightZh = translateCore(dashLineMsg[2]);
      if (leftZh || rightZh) return (leftZh || dashLineMsg[1]) + ' - ' + (rightZh || dashLineMsg[2]);
    }
    const questGiverTitleMsg = /^Has a quest for you: talk to (.+)$/.exec(text);
    if (questGiverTitleMsg) return '有任务交给你：与' + (translateCore(questGiverTitleMsg[1]) || questGiverTitleMsg[1]) + '交谈';
    const cardDetailSlay = /^Not found yet\. Slay (.+) for a chance at its card\.$/.exec(text);
    if (cardDetailSlay) return '尚未发现。击杀' + (translateCore(cardDetailSlay[1]) || cardDetailSlay[1]) + '有机会掉落其卡牌。';
    const cardDetailGather = /^Not found yet\. Gather (.+) for a chance at its card\.$/.exec(text);
    if (cardDetailGather) return '尚未发现。采集' + (translateCore(cardDetailGather[1]) || cardDetailGather[1]) + '有机会掉落其卡牌。';
    const mapQuestOnOffer = /^(.+) · A quest on offer$/.exec(text);
    if (mapQuestOnOffer) return (translateCore(mapQuestOnOffer[1]) || mapQuestOnOffer[1]) + ' · 有可接任务';
    const mapQuestFurther = /^(.+) · A quest on offer \(further this way\)$/.exec(text);
    if (mapQuestFurther) return (translateCore(mapQuestFurther[1]) || mapQuestFurther[1]) + ' · 有可接任务（沿此方向前往）';
    const mapLeadsTo = /^(.+) · Leads (north|south|east|west) to (.+)$/.exec(text);
    if (mapLeadsTo) return (translateCore(mapLeadsTo[1]) || mapLeadsTo[1]) + ' · 向' + dirZh[mapLeadsTo[2]] + '通往' + (translateCore(mapLeadsTo[3]) || mapLeadsTo[3]);
    const serverLevelNews = /^(.+) has reached level (\d+)!$/.exec(text);
    if (serverLevelNews) return serverLevelNews[1] + ' 已升至 ' + serverLevelNews[2] + ' 级！';
    const serverCardNews = /^(.+) has found a collectible card: (.+)!$/.exec(text);
    if (serverCardNews) return serverCardNews[1] + ' 发现了一张收藏卡牌：' + (translateCore(serverCardNews[2]) || serverCardNews[2]) + '！';
    const mapDirToMsg = /^(north|south|east|west|up|down) to (.+)$/i.exec(text);
    if (mapDirToMsg) {
      const mapDirZh = { north: '北', south: '南', east: '东', west: '西', up: '上', down: '下' };
      return '向' + mapDirZh[mapDirToMsg[1].toLowerCase()] + '通往' + (translateCore(mapDirToMsg[2]) || mapDirToMsg[2]);
    }
    const tradeWithMsg = /^Trade with (.+)$/.exec(text);
    if (tradeWithMsg) return '与' + (translateCore(tradeWithMsg[1]) || tradeWithMsg[1]) + '交易';
    const questProgressNpcMsg = /^Quest in progress: talk to (.+)$/.exec(text);
    if (questProgressNpcMsg) return '任务进行中：与' + (translateCore(questProgressNpcMsg[1]) || questProgressNpcMsg[1]) + '交谈';
    const craftStationTitleMsg = /^(.+): (.+)\. Click to craft\.$/.exec(text);
    if (craftStationTitleMsg) return (translateCore(craftStationTitleMsg[1]) || craftStationTitleMsg[1]) + '：' + (translateCore(craftStationTitleMsg[2]) || craftStationTitleMsg[2]) + '。点击制作。';
    const profAllMsg = /^(.+) proficiency: (\d+) exp in all$/.exec(text);
    if (profAllMsg) return (translateCore(profAllMsg[1]) || profAllMsg[1]) + '熟练度：总经验 ' + profAllMsg[2];
    const spendAbilityMsg = /^Spend an ability point: (.+) to rank (\d+)$/.exec(text);
    if (spendAbilityMsg) return '花费技能点：将' + (translateCore(spendAbilityMsg[1]) || spendAbilityMsg[1]) + '升至第 ' + spendAbilityMsg[2] + ' 阶';
    const questAcceptedMsg = /^Quest accepted: (.+?)\.?$/.exec(text);
    if (questAcceptedMsg) return '已接取任务：' + (translateCore(questAcceptedMsg[1]) || questAcceptedMsg[1]) + '。';
    const questCompleteMsg = /^Quest complete: (.+?)[.!]?$/.exec(text);
    if (questCompleteMsg) return '任务完成：' + (translateCore(questCompleteMsg[1]) || questCompleteMsg[1]) + '！';
    const questDoneMsg = /^(.+) is done: hand it in to (.+)\.$/.exec(text);
    if (questDoneMsg) return '《' + (translateCore(questDoneMsg[1]) || questDoneMsg[1]) + '》已经完成：去找' + (translateCore(questDoneMsg[2]) || questDoneMsg[2]) + '交付。';
    const npcWaitingHint = /^(.+?) is here, waiting to hear how it went\.$/.exec(text);
    if (npcWaitingHint) return (translateCore(npcWaitingHint[1]) || npcWaitingHint[1]) + '在这里，等着听事情的经过。';
    const npcWorkHint = /^(.+?) is here and has work for you\.$/.exec(text);
    if (npcWorkHint) return (translateCore(npcWorkHint[1]) || npcWorkHint[1]) + '在这里，有活儿交给你。';
    const npcNothingHint = /^(.+?) has nothing for you right now\.$/.exec(text);
    if (npcNothingHint) return (translateCore(npcNothingHint[1]) || npcNothingHint[1]) + '现在没有活儿交给你。';
    const npcMapWorkHint = /^(.+?) has work for you: look for the ! on the map\.$/.exec(text);
    if (npcMapWorkHint) return (translateCore(npcMapWorkHint[1]) || npcMapWorkHint[1]) + '有活儿给你：在地图上寻找 ! 标记。';
    const questBackHint = /^Go back to (.+?)(?: \(the ([^()]+?) on the map\))? to hand in a quest\.$/.exec(text);
    if (questBackHint) {
      const backMarker = (questBackHint[2] || '').trim();
      const backMarkerZh = backMarker ? (/^\d+$/.test(backMarker) ? '（地图上的 ' + backMarker + ' 号标记）' : '（地图上的标记）') : '';
      return '回到' + (translateCore(questBackHint[1]) || questBackHint[1]) + '那里' + backMarkerZh + '交付任务。';
    }
    function rewardPart(p) {
      const expPart = /^([\d,]+) experience$/.exec(p);
      if (expPart) return expPart[1] + ' 点经验';
      const goldPart = /^([\d,]+) gold$/.exec(p);
      if (goldPart) return goldPart[1] + ' 金币';
      const counted = /^(\d+) (.+)$/.exec(p);
      if (counted) return counted[1] + ' ' + (translateCore(counted[2]) || counted[2]);
      return translateCore(p) || p;
    }
    const receiveMsg = /^You receive (.+?)(?:\.)?$/.exec(text);
    if (receiveMsg) {
      const rewardParts = receiveMsg[1].split(' · ').flatMap(function (x) { return x.split(', '); }).flatMap(function (x) { return x.split(' and '); }).map(rewardPart);
      return '你获得了 ' + rewardParts.map(function (x, i) { return i === 0 ? x : (i === rewardParts.length - 1 ? '与 ' : '、') + x; }).join('') + '。';
    }
    const consumeMsg = /^You consume (?:the )?(.+) and recover (\d+) health\.$/.exec(text);
    if (consumeMsg) return '你吃下了' + (translateCore(consumeMsg[1]) || consumeMsg[1]) + '，恢复了 ' + consumeMsg[2] + ' 点生命值。';
    const stillFullMsg = /^You(?:'|’)re still full \(([\d.]+)s\)\.$/.exec(text);
    if (stillFullMsg) return '你还很饱（还需 ' + stillFullMsg[1] + ' 秒）。';
    const alreadyFineSaveMsg = /^You(?:'re|’re| are) already in fine shape\. Save the (.+) for later\.$/.exec(text);
    if (alreadyFineSaveMsg) return '你的状态已经很好。把' + (translateCore(alreadyFineSaveMsg[1]) || alreadyFineSaveMsg[1]) + '留到以后吧。';
    const alreadyFineMsg = /^You(?:'re|’re| are) already in fine shape\.$/.exec(text);
    if (alreadyFineMsg) return '你的状态已经很好。';
    const buyMsg = /^You buy (.+?) for (\d+) gold\.$/.exec(text);
    if (buyMsg) return '你购买了' + (translateCore(buyMsg[1]) || buyMsg[1]) + '，花费 ' + buyMsg[2] + ' 金币。';
    const sellMsg = /^You sell (.+?) for (\d+) gold\.$/.exec(text);
    if (sellMsg) return '你卖出了' + (translateCore(sellMsg[1]) || sellMsg[1]) + '，获得 ' + sellMsg[2] + ' 金币。';
    const gatherVerbZh = { mining: '开采', chopping: '砍伐', cutting: '砍伐', digging: '挖掘', gathering: '采集', picking: '采集', harvesting: '采集' };
    const startGatherMsg = /^You start (mining|chopping|cutting|digging|gathering|picking|harvesting) (.+)\.$/.exec(text);
    if (startGatherMsg) { const target = startGatherMsg[2].replace(/^the /, ''); return '你开始' + gatherVerbZh[startGatherMsg[1]] + (translateCore(target) || target) + '。'; }
    const stopGatherMsg = /^You stop (mining|chopping|cutting|digging|gathering|picking|harvesting) (.+)\.$/.exec(text);
    if (stopGatherMsg) { const target = stopGatherMsg[2].replace(/^the /, ''); return '你停止了' + gatherVerbZh[stopGatherMsg[1]] + (translateCore(target) || target) + '。'; }
    const getGatherMsg = /^You get (\d+) (.+)\. \(\+(\d+) (.+) XP\)$/.exec(text);
    if (getGatherMsg) return '你获得了 ' + getGatherMsg[1] + ' ' + (translateCore(getGatherMsg[2]) || getGatherMsg[2]) + '（+' + getGatherMsg[3] + ' ' + (translateCore(getGatherMsg[4]) || getGatherMsg[4]) + '经验）。';
    const getPlainMsg = /^You get (\d+) (.+)\.$/.exec(text);
    if (getPlainMsg) return '你获得了 ' + getPlainMsg[1] + ' ' + (translateCore(getPlainMsg[2]) || getPlainMsg[2]) + '。';
    const profXpGainMsg = /^([A-Za-z][A-Za-z' -]*) XP ([+-]\d+)$/.exec(text);
    if (profXpGainMsg) {
      const profGainZh = translateCore(profXpGainMsg[1]);
      if (profGainZh) return profGainZh + ' 经验 ' + profXpGainMsg[2];
    }
    const profXpLabelMsg = /^([A-Za-z][A-Za-z' -]*) XP$/.exec(text);
    if (profXpLabelMsg) {
      const profLabelZh = translateCore(profXpLabelMsg[1]);
      if (profLabelZh) return profLabelZh + ' 经验';
    }
    function titleWords(s) {
      return (s || '').replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
    }
    function nodeNameZh(s) {
      return translateCore(s) || translateCore(titleWords(s)) || s;
    }
    const fightInterruptMsg = /^The fight interrupts your (.+) work\.$/.exec(text);
    if (fightInterruptMsg) return '战斗打断了你的' + nodeNameZh(fightInterruptMsg[1]) + '采集工作。';
    const goBackNodeMsg = /^You go back to (?:the )?(.+)\.$/.exec(text);
    if (goBackNodeMsg) return '你回到了' + nodeNameZh(goBackNodeMsg[1]) + '。';
    const craftStartMsg = /^You start (?:making|crafting|cooking|smelting|smithing|sewing|tanning|weaving|brewing|mixing|building|working on) (.+)\.$/.exec(text);
    if (craftStartMsg) return '你开始制作' + (translateCore(craftStartMsg[1]) || craftStartMsg[1]) + '。';
    const craftMakeMsg = /^You (?:make|craft|create) (\d+) (.+)\. \(\+(\d+) (.+) XP\)$/.exec(text);
    if (craftMakeMsg) return '你制作了 ' + craftMakeMsg[1] + ' ' + (translateCore(craftMakeMsg[2]) || craftMakeMsg[2]) + '（+' + craftMakeMsg[3] + ' ' + (translateCore(craftMakeMsg[4]) || craftMakeMsg[4]) + '经验）。';
    const craftPlainMsg = /^You (?:make|craft|create) (.+)\.$/.exec(text);
    if (craftPlainMsg) return '你制作了' + (translateCore(craftPlainMsg[1]) || craftPlainMsg[1]) + '。';
    const needSkillMsg = /^You need (.+) (\d+) to work this\.$/.exec(text);
    if (needSkillMsg) return '你需要' + (translateCore(needSkillMsg[1]) || needSkillMsg[1]) + ' ' + needSkillMsg[2] + ' 才能进行这项工作。';
    const needsLevelMsg = /^Needs (.+) (\d+)$/.exec(text);
    if (needsLevelMsg) return '需要' + (translateCore(needsLevelMsg[1]) || needsLevelMsg[1]) + ' ' + needsLevelMsg[2];
    const nodeTitleMsg = /^(.+): gives (.+)\. Click to gather\.$/.exec(text);
    if (nodeTitleMsg) return (translateCore(nodeTitleMsg[1]) || nodeTitleMsg[1]) + '：产出' + (translateCore(nodeTitleMsg[2]) || nodeTitleMsg[2]) + '。点击采集。';
    const craftXpMsg = /^(\d+)\/(\d+) XP$/.exec(text);
    if (craftXpMsg) return craftXpMsg[1] + '/' + craftXpMsg[2] + ' 经验';
    const progressMatMsg = /^(\d+)\/(\d+) ([A-Za-z][A-Za-z' -]*)$/.exec(text);
    if (progressMatMsg) {
      const item = translateCore(progressMatMsg[3]);
      if (item) return progressMatMsg[1] + '/' + progressMatMsg[2] + ' ' + item;
    }
    const stackMsg = /^(.+) ×(\d+)$/.exec(text);
    if (stackMsg) {
      const item = stackMsg[1] === 'All' ? '全部' : translateCore(stackMsg[1]);
      if (item) return item + ' ×' + stackMsg[2];
    }
    const stackLowerMsg = /^(.+) x(\d+)$/.exec(text);
    if (stackLowerMsg) { const item = translateCore(stackLowerMsg[1]); if (item) return item + ' ×' + stackLowerMsg[2]; }
    const canMakeMsg = /^Can make (\d+)$/.exec(text);
    if (canMakeMsg) return '可制作 ' + canMakeMsg[1];
    const nameColonMsg = /^(.+?):$/.exec(text);
    if (nameColonMsg) {
      const colonName = translateCore(nameColonMsg[1]);
      if (colonName) return colonName + '：';
    }
    const labeledTipMsg = /^([^:]{1,50}): (.+)$/.exec(text);
    if (labeledTipMsg) {
      const tipLabel = translateCore(labeledTipMsg[1]);
      const tipBody = translateCore(labeledTipMsg[2]);
      if (tipLabel && tipBody) return tipLabel + '：' + tipBody;
    }
    const abandonConfirm = /^Abandon (.+?)\? Its progress is lost\.$/.exec(text);
    if (abandonConfirm) {
      const abandonZh = translateCore(abandonConfirm[1]) || abandonConfirm[1];
      return '要放弃任务“' + abandonZh + '”吗？已取得的进度将会丢失。';
    }
    const deleteConfirm = /^Delete (.+?)\? This cannot be undone\.$/.exec(text);
    if (deleteConfirm) return '要删除角色“' + deleteConfirm[1] + '”吗？此操作无法撤销。';
    for (let i = 0; i < RULES.length; i++) {
      const rule = RULES[i];
      if (rule.re.test(text)) {
        const out = text.replace(rule.re, rule.replace);
        if (out && out !== text) return out;
      }
    }
    function directPart(part) {
      if (hasOwn.call(TRANSLATIONS, part)) {
        const z = TRANSLATIONS[part];
        if (typeof z === 'string' && z && z !== part) return z;
      }
      const lower = part.toLowerCase();
      if (lower !== part && hasOwn.call(TRANSLATIONS, lower)) {
        const z = TRANSLATIONS[lower];
        if (typeof z === 'string' && z && z !== lower) return z;
      }
      return null;
    }
    function quantityPart(part) {
      const mq = /^([+\-]?[\d.,]+%?)\s+([A-Za-z][A-Za-z0-9' -]*)$/.exec(part);
      if (!mq) return null;
      const zn = directPart(mq[2]);
      return zn ? mq[1] + ' ' + zn : null;
    }
    const commaParts = text.split(', ');
    if (commaParts.length > 1) {
      const qparts = commaParts.map(quantityPart);
      if (qparts.every(Boolean)) return qparts.join('，');
      const tparts = commaParts.map(function (p) { return translateCore(p); });
      if (tparts.every(Boolean)) return tparts.join('、');
    }
    const qty = quantityPart(text);
    if (qty) return qty;
    if (text.indexOf(' · ') !== -1) {
      const dotParts = text.split(' · ');
      const dotOut = dotParts.map(function (p) { return translateCore(p); });
      if (dotOut.every(Boolean)) return dotOut.join(' · ');
    }
    if (text.slice(0, 2) === '· ') {
      const inner = translateCore(text.slice(2));
      if (inner) return '· ' + inner;
    }
    if (text.charAt(0) === '(' && text.charAt(text.length - 1) === ')') {
      const innerParen = translateCore(text.slice(1, -1));
      if (innerParen) return '（' + innerParen + '）';
    }
    const afterMatch = /^After (.+)$/.exec(text);
    if (afterMatch) {
      const aq = translateCore(afterMatch[1]);
      if (aq) return '在「' + aq + '」之后';
    }
    const prepMatch = /^(from|in) (.+)$/.exec(text);
    if (prepMatch) {
      const pz = translateCore(prepMatch[2]);
      if (pz) return (prepMatch[1] === 'from' ? '来自' : '在') + pz;
    }
    const gearMatch = /^Starting gear for (.+)$/.exec(text);
    if (gearMatch) {
      const gz = translateCore(gearMatch[1]) || gearMatch[1];
      return '初始装备：' + gz;
    }
    const actMatch = /^(Bring|Slay|Talk to|Collect|Gather|Find|Use) (.+)$/.exec(text);
    if (actMatch) {
      const progressTarget = /^(.+?)\s+(\d+)\s*\/\s*(\d+)([.!]?)$/.exec(actMatch[2]);
      const targetName = progressTarget ? translateCore(progressTarget[1]) : translateCore(actMatch[2]);
      if (actMatch[1] !== 'Talk to' && !progressTarget && !targetName) return null;
      const target = progressTarget && targetName ? targetName : (targetName || actMatch[2]);
      const progressSuffix = progressTarget && targetName ? ' ' + progressTarget[2] + '/' + progressTarget[3] + (progressTarget[4] === '!' ? '！' : progressTarget[4] === '.' ? '。' : '') : '';
      if (actMatch[1] === 'Talk to') return '与' + target + '交谈' + progressSuffix;
      const verbs = { Bring: '带来', Slay: '击杀', Collect: '收集', Gather: '采集', Find: '寻找', Use: '使用' };
      return verbs[actMatch[1]] + target + progressSuffix;
    }
    const profMatch = /^([A-Za-z' ]+) (\d+)$/.exec(text);
    if (profMatch) {
      const pz = directPart(profMatch[1]);
      if (pz) return pz + ' ' + profMatch[2];
    }
    return null;
  }

  function isSkipped(el) {
    if (!el || el.nodeType !== 1) return false;
    try { return !!el.closest(SKIP_SELECTOR); } catch (e) { return false; }
  }

  function pruneStates() {
    if (textStates.size > 7000) {
      for (const node of textStates.keys()) if (!node.isConnected) textStates.delete(node);
    }
    if (attrStates.size > 5000) {
      for (const el of attrStates.keys()) if (!el.isConnected) attrStates.delete(el);
    }
    if (richStates.size > 1000) {
      for (const el of richStates.keys()) if (!el.isConnected) richStates.delete(el);
    }
  }

  function translateTextNode(node) {
    if (!enabled || !node || node.nodeType !== 3 || !node.isConnected) return;
    const parent = node.parentElement;
    if (!parent || isSkipped(parent)) return;
    const current = node.nodeValue;
    if (!current || current.length > 5000 || !/[A-Za-z]/.test(current)) return;
    const prev = textStates.get(node);
    if (prev && current === prev.out) return;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(current);
    if (!m) return;
    const lead = m[1] || '';
    const core = m[2] || '';
    const trail = m[3] || '';
    if (!core || !/[A-Za-z]/.test(core)) return;
    const key = normalizeSpace(core);
    if (!key) return;
    const outCore = translateCore(key);
    if (outCore === null || outCore === key) {
      if (prev && current !== prev.out) textStates.delete(node);
      return;
    }
    const out = lead + outCore + trail;
    if (out === current) return;
    textStates.set(node, { src: current, out: out });
    node.nodeValue = out;
    stats.textHits++;
    pruneStates();
  }

  function translateRichLogs(root) {
    if (!enabled || !root || root.nodeType !== 1) return;
    const found = [];
    if (root.classList && root.classList.contains('damage-number')) found.push(root);
    if (root.querySelectorAll) {
      const nested = root.querySelectorAll('.damage-number');
      for (let i = 0; i < nested.length; i++) found.push(nested[i]);
    }
    if (!found.length) return;
    const holders = [];
    for (let i = 0; i < found.length; i++) {
      const holder = found[i].parentElement;
      if (holder && holders.indexOf(holder) === -1 && !isSkipped(holder)) holders.push(holder);
    }
    for (let h = 0; h < holders.length; h++) {
      const holder = holders[h];
      const spans = holder.querySelectorAll('.damage-number');
      if (!spans.length) continue;
      const originalText = normalizeSpace(holder.textContent);
      const prev = richStates.get(holder);
      if (prev && prev.out === originalText) continue;
      const translated = translateCore(originalText);
      if (!translated || translated === originalText) continue;
      const origHtml = holder.innerHTML;
      const pieces = [];
      let rest = translated;
      let ok = true;
      for (let i = 0; i < spans.length; i++) {
        const num = normalizeSpace(spans[i].textContent);
        const idx = rest.indexOf(num);
        if (idx === -1) { ok = false; break; }
        pieces.push({ text: rest.slice(0, idx), span: spans[i] });
        rest = rest.slice(idx + num.length);
      }
      if (!ok) continue;
      while (holder.firstChild) holder.removeChild(holder.firstChild);
      for (let i = 0; i < pieces.length; i++) {
        if (pieces[i].text) holder.appendChild(document.createTextNode(pieces[i].text));
        const clone = pieces[i].span.cloneNode(true);
        clone.textContent = normalizeSpace(pieces[i].span.textContent);
        translateElementAttrs(clone);
        holder.appendChild(clone);
      }
      if (rest) holder.appendChild(document.createTextNode(rest));
      richStates.set(holder, { origHtml: origHtml, out: normalizeSpace(holder.textContent) });
      stats.textHits++;
      pruneStates();
    }
  }
  function translateTargetHud(root) {
    if (!enabled || !root || root.nodeType !== 1) return;
    const holders = [];
    const add = function (el) {
      if (el && holders.indexOf(el) === -1 && !isSkipped(el)) holders.push(el);
    };
    if (root.matches && root.matches('#current-target .truncate')) add(root);
    if (root.closest) add(root.closest('#current-target .truncate'));
    if (root.querySelectorAll) {
      const nested = root.querySelectorAll('#current-target .truncate');
      for (let i = 0; i < nested.length; i++) add(nested[i]);
    }
    for (let h = 0; h < holders.length; h++) {
      const holder = holders[h];
      const mobEl = holder.querySelector('.text-base-content');
      const statusEl = holder.querySelector('.text-error');
      if (!mobEl) continue;
      const originalText = normalizeSpace(holder.textContent);
      const prev = richStates.get(holder);
      if (prev && prev.out === originalText) continue;
      const translated = translateCore(originalText);
      if (!translated || translated === originalText) continue;
      const mobRaw = normalizeSpace(mobEl.textContent);
      const mobZh = translateCore(mobRaw) || mobRaw;
      const statusRaw = statusEl ? normalizeSpace(statusEl.textContent) : '';
      const statusParen = statusRaw ? /^\((.+)\)$/.exec(statusRaw) : null;
      const statusName = statusParen ? (translateCore(statusParen[1]) || statusParen[1]) : (statusRaw ? (translateCore(statusRaw) || statusRaw) : '');
      const tail = mobZh + (statusRaw ? '（' + statusName + '）' : '');
      if (!translated.endsWith(tail)) continue;
      const prefix = translated.slice(0, translated.length - tail.length);
      if (!prefix) continue;
      const origHtml = holder.innerHTML;
      while (holder.firstChild) holder.removeChild(holder.firstChild);
      holder.appendChild(document.createTextNode(prefix));
      const mobClone = mobEl.cloneNode(true);
      mobClone.textContent = mobZh;
      translateElementAttrs(mobClone);
      holder.appendChild(mobClone);
      if (statusEl) {
        const statusClone = statusEl.cloneNode(true);
        statusClone.textContent = '（' + statusName + '）';
        translateElementAttrs(statusClone);
        holder.appendChild(statusClone);
      }
      richStates.set(holder, { origHtml: origHtml, out: normalizeSpace(holder.textContent) });
      stats.textHits++;
      pruneStates();
    }
  }

  function translateGroupNotice(root) {
    if (!enabled || !root || root.nodeType !== 1) return;
    const holders = [];
    const add = function (el) {
      if (el && holders.indexOf(el) === -1 && !isSkipped(el)) holders.push(el);
    };
    if (root.matches && root.matches('#group-empty')) add(root);
    if (root.closest) add(root.closest('#group-empty'));
    if (root.querySelectorAll) {
      const nested = root.querySelectorAll('#group-empty');
      for (let i = 0; i < nested.length; i++) add(nested[i]);
    }
    for (let h = 0; h < holders.length; h++) {
      const holder = holders[h];
      const spans = holder.querySelectorAll('span');
      if (!spans.length) continue;
      const originalText = normalizeSpace(holder.textContent);
      const prev = richStates.get(holder);
      if (prev && prev.out === originalText) continue;
      const translated = translateCore(originalText);
      if (!translated || translated === originalText) continue;
      const origHtml = holder.innerHTML;
      const pieces = [];
      let rest = translated;
      let ok = true;
      for (let i = 0; i < spans.length; i++) {
        const raw = normalizeSpace(spans[i].textContent);
        const idx = raw ? rest.indexOf(raw) : -1;
        if (idx === -1) { ok = false; break; }
        pieces.push({ text: rest.slice(0, idx), span: spans[i] });
        rest = rest.slice(idx + raw.length);
      }
      if (!ok) continue;
      while (holder.firstChild) holder.removeChild(holder.firstChild);
      for (let i = 0; i < pieces.length; i++) {
        if (pieces[i].text) holder.appendChild(document.createTextNode(pieces[i].text));
        const clone = pieces[i].span.cloneNode(true);
        clone.textContent = normalizeSpace(pieces[i].span.textContent);
        translateElementAttrs(clone);
        holder.appendChild(clone);
      }
      if (rest) holder.appendChild(document.createTextNode(rest));
      richStates.set(holder, { origHtml: origHtml, out: normalizeSpace(holder.textContent) });
      stats.textHits++;
      pruneStates();
    }
  }

  function translateElementAttrs(el) {
    if (!enabled || !el || el.nodeType !== 1) return;
    if (isSkipped(el)) return;
    for (let i = 0; i < WATCHED_ATTRS.length; i++) {
      const attr = WATCHED_ATTRS[i];
      if (attr === 'label' && el.tagName !== 'OPTGROUP') continue;
      if (!el.hasAttribute(attr)) continue;
      const current = el.getAttribute(attr);
      if (!current || !/[A-Za-z]/.test(current)) continue;
      let emap = attrStates.get(el);
      const prev = emap && emap.get(attr);
      if (prev && current === prev.out) continue;
      const key = normalizeSpace(current);
      if (!key) continue;
      const out = translateCore(key);
      if (out === null || out === current) {
        if (prev && emap) {
          emap.delete(attr);
          if (emap.size === 0) attrStates.delete(el);
        }
        continue;
      }
      el.setAttribute(attr, out);
      if (!emap) { emap = new Map(); attrStates.set(el, emap); }
      emap.set(attr, { src: current, out: out });
      stats.attributeHits++;
    }
  }

  function processSubtree(root) {
    if (!enabled || !root) return;
    if (root.nodeType === 3) { translateTextNode(root); return; }
    if (root.nodeType !== 1) return;
    if (isSkipped(root)) return;
    translateElementAttrs(root);
    translateRichLogs(root);
    translateTargetHud(root);
    translateGroupNotice(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        const p = n.parentElement;
        if (!p || isSkipped(p)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n;
    while ((n = walker.nextNode())) translateTextNode(n);
    const attrNodes = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[label],[aria-valuetext]');
    for (let i = 0; i < attrNodes.length; i++) translateElementAttrs(attrNodes[i]);
  }

  function translateTitle() {
    if (!enabled) return;
    const current = document.title;
    if (!current || !/[A-Za-z]/.test(current)) return;
    if (titleState && current === titleState.out) return;
    let out = null;
    const m = /^(.+) · (Weirholt|Wiki)$/.exec(current);
    if (m) {
      const prefix = translateCore(m[1]) || m[1];
      out = prefix + ' · ' + (m[2] === 'Wiki' ? '百科' : '维尔霍尔特');
    } else {
      out = translateCore(current);
    }
    if (!out || out === current) return;
    titleState = { src: current, out: out };
    document.title = out;
  }

  function escapeHtmlText(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function renderChangelogBlocks(blocks) {
    if (!Array.isArray(blocks)) return '';
    return blocks.map(function (b) {
      if (!b) return '';
      if (b.type === 'ul' && Array.isArray(b.items)) {
        return '<ul class="list-disc space-y-1 pl-5">' + b.items.map(function (x) { return '<li>' + escapeHtmlText(x) + '</li>'; }).join('') + '</ul>';
      }
      return '<p>' + escapeHtmlText(b.text || '') + '</p>';
    }).join('');
  }

  function formatChineseDate(dateStr) {
    const dm = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr || '');
    if (!dm) return null;
    return Number(dm[1]) + '年' + Number(dm[2]) + '月' + Number(dm[3]) + '日';
  }

  function translateChangelog() {
    if (!enabled || !CHANGELOG.length) return;
    const articles = document.querySelectorAll('article');
    for (let i = 0; i < articles.length; i++) {
      const article = articles[i];
      const titleEl = article.querySelector('h2');
      const bodyEl = article.querySelector('div.space-y-2');
      const existing = changelogStates.get(article);
      if (existing && existing.titleEl === titleEl && existing.bodyEl === bodyEl) continue;
      if (existing) changelogStates.delete(article);
      if (!titleEl || !bodyEl) continue;
      const timeEl = article.querySelector('time[datetime]');
      const date = timeEl ? (timeEl.getAttribute('datetime') || '') : '';
      const currentTitle = normalizeSpace(titleEl.textContent);
      let entry = CHANGELOG_BY_KEY.get(date + '|' + currentTitle);
      if (!entry) {
        const sameDate = CHANGELOG.filter(function (e) { return e.date === date; });
        if (sameDate.length === 1) entry = sameDate[0];
      }
      if (!entry || currentTitle === entry.title) continue;
      const origTimeText = timeEl ? timeEl.textContent : null;
      const state = { titleEl: titleEl, origTitleHtml: titleEl.innerHTML, bodyEl: bodyEl, origBodyHtml: bodyEl.innerHTML, timeEl: timeEl, origTimeText: origTimeText };
      titleEl.textContent = entry.title;
      bodyEl.innerHTML = renderChangelogBlocks(entry.blocks);
      const zhDate = formatChineseDate(date);
      if (timeEl && zhDate) timeEl.textContent = zhDate;
      changelogStates.set(article, state);
      stats.changelogHits++;
    }
  }

  function scanDocument() {
    if (!document.body) return 0;
    stats.scans++;
    if (enabled) {
      translateTitle();
      translateChangelog();
      processSubtree(document.body);
    }
    return stats.scans;
  }

  function restoreAll() {
    for (const centry of changelogStates) {
      const article = centry[0], cs = centry[1];
      try {
        if (article.isConnected) {
          if (cs.titleEl && cs.titleEl.isConnected) cs.titleEl.innerHTML = cs.origTitleHtml;
          if (cs.bodyEl && cs.bodyEl.isConnected) cs.bodyEl.innerHTML = cs.origBodyHtml;
          if (cs.timeEl && cs.timeEl.isConnected && cs.origTimeText !== null) cs.timeEl.textContent = cs.origTimeText;
        }
      } catch (e) {}
    }
    changelogStates.clear();
    for (const entry of richStates) {
      const holder = entry[0], state = entry[1];
      try { if (holder.isConnected && normalizeSpace(holder.textContent) === state.out) holder.innerHTML = state.origHtml; } catch (e) {}
    }
    richStates.clear();
    for (const entry of textStates) {
      const node = entry[0], state = entry[1];
      try { if (node.isConnected && node.nodeValue === state.out) node.nodeValue = state.src; } catch (e) {}
    }
    textStates.clear();
    for (const entry of attrStates) {
      const el = entry[0], emap = entry[1];
      try {
        if (el.isConnected) emap.forEach(function (state, attr) { if (el.getAttribute(attr) === state.out) el.setAttribute(attr, state.src); });
      } catch (e) {}
    }
    attrStates.clear();
    if (titleState && document.title === titleState.out) document.title = titleState.src;
    titleState = null;
  }

  function syncRoot() {
    const root = document.documentElement;
    if (!root) return;
    if (!originalLang && root.lang) originalLang = root.lang;
    root.setAttribute('data-wh-zh', enabled ? 'on' : 'off');
    try { if (enabled) root.lang = 'zh-CN'; else if (originalLang) root.lang = originalLang; } catch (e) {}
  }

  function setEnabled(value) {
    enabled = !!value;
    gmSet('enabled', enabled);
    syncRoot();
    if (enabled) scanDocument(); else restoreAll();
    return enabled;
  }

  function toggle() { return setEnabled(!enabled); }

  function registerMenus() {
    if (typeof globalThis.GM_registerMenuCommand !== 'function') return;
    try {
      globalThis.GM_registerMenuCommand('切换中文 / 显示英文原文', function () { toggle(); });
      globalThis.GM_registerMenuCommand('重新扫描当前页面', function () { scanDocument(); });
      globalThis.GM_registerMenuCommand('查看汉化状态', function () {
        const s = api.getStats();
        alert('Weirholt 中文化 ' + LOCALE.version + '\n状态：' + (enabled ? '已开启' : '已关闭') + '\n词条：' + s.dictionaryEntries + ' 条，动态规则：' + s.patternRules + ' 条\n本次运行命中：文本 ' + s.textHits + ' 次，属性 ' + s.attributeHits + ' 次');
      });
    } catch (e) {}
  }

  let observer = null;
  function handleMutations(mutations) {
    if (!enabled || document.readyState === 'loading') return;
    if (location.pathname === '/changelog' || location.pathname.indexOf('/changelog/') === 0) translateChangelog();
    for (let i = 0; i < mutations.length; i++) {
      const m = mutations[i];
      if (m.type === 'characterData') {
        if (m.target && m.target.nodeType === 3) {
          if (m.target.parentElement && m.target.parentElement.tagName === 'TITLE') translateTitle();
          else { if (m.target.parentElement) { translateRichLogs(m.target.parentElement); translateTargetHud(m.target.parentElement); translateGroupNotice(m.target.parentElement); } translateTextNode(m.target); }
        }
      } else if (m.type === 'attributes') {
        translateElementAttrs(m.target);
      } else if (m.type === 'childList') {
        for (let j = 0; j < m.addedNodes.length; j++) {
          const node = m.addedNodes[j];
          if (node.nodeType === 3) { if (node.parentElement) { translateRichLogs(node.parentElement); translateTargetHud(node.parentElement); translateGroupNotice(node.parentElement); } translateTextNode(node); }
          else if (node.nodeType === 1) {
            if (node.tagName === 'TITLE') translateTitle();
            else processSubtree(node);
          }
        }
      }
    }
  }

  const api = {
    version: LOCALE.version,
    locale: LOCALE.locale,
    translateCore: translateCore,
    scanDocument: scanDocument,
    setEnabled: setEnabled,
    toggle: toggle,
    getEnabled: function () { return enabled; },
    getStats: function () {
      return {
        enabled: enabled,
        dictionaryEntries: Object.keys(TRANSLATIONS).length,
        patternRules: RULES.length,
        textHits: stats.textHits,
        attributeHits: stats.attributeHits,
        scans: stats.scans,
        changelogHits: stats.changelogHits,
        textTracked: textStates.size,
        attrTracked: attrStates.size
      };
    }
  };

  function start() {
    try {
      observer = new MutationObserver(handleMutations);
      observer.observe(document, {
        subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: WATCHED_ATTRS
      });
      syncRoot();
      document.addEventListener('readystatechange', syncRoot);
      registerMenus();
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { syncRoot(); if (enabled) scanDocument(); }, { once: true });
      } else {
        syncRoot();
        if (enabled) scanDocument();
      }
      window.addEventListener('load', function () { syncRoot(); if (enabled) scanDocument(); }, { once: true });
      setInterval(function () { if (enabled) { translateTitle(); pruneStates(); } }, 1500);
    } catch (e) {
      try { console.warn('[Weirholt 中文化] 初始化失败', e); } catch (_) {}
    }
  }

  function installConfirmLocalization() {
    let target = null;
    try { if (typeof unsafeWindow !== 'undefined' && unsafeWindow && typeof unsafeWindow.confirm === 'function') target = unsafeWindow; } catch (e) {}
    if (!target) { try { if (window && typeof window.confirm === 'function') target = window; } catch (e) {} }
    if (!target) return;
    try {
      if (target.__weirholtZhConfirmWrapped) return;
      const nativeConfirm = target.confirm;
      if (typeof nativeConfirm !== 'function') return;
      const wrappedConfirm = function (message) {
        let out = message;
        if (enabled) {
          try {
            const src = String(message);
            const localized = translateCore(src);
            if (localized) out = localized;
          } catch (e) {}
        }
        return nativeConfirm.call(target, out);
      };
      target.confirm = wrappedConfirm;
      try { Object.defineProperty(target, '__weirholtZhConfirmWrapped', { value: true }); } catch (e) { target.__weirholtZhConfirmWrapped = true; }
    } catch (e) {}
  }

  try { window.__WEIRHOLT_ZH__ = api; } catch (e) {}
  try { if (typeof unsafeWindow !== 'undefined' && unsafeWindow && unsafeWindow !== window) unsafeWindow.__WEIRHOLT_ZH__ = api; } catch (e) {}
  installConfirmLocalization();
  start();
})();
