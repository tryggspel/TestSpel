/* Utrustningen: fyra uppsättningar med spö, rulle och lina att välja mellan. Märkena finns på riktigt (Loop och Danielsson från Sverige,
   Abu Garcia med rötter i Svängsta, Guideline från Norge med svenskt kontor), men modellerna och alla värden är spelets egna, inga tester.
   Nya uppsättningar låses upp med goodwill-poäng och rätta svar på korpens frågor. Valet sparas i fältboken (JOURNAL). */
(function () {
  "use strict";
  var SETS = [
    { id: "allround", name: "Allroundsetet", img: "gear_1", need: { pts: 0, quiz: 0 },
      rod: "Guideline 9′ klass 5, medelsnabbt", reel: "Danielsson, stor kärna och förseglad broms", line: "Guideline WF5, flytande",
      text: "Ett mellanbra set som klarar det mesta: lagom långa kast, hyfsat mjuka landningar och tillräckligt med broms för en stor öring.",
      maxAir: 22, gain: 2.6, tempo: 1.0, shoot: 1.0, soft: 1.0, acc: 1.0, fight: 1.0, drag: 1.0, wind: 1.0 },
    { id: "torr", name: "Lätta torrflugesetet", img: "gear_2", need: { pts: 150, quiz: 3 },
      rod: "Loop 8′6″ klass 4, mjukt", reel: "Abu Garcia, klickrulle", line: "DT4, dubbelkonisk och flytande",
      text: "För vakande fisk i lugnt vatten. Flugan landar som ett andetag och vaken blir fler, men kasten är kortare och en stor fisk drar mer än staven vill.",
      maxAir: 17, gain: 2.2, tempo: 0.92, shoot: 0.7, soft: 1.35, acc: 1.15, fight: 0.85, drag: 0.85, wind: 0.8 },
    { id: "alv", name: "Kraftiga älvsetet", img: "gear_3c", need: { pts: 300, quiz: 6 },
      rod: "Guideline 9′6″ klass 7, snabbt", reel: "Danielsson, kraftig broms", line: "WF7 med kraftig front, flytande",
      text: "För vind, strömt vatten och stora fiskar. Långa kast och stark drillning, men flugan landar tyngre och skygg fisk märker det.",
      maxAir: 27, gain: 3.2, tempo: 1.1, shoot: 1.4, soft: 0.75, acc: 0.95, fight: 1.3, drag: 1.2, wind: 1.4 },
    { id: "mastare", name: "Mästarsetet", img: "gear_1", need: { pts: 600, quiz: 10 },
      rod: "Loop 9′ klass 5, toppklass", reel: "Danielsson, lätt och förseglad", line: "Guideline WF5 med lång front",
      text: "Det bästa av allt: långt, mjukt och träffsäkert, med en broms som aldrig rycker. Det enda som återstår är du själv.",
      maxAir: 26, gain: 3.0, tempo: 1.0, shoot: 1.25, soft: 1.25, acc: 1.3, fight: 1.15, drag: 1.15, wind: 1.2 }
  ];
  function J() { return window.JOURNAL; }
  function byId(id) { for (var i = 0; i < SETS.length; i++) if (SETS[i].id === id) return SETS[i]; return SETS[0]; }
  function quizOK() { var s = J() && J().state(); return (s && s.quizOK) || 0; }
  function unlocked(set) { var s = J() && J().state(); if (!s) return set.id === "allround"; return s.points >= set.need.pts && quizOK() >= set.need.quiz; }
  function current() { var s = J() && J().state(), set = byId(s && s.gear); return unlocked(set) ? set : SETS[0]; }
  function select(id) { var set = byId(id); if (!unlocked(set)) return false; J().state().gear = id; J().save(); if (window.GAME && window.GAME.applyGear) window.GAME.applyGear(); return true; }
  function needText(set) { var s = J().state(), miss = []; if (s.points < set.need.pts) miss.push(set.need.pts + " ★ (du har " + s.points + ")"); if (quizOK() < set.need.quiz) miss.push(set.need.quiz + " rätta svar på korpens frågor (du har " + quizOK() + ")"); return miss.join(" och "); }
  window.GEAR = { sets: SETS, current: current, select: select, unlocked: unlocked, needText: needText, quizOK: quizOK };
})();
