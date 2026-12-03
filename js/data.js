// Startdaten. Nährwerte sind grobe Richtwerte pro 100 g (keine geprüfte Datenbank).
export const MUSCLES=['Brust','Rücken','Schultern','Bizeps','Trizeps','Beine','Gesäß','Core','Ganzkörper','Cardio','Mobilität'];
export const EQUIP=['Langhantel','Kurzhanteln','Maschine','Kabelzug','Eigengewicht','Klimmzugstange','Kettlebell','Beinpresse','Latzugturm','Kabelturm','Beinstrecker','Beinbeuger','Butterfly','Schulterpresse','Wadenmaschine','Rudermaschine','Smith-Maschine','Bauchmaschine','Rückenstrecker','Dip-Station'];
const X=(id,n,m,e,l,s,t)=>({id,n,m,e,l,s:s.split('|'),t});
export const EXERCISES=[
X('bench','Bankdrücken','Brust','Langhantel','Mittel','Flach auf die Bank, Schulterblätter zusammenziehen|Stange kontrolliert zur Brust senken|Ohne Schwung nach oben drücken','Immer mit Sicherung oder Safety-Arms trainieren.'),
X('dbbench','Kurzhantel-Bankdrücken','Brust','Kurzhanteln','Leicht','Hanteln auf Brusthöhe halten|Nach oben drücken, Hanteln nähern sich|Langsam absenken','Ellbogen nicht extrem nach außen führen.'),
X('pushup','Liegestütze','Brust','Eigengewicht','Leicht','Hände etwas breiter als die Schultern|Körper bildet eine Linie|Brust zum Boden, dann hochdrücken','Bei Bedarf Knie ablegen oder Hände erhöhen.'),
X('chestpress','Brustpresse','Brust','Maschine','Leicht','Sitzhöhe so einstellen, dass Griffe auf Brusthöhe sind|Nach vorn drücken|Kontrolliert zurückführen','Schultern unten halten.'),
X('cablefly','Kabelzug-Fliegende','Brust','Kabelzug','Mittel','Leicht gebeugte Ellbogen|Arme bogenförmig zusammenführen|Dehnung kontrolliert zulassen','Gewicht moderat wählen.'),
X('row','Langhantelrudern','Rücken','Langhantel','Mittel','Oberkörper vorgebeugt, Rücken neutral|Stange zum Bauch ziehen|Kontrolliert ablassen','Rücken nicht runden.'),
X('dbrow','Einarmiges Kurzhantelrudern','Rücken','Kurzhanteln','Leicht','Eine Hand und ein Knie auf die Bank|Hantel zur Hüfte ziehen|Langsam absenken','Oberkörper ruhig halten.'),
X('pullup','Klimmzüge','Rücken','Klimmzugstange','Schwer','Griff etwas breiter als die Schultern|Brust zur Stange ziehen|Kontrolliert ablassen','Mit Band oder negativen Wiederholungen beginnen.'),
X('latpull','Latzug','Rücken','Kabelzug','Leicht','Oberschenkel fixieren|Stange zur oberen Brust ziehen|Langsam zurückführen','Nicht mit dem Oberkörper schwingen.'),
X('cablerow','Rudern am Kabel','Rücken','Kabelzug','Leicht','Aufrecht sitzen|Griff zum Bauch ziehen, Schulterblätter zusammen|Arme strecken','Aufrechte Haltung behalten.'),
X('ohp','Schulterdrücken','Schultern','Langhantel','Mittel','Stange auf Schulterhöhe|Über den Kopf drücken|Kontrolliert zurück','Rumpf anspannen, nicht ins Hohlkreuz fallen.'),
X('dbohp','Kurzhantel-Schulterdrücken','Schultern','Kurzhanteln','Leicht','Hanteln auf Schulterhöhe|Nach oben drücken|Langsam absenken','Sitzend mit Rückenlehne ist einsteigerfreundlich.'),
X('lateral','Seitheben','Schultern','Kurzhanteln','Leicht','Leicht gebeugte Arme|Seitlich bis Schulterhöhe heben|Langsam senken','Lieber leicht und sauber.'),
X('facepull','Face Pulls','Schultern','Kabelzug','Leicht','Seil auf Gesichtshöhe|Zum Gesicht ziehen, Ellbogen hoch|Kontrolliert zurück','Gutes Gewicht ist eher leicht.'),
X('curl','Bizeps-Curls','Bizeps','Kurzhanteln','Leicht','Ellbogen an den Körper|Hanteln nach oben beugen|Langsam absenken','Kein Schwung aus dem Rücken.'),
X('cablecurl','Kabel-Curls','Bizeps','Kabelzug','Leicht','Aufrecht stehen|Griff nach oben beugen|Kontrolliert strecken','Ellbogen bleiben vorn.'),
X('tripush','Trizepsdrücken am Kabel','Trizeps','Kabelzug','Leicht','Ellbogen am Körper|Nach unten strecken|Kontrolliert zurück','Oberarme ruhig halten.'),
X('dips','Dips','Trizeps','Eigengewicht','Mittel','Stütz an Barren|Kontrolliert absenken|Nach oben drücken','Nur so tief, wie es die Schulter angenehm zulässt.'),
X('squat','Kniebeuge','Beine','Langhantel','Schwer','Stange auf dem oberen Rücken|Hüfte und Knie beugen, Knie folgen den Füßen|Aus den Beinen aufstehen','Mit leichtem Gewicht Technik lernen, Safety-Arms nutzen.'),
X('gobletsq','Goblet-Kniebeuge','Beine','Kettlebell','Leicht','Gewicht vor der Brust halten|Aufrecht in die Hocke gehen|Aufstehen','Gute Einsteigerübung.'),
X('legpress','Beinpresse','Beine','Maschine','Leicht','Füße schulterbreit auf die Platte|Knie beugen, Rücken bleibt an der Lehne|Drücken, Knie nicht ganz durchstrecken','Becken darf nicht abheben.'),
X('lunge','Ausfallschritte','Beine','Kurzhanteln','Mittel','Großer Schritt nach vorn|Hinteres Knie Richtung Boden|Zurück in den Stand','Oberkörper aufrecht.'),
X('rdl','Rumänisches Kreuzheben','Gesäß','Langhantel','Mittel','Leicht gebeugte Knie|Hüfte nach hinten schieben, Stange nah am Körper|Hüfte nach vorn strecken','Rücken neutral halten.'),
X('hipthrust','Hip Thrust','Gesäß','Langhantel','Mittel','Oberer Rücken an der Bank|Hüfte nach oben drücken|Oben kurz halten','Kinn leicht angezogen.'),
X('glutebridge','Glute Bridge','Gesäß','Eigengewicht','Leicht','Rückenlage, Füße aufgestellt|Hüfte anheben|Langsam senken','Nicht ins Hohlkreuz drücken.'),
X('plank','Unterarmstütz (Wdh. = Sekunden)','Core','Eigengewicht','Leicht','Unterarme am Boden|Körper bildet eine Linie|Spannung halten, ruhig atmen','Bei Beschwerden im Rücken abbrechen.'),
X('cablecrunch','Kabel-Crunch','Core','Kabelzug','Mittel','Knien, Seil am Kopf|Wirbelsäule einrollen|Kontrolliert zurück','Bewegung aus dem Rumpf, nicht aus der Hüfte.'),
X('legraise','Beinheben','Core','Eigengewicht','Mittel','Rückenlage oder hängend|Beine kontrolliert heben|Langsam senken','Unterer Rücken bleibt stabil.'),
X('kbswing','Kettlebell Swing','Ganzkörper','Kettlebell','Mittel','Hüfte nach hinten schieben|Mit Hüftstreckung schwingen|Gewicht pendelt, Arme locker','Technik vorher mit leichtem Gewicht üben.')
];
export {FOODS} from './foods.js';
const R=(id,n,tags,time,diff,portions,desc,ingr,steps)=>({id,n,tags,time,diff,portions,desc,ingr,steps:steps.split('|')});
export const RECIPES=[
R('r-pancakes','Protein-Pancakes',['Protein','Süß','Pancakes'],20,'Leicht',2,'Fluffige Pancakes mit Haferflocken und Quark.',[['hafer',60],['ei',100],['quark',100],['banane',100]],'Banane zerdrücken und mit Ei und Quark verrühren|Haferflocken unterrühren|In einer beschichteten Pfanne von beiden Seiten goldbraun backen'),
R('r-bowl','Hähnchen-Reis-Bowl',['Protein','Reis','Fleisch','Alltag'],25,'Leicht',1,'Ausgewogene Bowl mit Reis, Hähnchen und Gemüse.',[['haehnchen',150],['reis',180],['brokkoli',100],['oel',5]],'Reis kochen|Hähnchen in Öl braten|Brokkoli dämpfen und alles anrichten'),
R('r-bolo','Spaghetti Bolognese',['Pasta','Alltag','Fleisch'],35,'Leicht',2,'Klassiker mit Tomatensauce.',[['nudeln',400],['hack',240],['tomatensauce',300],['oel',10]],'Hack in Öl krümelig anbraten|Tomatensauce zugeben, 15 Min. köcheln|Nudeln kochen und mischen'),
R('r-linsen','Linsenpfanne',['Vegetarisch','Alltag'],30,'Leicht',2,'Herzhafte vegetarische Pfanne.',[['linsen',300],['paprika',150],['tomatensauce',200],['spinat',100],['oel',10]],'Paprika in Öl anbraten|Linsen und Sauce zugeben|Spinat unterheben und kurz ziehen lassen'),
R('r-smoothie','Beeren-Skyr-Smoothie',['Smoothies','Protein','Süß'],5,'Leicht',2,'Cremiger Smoothie.',[['skyr',250],['beeren',150],['banane',100],['milch',150]],'Alles in den Mixer|Cremig mixen und servieren'),
R('r-salat','Thunfisch-Kichererbsen-Salat',['Salate','Protein'],15,'Leicht',2,'Frischer Salat mit viel Eiweiß.',[['thunfisch',150],['tomate',150],['gurke',100],['kichererbsen',100],['oel',10]],'Gemüse schneiden|Thunfisch und Kichererbsen zugeben|Mit Öl anmachen'),
R('r-kuchen','Schoko-Bananen-Kuchen',['Kuchen','Dessert','Süß'],60,'Mittel',8,'Saftiger Kuchen.',[['mehl',200],['banane',250],['ei',100],['zucker',60],['butter',60],['schoko',50]],'Ofen auf 180 °C vorheizen|Bananen zerdrücken, mit Ei, Zucker und Butter mischen|Mehl und gehackte Schokolade unterheben|Ca. 40 Min. backen'),
R('r-burger','Hähnchen-Burger',['Burger','Fleisch'],25,'Leicht',2,'Burger mit Hähnchen und Käse.',[['bun',120],['haehnchen',200],['tomate',60],['gouda',40]],'Hähnchen braten|Brötchen anrösten|Mit Tomate und Käse belegen'),
R('r-pizza','Pizza Margherita',['Pizza','Vegetarisch'],40,'Mittel',2,'Pizza mit Tomatensauce und Mozzarella.',[['mehl',250],['tomatensauce',120],['mozzarella',150],['paprika',60]],'Teig aus Mehl und Wasser kneten, ruhen lassen|Ausrollen, mit Sauce und Käse belegen|Bei 230 °C ca. 12 Min. backen'),
R('r-tofu','Tofu-Gemüse-Reis',['Vegetarisch','Reis','Protein'],30,'Leicht',2,'Pfanne mit Tofu und Gemüse.',[['tofu',200],['reis',300],['brokkoli',150],['paprika',100],['oel',10]],'Reis kochen|Tofu anbraten|Gemüse zugeben und garen'),
R('r-oats','Overnight Oats',['Alltag','Süß','Protein'],5,'Leicht',1,'Über Nacht im Kühlschrank quellen lassen.',[['hafer',80],['joghurt',150],['beeren',100],['honig',10]],'Alles in ein Glas schichten|Über Nacht kühlen'),
R('r-pfanne','Rindfleisch-Kartoffel-Pfanne',['Fleisch','Alltag'],35,'Leicht',2,'Deftige Pfanne.',[['hack',250],['kartoffel',400],['paprika',100],['oel',10]],'Kartoffeln vorkochen|Hack und Paprika anbraten|Kartoffeln zugeben und knusprig braten'),
R('r-shak','Shakshuka',['Vegetarisch','Alltag','Protein'],25,'Leicht',2,'Eier in würziger Tomatensauce.',[['zwiebel',80],['paprika',150],['tomatensauce',300],['ei',200],['oel',10]],'Zwiebel und Paprika in Öl 5 Min. anbraten|Tomatensauce zugeben und 10 Min. köcheln lassen|Mulden formen, Eier hineingeben und 8 Min. mit Deckel stocken lassen'),
R('r-curry','Süßkartoffel-Kichererbsen-Curry',['Vegetarisch','Reis','Alltag'],35,'Leicht',3,'Cremiges Curry mit Kokosmilch.',[['suesskartoffel',400],['kichererbsen',250],['kokosmilch',200],['spinat',100],['reis',450]],'Süßkartoffeln würfeln und 15 Min. in Kokosmilch garen|Kichererbsen zugeben und 5 Min. köcheln|Spinat unterheben, mit Reis servieren'),
R('r-lachs','Lachs mit Ofengemüse',['Protein','Fleisch','Alltag'],35,'Leicht',2,'Lachsfilet mit Gemüse aus dem Ofen.',[['lachs',300],['brokkoli',200],['karotte',150],['kartoffel',300],['oel',15]],'Ofen auf 200 °C vorheizen|Gemüse und Kartoffeln mit Öl mischen und 15 Min. backen|Lachs dazulegen und weitere 15 Min. garen'),
R('r-chili','Chili sin Carne',['Vegetarisch','Alltag','Protein'],40,'Leicht',3,'Würziges Chili mit Bohnen und Mais.',[['schwarzebohnen',300],['mais',150],['tomatensauce',300],['paprika',150],['zwiebel',100],['reis',300]],'Zwiebel und Paprika anbraten|Bohnen, Mais und Sauce zugeben und 25 Min. köcheln|Mit Reis servieren'),
R('r-greek','Griechischer Salat',['Salate','Vegetarisch'],10,'Leicht',2,'Frisch mit Feta und Oliven.',[['gurke',200],['tomate',250],['feta',100],['oliven',40],['zwiebel',40],['oel',15]],'Gemüse in Stücke schneiden|Feta und Oliven zugeben|Mit Öl anmachen'),
R('r-carbonara','Spaghetti Carbonara',['Pasta','Alltag'],25,'Mittel',2,'Cremig mit Ei, Bacon und Parmesan.',[['nudeln',400],['bacon',80],['ei',100],['parmesan',40]],'Nudeln kochen|Bacon knusprig braten|Ei und Parmesan verrühren, mit heißen Nudeln mischen'),
R('r-quinoa','Quinoa-Bowl',['Vegetarisch','Protein','Salate'],25,'Leicht',2,'Bowl mit Quinoa, Avocado und Edamame.',[['quinoa',300],['avocado',150],['edamame',120],['karotte',100],['gurke',100]],'Quinoa kochen und abkühlen lassen|Gemüse schneiden|Alles in Schüsseln anrichten'),
R('r-wrap','Hähnchen-Wrap',['Alltag','Fleisch','Protein'],15,'Leicht',2,'Schneller Wrap.',[['wrap',120],['haehnchen',200],['salat',60],['tomate',80],['joghurt',60]],'Hähnchen in Streifen schneiden|Wraps mit Joghurt bestreichen|Belegen und einrollen'),
R('r-porridge','Apfel-Zimt-Porridge',['Süß','Alltag'],10,'Leicht',1,'Warmes Frühstück.',[['hafer',60],['milch',250],['apfel',150],['zimt',2],['honig',10]],'Hafer mit Milch 5 Min. kochen|Apfel würfeln und unterrühren|Mit Zimt und Honig servieren'),
R('r-tomsuppe','Tomatensuppe',['Alltag','Vegetarisch'],25,'Leicht',2,'Wärmend und einfach.',[['tomatensauce',500],['zwiebel',60],['sahne',50],['oel',10]],'Zwiebel in Öl anbraten|Sauce zugeben und 10 Min. köcheln|Sahne einrühren und pürieren'),
R('r-nice','Bananen-Eis',['Dessert','Süß'],5,'Leicht',2,'Eis nur aus gefrorenen Bananen.',[['banane',300],['kakao',10],['erdnuss',20]],'Bananen in Stücken einfrieren|Mit Kakao und Erdnussbutter pürieren|Sofort servieren'),
R('r-brownie','Schoko-Haferbrownies',['Kuchen','Dessert','Süß'],35,'Mittel',8,'Saftig mit Haferflocken.',[['hafer',150],['banane',200],['ei',100],['kakao',30],['schoko',60],['honig',40]],'Ofen auf 180 °C vorheizen|Alles pürieren, gehackte Schokolade unterheben|Ca. 20 Min. backen und abkühlen lassen')
];
import {RECIPES2} from './recipes2.js';
import {EXTRA} from './exercises2.js';
RECIPES.push(...RECIPES2);
EXERCISES.push(...EXTRA);
export const RCATS=['Protein','Alltag','Süß','Dessert','Kuchen','Pancakes','Smoothies','Pasta','Pizza','Burger','Salate','Reis','Fleisch','Vegetarisch','Frühstück','Fisch','Snack','Suppe','Meal-Prep','Vegan'];
export const MCOL={Brust:'#C13BFF',Rücken:'#6C8CFF',Schultern:'#F06EC8',Bizeps:'#FFB86B',Trizeps:'#FF7A9C',Beine:'#6EE7B7',Gesäß:'#B58CFF',Core:'#5ED4F5',Ganzkörper:'#8B35FF',Cardio:'#FF7A9C',Mobilität:'#5ED4F5'};

