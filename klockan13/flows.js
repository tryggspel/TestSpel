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
  alven:[{mode:'water',q:[[0,.665],[1,.665],[0,1],[1,1]],speed:.9,amp:.006}],
  // Broarna: det öppna vattnet med isflak på båda sidor. dmax: bara det som ligger längre bort än räcket (djupkartan), så att räcket står still.
  'inner/v11_12':[{mode:'water',q:[[0,.55],[.42,.55],[0,1],[.42,1]],speed:.7,amp:.005,dmax:.55},{mode:'water',q:[[.58,.55],[1,.55],[.58,1],[1,1]],speed:.7,amp:.005,dmax:.55}],
  'inner/v11_10':[{mode:'water',q:[[0,.56],[.42,.56],[0,1],[.42,1]],speed:.7,amp:.005,dmax:.55},{mode:'water',q:[[.58,.55],[1,.55],[.58,1],[1,1]],speed:.7,amp:.005,dmax:.55}],
  'inner/v12_11':[{mode:'water',q:[[0,.56],[.42,.56],[0,1],[.42,1]],speed:.7,amp:.005,dmax:.55},{mode:'water',q:[[.58,.55],[1,.55],[.58,1],[1,1]],speed:.7,amp:.005,dmax:.55}],
  'inner/v86_201':[{mode:'water',q:[[0,.55],[.42,.55],[0,.85],[.42,.85]],speed:.7,amp:.005,dmax:.58}],
  // Den frusna älven: snödrev som blåser över isen (övre kanten bred = perspektiv mot horisonten)
  'inner/v47_46':[{mode:'drift',q:[[-1.5,.545],[2.5,.545],[0,1],[1,1]],speed:.7,amp:.85}],
  'inner/v47_48':[{mode:'drift',q:[[-1.5,.535],[2.5,.535],[0,1],[1,1]],speed:.7,amp:.85}],
  'inner/v50_51':[{mode:'drift',q:[[-1.5,.535],[2.5,.535],[0,1],[1,1]],speed:.7,amp:.85}],

  // O'Learys. Skärmarna sänder hockey: inzoomat, panorerar, klipper till ny kamera. Lamporna gungar fast det inte blåser.
  ol_bar:[
    {mode:'sway',q:[[.452,0],[.568,0],[.452,.2],[.568,.2]],speed:.9,amp:.05},
    {mode:'sway',q:[[.872,.165],[.945,.165],[.872,.36],[.945,.36]],speed:.75,amp:.06},
    {mode:'screen',q:[[.1156,.2408],[.2638,.2688],[.1144,.3785],[.2625,.3975]],zoom:1.18},
    {mode:'screen',q:[[.3819,.3225],[.4563,.3359],[.38,.4121],[.4544,.4255]],zoom:1.18},
    {mode:'screen',q:[[.5369,.3695],[.5794,.3774],[.5356,.4345],[.5775,.4412]],zoom:1.18},
    {mode:'screen',q:[[.845,.412],[.9225,.412],[.845,.4725],[.9225,.4725]],zoom:1.18}],
  ol_in:[
    {mode:'sway',q:[[.465,.05],[.535,.05],[.465,.32],[.535,.32]],speed:.8,amp:.035},
    {mode:'screen',q:[[.0281,.2856],[.12,.3191],[.0281,.3942],[.1156,.4121]],zoom:1.18},
    {mode:'screen',q:[[.8531,.2576],[.95,.2016],[.8613,.3673],[.9575,.3303]],zoom:1.18},
    {mode:'screen',q:[[.6981,.3606],[.7281,.3494],[.7006,.4278],[.7325,.4166]],zoom:1.18},
    {mode:'screen',q:[[.2113,.3673],[.25,.383],[.2094,.4278],[.2469,.4423]],zoom:1.18}],
  // bowlinghallen: alla skärmar med 13 pulserar i takt
  ol_bowl:[{mode:'flicker',q:[[.17,.355],[.63,.355],[.17,.41],[.63,.41]],speed:5,amp:.35}],
  // utanför: neonskylten över dörren surrar och slocknar ibland
  olearys_ute:[{mode:'flicker',q:[[.49,.533],[.527,.533],[.49,.562],[.527,.562]],speed:7,amp:.9}],

  // Domkyrkan: levande ljus i porten och fönstren, dimma som driver förbi tornet
  dom_port:[{mode:'flicker',q:[[.487,.575],[.517,.575],[.487,.76],[.517,.76]],speed:4,amp:.45},
    {mode:'drift',q:[[0,0],[1,0],[0,.62],[1,.62]],speed:.35,amp:.35}],
  domkyrkan:[{mode:'flicker',q:[[.505,.575],[.82,.575],[.505,.69],[.82,.69]],speed:3,amp:.3},
    {mode:'drift',q:[[0,0],[1,0],[0,.6],[1,.6]],speed:.35,amp:.35}],
  domkyrkan_b:[{mode:'flicker',q:[[.44,.63],[.47,.63],[.44,.705],[.47,.705]],speed:4,amp:.45},
    {mode:'flicker',q:[[.505,.575],[.82,.575],[.505,.69],[.82,.69]],speed:3,amp:.3},
    {mode:'drift',q:[[0,0],[1,0],[0,.6],[1,.6]],speed:.35,amp:.35}]
};
