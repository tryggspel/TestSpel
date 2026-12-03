// Rörliga ytor i stillbilderna: en fyrhörning i bilden (som i bildens egna koordinater, 0–1, uppifrån) som rör sig perspektivriktigt.
// Bilden förblir skarp; det är bildens egna pixlar inom ytan som glider.
//   steps: rulltrappsteg. n = hur många steg som syns från övre till undre kanten, speed = steg per sekund (minus = uppåt).
//           Ytan flyttas exakt ett steg och börjar om, så det syns aldrig något hopp.
//   water: rinnande vatten. speed = hur fort strömmen går längs ytan (övre kant mot undre), amp = hur mycket vattnet rör sig.
// Hörnen: [övre vänstra, övre högra, undre vänstra, undre högra]. Ytan ska ligga på en plan yta (trappan, vattnet) för att perspektivet ska stämma.
export const FLOWS={
  // Övervåningen: rulltrappan rakt framifrån, stegen kommer ner mot dig
  mall_plan1:[{mode:'steps',q:[[.6693,.2949],[.6917,.2921],[.6130,.5609],[.6500,.5656]],n:21.2,speed:1.05}],
  // Atriet: den främre av de tre trapporna, från sidan, stegen går uppåt
  mall_atrium:[{mode:'steps',q:[[.5620,.4214],[.5719,.4214],[.5059,.5511],[.5197,.5511]],n:15.1,speed:-1.1}],
  // Klarälven vid Stadshotellet: det öppna vattnet under båten, speglingen och ljusen skälver
  alven:[{mode:'water',q:[[0,.665],[1,.665],[0,1],[1,1]],speed:.9,amp:.006}]
};
