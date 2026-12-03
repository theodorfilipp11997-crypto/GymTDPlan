// Fertige Trainingsprogramme und Routinen (allgemeine Vorschläge für gesunde Erwachsene, keine individuelle Beratung).
// Einträge: [Übungs-ID, Sätze, Wiederholungen, Pause in Sekunden]
export const PROGRAMS=[
{id:'fb3',n:'Ganzkörper für Einsteiger',lv:'Einsteiger',d:'3 Tage pro Woche, jeweils 6 Grundübungen. Ideal zum Lernen der Technik.',days:[
 ['Mo','Ganzkörper A',[['gobletsq',3,10,90],['dbbench',3,10,90],['dbrow',3,10,90],['dbohp',2,10,75],['glutebridge',3,12,60],['plank',3,30,45]]],
 ['Mi','Ganzkörper B',[['legpress',3,12,90],['chestpress',3,10,90],['latpull',3,10,90],['lateral',2,12,60],['rdl',3,10,90],['cablecrunch',3,12,60]]],
 ['Fr','Ganzkörper C',[['lunge',3,10,90],['pushup',3,8,75],['cablerow',3,10,90],['curl',2,12,60],['tripush',2,12,60],['legraise',3,10,60]]]]},
{id:'ppl',n:'Push / Pull / Beine',lv:'Fortgeschritten',d:'5 Tage pro Woche mit Schwerpunkt je Bewegungsrichtung.',days:[
 ['Mo','Push',[['bench',4,8,120],['incdb',3,10,90],['ohp',3,8,120],['lateral',3,15,60],['tripush',3,12,60],['dips',3,10,90]]],
 ['Di','Pull',[['deadlift',3,5,150],['pullup',4,8,120],['row',3,10,90],['facepull',3,15,60],['curl',3,12,60],['hammer',3,12,60]]],
 ['Mi','Beine',[['squat',4,8,150],['rdl',3,10,120],['legpress',3,12,90],['legcurlsit',3,12,75],['calfstand',4,15,60],['hangleg',3,10,60]]],
 ['Fr','Push 2',[['dbohp',4,10,90],['chestpress',3,12,90],['cablefly',3,15,60],['lateral',3,15,60],['skull',3,12,60]]],
 ['Sa','Pull 2',[['latpull',4,10,90],['machrow',3,12,90],['revfly',3,15,60],['shrug',3,12,60],['bbcurl',3,10,60]]]]},
{id:'ul4',n:'Oberkörper / Unterkörper',lv:'Mittel',d:'4 Tage pro Woche, je zweimal Oberkörper und Unterkörper.',days:[
 ['Mo','Oberkörper A',[['bench',4,8,120],['row',4,8,120],['ohp',3,10,90],['latpull',3,10,90],['curl',2,12,60],['tripush',2,12,60]]],
 ['Di','Unterkörper A',[['squat',4,8,150],['rdl',3,10,120],['legext',3,12,75],['legcurlsit',3,12,75],['calfstand',4,15,60]]],
 ['Do','Oberkörper B',[['incdb',3,10,90],['cablerow',3,12,90],['dbohp',3,10,90],['pullup',3,8,120],['lateral',3,15,60],['facepull',3,15,60]]],
 ['Fr','Unterkörper B',[['legpress',4,12,90],['hipthrust',3,10,90],['lunge',3,10,90],['legcurlli',3,12,75],['cablecrunch',3,15,60]]]]},
{id:'sl5',n:'Kraft 5×5',lv:'Mittel',d:'Klassisches Kraftprogramm, zwei Wechseltage, 3 Tage pro Woche (A/B/A, dann B/A/B).',days:[
 ['Mo','Kraft A',[['squat',5,5,180],['bench',5,5,180],['row',5,5,180]]],
 ['Mi','Kraft B',[['squat',5,5,180],['ohp',5,5,180],['deadlift',1,5,240]]],
 ['Fr','Kraft A',[['squat',5,5,180],['bench',5,5,180],['row',5,5,180]]]]},
{id:'home',n:'Zuhause ohne Geräte',lv:'Einsteiger',d:'3 Tage pro Woche, nur mit Körpergewicht.',days:[
 ['Mo','Unterkörper & Core',[['airsquat',3,15,60],['backlunge',3,10,60],['glutebridge',3,15,45],['calfbw',3,20,45],['plank',3,30,45],['deadbug',3,10,45]]],
 ['Mi','Oberkörper',[['pushup',3,10,60],['pikepu',3,8,60],['invrow',3,8,60],['benchdip',3,10,60],['supermans',3,12,45]]],
 ['Fr','Ganzkörper',[['burpee',3,8,75],['squatjump',3,10,60],['climber',3,20,45],['hollow',3,20,45],['sideplank',2,25,45]]]]},
{id:'gym',n:'Gerätezirkel im Studio',lv:'Einsteiger',d:'2 bis 3 Tage pro Woche, nur an Maschinen und Kabelzug. Einfach einzustellen und sicher.',days:[
 ['Di','Zirkel A',[['legpress',3,12,75],['chestpress',3,12,75],['latpull',3,12,75],['shoulderm',3,12,75],['legext',2,15,60],['legcurlsit',2,15,60]]],
 ['Do','Zirkel B',[['hacksq',3,12,75],['pecdeck',3,12,75],['machrow',3,12,75],['cablelateral',3,15,60],['tripush',2,15,60],['cablecurl',2,15,60]]]]},
{id:'warm',n:'Aufwärmen (ca. 5 Min.)',lv:'Routine',d:'Mobilisieren und aktivieren vor dem Training.',days:[['','Aufwärmen',[['jacks',1,30,15],['armcircle',1,10,10],['shouldercircle',1,10,10],['hipcircle',1,10,10],['legswing',1,10,10],['worldgreat',1,5,10],['inchworm',1,5,10]]]]},
{id:'stretch',n:'Dehnen (ca. 10 Min.)',lv:'Routine',d:'Sanft dehnen nach dem Training, jeweils ca. 30 Sekunden halten.',days:[['','Dehnen',[['hamstretch',1,30,10],['quadstretch',1,30,10],['calfstretch',1,30,10],['pigeon',1,30,10],['chestdoor',1,30,10],['shoulderstretch',1,30,10],['tricepstretch',1,30,10],['childpose',1,30,10]]]]}
];
