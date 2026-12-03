// Zusätzliche Übungen. Format: id|Name|Muskel|Gerät|Stufe|Animation|Schritte;...|Hinweis
const L=`inclbb|Schrägbankdrücken|Brust|Langhantel|Mittel|bench|Bank auf 30° stellen;Stange zur oberen Brust senken;Kontrolliert nach oben drücken|Safety-Arms oder Spotter nutzen.
incdb|Schrägbank-Kurzhanteldrücken|Brust|Kurzhanteln|Mittel|bench|Bank auf 30° stellen;Hanteln über der oberen Brust absenken;Nach oben drücken|Handgelenke gerade halten.
dbfly|Kurzhantel-Fliegende|Brust|Kurzhanteln|Mittel|bench|Arme leicht gebeugt öffnen;Bogenförmig absenken;Wieder zusammenführen|Gewicht moderat wählen.
pecdeck|Butterfly (Brust)|Brust|Butterfly|Leicht|bench|Sitzhöhe einstellen;Arme vor der Brust zusammenführen;Kontrolliert öffnen|Schultern unten halten.
cablecross|Kabel-Crossover|Brust|Kabelturm|Mittel|bench|Leicht vorgebeugt stehen;Arme bogenförmig nach unten zusammenführen;Langsam zurück|Rumpf stabil halten.
smithbench|Bankdrücken an der Smith-Maschine|Brust|Smith-Maschine|Leicht|bench|Bank mittig unter die Stange;Stange absenken;Hochdrücken|Führung erleichtert das Lernen.
diamondpu|Diamant-Liegestütze|Trizeps|Eigengewicht|Mittel|push|Hände bilden ein Dreieck;Körper gerade senken;Hochdrücken|Bei Bedarf Knie ablegen.
inclpu|Erhöhte Liegestütze|Brust|Eigengewicht|Leicht|push|Hände auf Bank oder Stufe;Brust zur Kante senken;Hochdrücken|Gut für Einsteiger.
declpu|Füße-erhöhte Liegestütze|Brust|Eigengewicht|Mittel|push|Füße auf Bank;Körper gerade halten;Brust senken und hochdrücken|Nicht ins Hohlkreuz fallen.
pullover|Kurzhantel-Pullover|Brust|Kurzhanteln|Mittel|bench|Hantel über der Brust halten;Mit leicht gebeugten Armen hinter den Kopf führen;Zurückziehen|Rippen unten halten.
tbar|T-Bar-Rudern|Rücken|Langhantel|Mittel|row|Vorgebeugt über der Stange stehen;Zur Brust ziehen;Kontrolliert ablassen|Rücken neutral.
machrow|Rudern an der Maschine|Rücken|Rudermaschine|Leicht|row|Brust an das Polster;Griffe zum Körper ziehen;Langsam zurück|Nicht mit dem Oberkörper schwingen.
latnarrow|Latzug enger Griff|Rücken|Latzugturm|Leicht|pull|Enger Griff;Zur Brust ziehen;Kontrolliert nach oben lassen|Ellbogen nach unten führen.
latunder|Latzug Untergriff|Rücken|Latzugturm|Leicht|pull|Griff schulterbreit von unten;Zur oberen Brust ziehen;Langsam zurück|Oberkörper leicht zurücklehnen.
chinup|Klimmzüge Untergriff|Bizeps|Klimmzugstange|Schwer|pull|Untergriff schulterbreit;Kinn über die Stange ziehen;Kontrolliert ablassen|Mit Band oder negativ üben.
straightarm|Straight-Arm-Pulldown|Rücken|Kabelturm|Mittel|pull|Arme gestreckt am Seil oder an der Stange;Bogenförmig nach unten ziehen;Langsam zurück|Arme bleiben fast gestreckt.
hyperext|Rückenstrecker|Rücken|Rückenstrecker|Leicht|hinge|Hüfte am Polster fixieren;Oberkörper absenken;Bis zur Linie anheben|Nicht überstrecken.
deadlift|Kreuzheben|Rücken|Langhantel|Schwer|hinge|Stange über Fußmitte;Rücken gerade, Brust raus;Aus Beinen und Hüfte aufrichten|Mit leichtem Gewicht Technik lernen.
sumodl|Sumo-Kreuzheben|Gesäß|Langhantel|Schwer|hinge|Breiter Stand, Zehen nach außen;Stange greifen;Aufrichten|Knie in Zehenrichtung.
shrug|Schulterheben mit Kurzhanteln|Schultern|Kurzhanteln|Leicht|raise|Hanteln seitlich halten;Schultern zu den Ohren ziehen;Langsam senken|Nicht kreisen.
aussiepull|Australische Klimmzüge|Rücken|Eigengewicht|Leicht|row|Unter einer festen Stange liegen;Brust zur Stange ziehen;Kontrolliert ablassen|Körper bleibt gerade.
arnold|Arnold Press|Schultern|Kurzhanteln|Mittel|press|Hanteln vor der Brust, Handflächen zu dir;Beim Drücken nach außen drehen;Zurückdrehen und absenken|Rumpf angespannt.
shoulderpress|Schulterpresse|Schultern|Schulterpresse|Leicht|press|Sitzhöhe einstellen;Griffe nach oben drücken;Kontrolliert zurück|Rücken an der Lehne.
frontraise|Frontheben|Schultern|Kurzhanteln|Leicht|raise|Hanteln vor den Oberschenkeln;Arme bis Schulterhöhe heben;Langsam senken|Nicht schwingen.
cablelateral|Seitheben am Kabel|Schultern|Kabelturm|Mittel|raise|Seitlich zum Kabel stehen;Arm seitlich bis Schulterhöhe heben;Langsam senken|Konstante Spannung nutzen.
revfly|Reverse Fly|Schultern|Kurzhanteln|Leicht|raise|Vorgebeugt, Hanteln hängen;Arme seitlich anheben;Langsam senken|Rücken gerade.
revpec|Reverse Butterfly|Schultern|Butterfly|Leicht|raise|Brust an das Polster;Arme nach hinten öffnen;Kontrolliert zurück|Ellbogen leicht gebeugt.
upright|Aufrechtes Rudern|Schultern|Langhantel|Mittel|raise|Stange vor den Oberschenkeln;Bis zur Brust ziehen, Ellbogen hoch;Absenken|Nicht zu hoch ziehen.
pikepu|Pike-Liegestütze|Schultern|Eigengewicht|Mittel|push|Hüfte hoch, Körper als Dreieck;Kopf Richtung Boden senken;Hochdrücken|Schultern kontrolliert belasten.
hammer|Hammer-Curls|Bizeps|Kurzhanteln|Leicht|curl|Hanteln im Hammergriff;Nach oben beugen;Langsam senken|Ellbogen am Körper.
preacher|Preacher Curl|Bizeps|Langhantel|Mittel|curl|Arme auf dem Polster;Stange hochbeugen;Kontrolliert senken|Nicht ganz überstrecken.
conccurl|Konzentrations-Curl|Bizeps|Kurzhanteln|Leicht|curl|Ellbogen an die Innenseite des Oberschenkels;Hantel hochbeugen;Langsam senken|Oberkörper ruhig.
bbcurl|Langhantel-Curl|Bizeps|Langhantel|Leicht|curl|Stange im Untergriff;Hochbeugen;Senken|Kein Schwung.
inclcurl|Schrägbank-Curl|Bizeps|Kurzhanteln|Mittel|curl|Auf Schrägbank zurücklehnen;Hanteln hochbeugen;Langsam senken|Gute Dehnung unten.
frenchpress|French Press|Trizeps|Langhantel|Mittel|pushdown|Stange über der Brust;Ellbogen beugen;Wieder strecken|Ellbogen bleiben eng.
overhead|Überkopf-Trizepsstrecken|Trizeps|Kurzhanteln|Mittel|pushdown|Hantel hinter dem Kopf;Arme strecken;Langsam beugen|Rumpf stabil.
kickback|Trizeps-Kickback|Trizeps|Kurzhanteln|Leicht|pushdown|Vorgebeugt, Oberarm parallel zum Boden;Unterarm strecken;Langsam zurück|Oberarm bleibt fix.
closebench|Enges Bankdrücken|Trizeps|Langhantel|Mittel|bench|Griff schulterbreit;Stange zur Brust senken;Hochdrücken|Ellbogen nah am Körper.
dipmach|Dip-Maschine|Trizeps|Dip-Station|Leicht|dip|Sitzend Griffe fassen;Nach unten drücken;Kontrolliert zurück|Schultern unten.
ropepush|Seil-Pushdown|Trizeps|Kabelturm|Leicht|pushdown|Seil greifen;Nach unten strecken, Seil auseinanderziehen;Zurück|Ellbogen fix.
legext|Beinstrecker|Beine|Beinstrecker|Leicht|legext|Sitzhöhe einstellen;Beine strecken;Langsam zurück|Nicht ruckartig.
legcurlli|Beinbeuger liegend|Beine|Beinbeuger|Leicht|legcurl|Polster über die Fersen;Fersen zum Gesäß ziehen;Langsam strecken|Hüfte bleibt unten.
legcurlsit|Beinbeuger sitzend|Beine|Beinbeuger|Leicht|legcurl|Oberschenkel fixieren;Unterschenkel nach unten beugen;Langsam zurück|Gleichmäßig.
frontsq|Frontkniebeuge|Beine|Langhantel|Schwer|squat|Stange auf den vorderen Schultern;Aufrecht in die Tiefe;Aufstehen|Ellbogen hoch.
bulgsq|Bulgarian Split Squat|Beine|Kurzhanteln|Mittel|lunge|Hinterer Fuß auf der Bank;Gerade absenken;Aufstehen|Vorderes Knie über dem Fuß.
smithsq|Kniebeuge an der Smith-Maschine|Beine|Smith-Maschine|Leicht|squat|Füße leicht vor der Stange;Absenken;Aufrichten|Gut zum Lernen.
hacksq|Hackenschmidt-Maschine|Beine|Beinpresse|Mittel|squat|Rücken an das Polster;Knie beugen;Hochdrücken|Fersen am Boden.
stepup|Step-ups|Beine|Kurzhanteln|Leicht|lunge|Ganzen Fuß auf die Stufe;Hochsteigen;Kontrolliert zurück|Nicht mit dem hinteren Bein abdrücken.
calfstand|Wadenheben stehend|Beine|Wadenmaschine|Leicht|calf|Ballen auf die Kante;Fersen anheben;Langsam senken|Volle Dehnung unten.
calfsit|Wadenheben sitzend|Beine|Wadenmaschine|Leicht|calf|Sitzend, Polster auf den Knien;Fersen heben;Senken|Pausiere oben kurz.
calfpress|Wadendrücken an der Beinpresse|Beine|Beinpresse|Leicht|calf|Ballen auf der Platte;Fußspitzen wegdrücken;Zurück|Knie nicht sperren.
sumosq|Sumo-Kniebeuge|Beine|Kurzhanteln|Leicht|squat|Breiter Stand, Hantel zwischen den Beinen;Absenken;Aufstehen|Knie nach außen.
wallsit|Wandsitzen (Wdh. = Sekunden)|Beine|Eigengewicht|Leicht|squat|Rücken an der Wand;Oberschenkel waagerecht;Halten|Ruhig atmen.
pistol|Pistol Squat|Beine|Eigengewicht|Schwer|squat|Auf einem Bein stehen;Langsam absenken;Aufstehen|Mit Festhalten beginnen.
boxjump|Box Jumps|Beine|Eigengewicht|Mittel|jump|Vor einer stabilen Box stehen;Mit Schwung hochspringen;Weich landen|Nur auf stabile Boxen.
squatjump|Sprung-Kniebeuge|Beine|Eigengewicht|Mittel|jump|Tief in die Hocke;Explosiv hochspringen;Weich landen|Landung abfedern.
backlunge|Ausfallschritt rückwärts|Beine|Kurzhanteln|Leicht|lunge|Schritt nach hinten;Knie absenken;Zurückdrücken|Oberkörper aufrecht.
sidelunge|Seitlicher Ausfallschritt|Beine|Eigengewicht|Leicht|lunge|Großer Schritt zur Seite;Hüfte nach hinten, Knie beugen;Zurückdrücken|Fuß bleibt flach.
abduct|Hüftabduktion an der Maschine|Gesäß|Maschine|Leicht|bridge|Sitzend, Beine außen am Polster;Beine nach außen drücken;Langsam zurück|Kontrolliert.
cablekick|Kabel-Kickback|Gesäß|Kabelturm|Leicht|bridge|Fußschlaufe am Knöchel;Bein nach hinten strecken;Zurück|Hüfte stabil.
hipthrustm|Hip Thrust (Maschine)|Gesäß|Maschine|Leicht|bridge|Rücken am Polster;Hüfte nach oben drücken;Senken|Oben kurz anspannen.
slrdl|Einbeiniges Rumänisches Kreuzheben|Gesäß|Kurzhanteln|Mittel|hinge|Auf einem Bein stehen;Oberkörper nach vorn, Bein nach hinten;Aufrichten|Hüfte bleibt gerade.
goodmorning|Good Mornings|Gesäß|Langhantel|Mittel|hinge|Stange im Nacken;Hüfte nach hinten schieben;Aufrichten|Mit leichtem Gewicht.
frogpump|Frog Pumps|Gesäß|Eigengewicht|Leicht|bridge|Fußsohlen zusammen, Knie offen;Hüfte heben;Senken|Gesäß anspannen.
donkey|Donkey Kicks|Gesäß|Eigengewicht|Leicht|bridge|Vierfüßlerstand;Ein Bein nach oben strecken;Zurück|Rücken stabil.
hydrant|Fire Hydrants|Gesäß|Eigengewicht|Leicht|bridge|Vierfüßlerstand;Knie seitlich anheben;Zurück|Becken ruhig.
russian|Russian Twist|Core|Eigengewicht|Mittel|twist|Sitzen, Oberkörper zurück;Rumpf nach links und rechts drehen;Spannung halten|Füße anheben für mehr Intensität.
climber|Mountain Climbers|Core|Eigengewicht|Mittel|climber|Hoher Stütz;Knie abwechselnd zur Brust ziehen;Tempo halten|Hüfte nicht hochziehen.
deadbug|Dead Bug|Core|Eigengewicht|Leicht|crunch|Rückenlage, Arme und Beine hoch;Gegengleich absenken;Wechseln|Unterer Rücken bleibt am Boden.
birddog|Bird Dog|Core|Eigengewicht|Leicht|plank|Vierfüßlerstand;Gegengleich Arm und Bein strecken;Zurück|Hüfte gerade.
sideplank|Seitstütz (Wdh. = Sekunden)|Core|Eigengewicht|Mittel|plank|Auf dem Unterarm seitlich stützen;Hüfte heben;Halten|Körper in einer Linie.
abwheel|Bauchroller|Core|Eigengewicht|Schwer|plank|Kniend, Rad vor den Knien;Nach vorn rollen;Zurückziehen|Nicht ins Hohlkreuz.
hangleg|Hängendes Beinheben|Core|Klimmzugstange|Schwer|crunch|An der Stange hängen;Beine heben;Kontrolliert senken|Kein Schwung.
bicycle|Fahrrad-Crunches|Core|Eigengewicht|Leicht|crunch|Rückenlage, Hände am Kopf;Ellbogen zum Gegenknie;Wechseln|Langsam und kontrolliert.
situp|Sit-ups|Core|Eigengewicht|Leicht|crunch|Füße aufgestellt;Oberkörper aufrichten;Senken|Nicht am Nacken ziehen.
abmach|Bauchmaschine|Core|Bauchmaschine|Leicht|crunch|Griffe fassen;Oberkörper einrollen;Zurück|Aus dem Bauch arbeiten.
woodchop|Woodchopper|Core|Kabelturm|Mittel|twist|Seil diagonal;Von oben nach unten ziehen, Rumpf drehen;Zurück|Hüfte mitdrehen.
pallof|Pallof Press|Core|Kabelturm|Leicht|plank|Seitlich zum Kabel stehen;Griff vor die Brust, dann strecken;Zurück|Rumpf gegen die Drehung stabil.
hollow|Hollow Hold (Wdh. = Sekunden)|Core|Eigengewicht|Mittel|plank|Rückenlage, Beine und Schultern anheben;Rücken bleibt am Boden;Halten|Bei Rückenproblemen Beine höher.
flutter|Flutter Kicks|Core|Eigengewicht|Leicht|crunch|Rückenlage, Beine leicht angehoben;Abwechselnd kleine Kicks;Rücken am Boden|Kurze, schnelle Bewegungen.
vups|V-Ups|Core|Eigengewicht|Schwer|crunch|Rückenlage;Arme und Beine gleichzeitig zur Mitte heben;Senken|Kontrolliert.
plankleg|Plank mit Beinheben (Wdh. = Sekunden)|Core|Eigengewicht|Mittel|plank|Unterarmstütz;Abwechselnd ein Bein heben;Hüfte ruhig|Nicht verdrehen.
burpee|Burpees|Ganzkörper|Eigengewicht|Schwer|jump|Hocke, Hände auf den Boden;Beine nach hinten, Liegestütz;Aufspringen|Tempo anpassen.
thruster|Thruster|Ganzkörper|Kurzhanteln|Mittel|squat|Hanteln an den Schultern;Kniebeuge;Aufstehen und nach oben drücken|Fließende Bewegung.
cleanpress|Umsetzen und Drücken|Ganzkörper|Kurzhanteln|Schwer|hinge|Hanteln vom Boden;Zu den Schultern reißen;Überkopf drücken|Technik zuerst leicht lernen.
snatch|Kettlebell Snatch|Ganzkörper|Kettlebell|Schwer|swing|Kettlebell zwischen den Beinen;Explosiv nach oben ziehen;Oben fangen|Erst Swings üben.
getup|Turkish Get-up|Ganzkörper|Kettlebell|Schwer|hinge|Liegend Gewicht über der Schulter;Schritt für Schritt aufstehen;Rückwärts hinlegen|Langsam, mit leichtem Gewicht.
farmer|Farmer's Walk|Ganzkörper|Kurzhanteln|Leicht|squat|Schwere Hanteln greifen;Aufrecht gehen;Spannung halten|Schultern unten.
bearcrawl|Bear Crawl|Ganzkörper|Eigengewicht|Mittel|climber|Auf Händen und Füßen, Knie knapp über dem Boden;Gegengleich vorwärts krabbeln;Rücken flach|Kurze Strecken.
ropes|Battle Ropes|Ganzkörper|Eigengewicht|Mittel|swing|Seilenden greifen;Abwechselnd Wellen schlagen;Tempo halten|Leicht in die Knie.
rower|Rudergerät|Ganzkörper|Rudermaschine|Mittel|row|Beine drücken;Oberkörper zurück, Griff zum Bauch;Zurückgleiten|Reihenfolge: Beine, Rücken, Arme.
jumprope|Seilspringen|Cardio|Eigengewicht|Leicht|jump|Seil schwingen;Kleine Sprünge;Gleichmäßig weiter|Auf den Fußballen landen.
jacks|Hampelmänner|Cardio|Eigengewicht|Leicht|jump|Arme und Beine öffnen;Zurück in die Mitte;Rhythmisch wiederholen|Weich landen.
highknees|High Knees|Cardio|Eigengewicht|Leicht|jump|Auf der Stelle laufen;Knie hoch ziehen;Tempo halten|Aufrecht bleiben.
treadmill|Laufband|Cardio|Maschine|Leicht|jump|Locker beginnen;Tempo steigern;Zum Schluss auslaufen|Nicht festhalten.
stairs|Treppensteigen|Cardio|Eigengewicht|Leicht|lunge|Stufen hochsteigen;Ruhig atmen;Zurück langsam gehen|Geländer nutzen.
catcow|Katze-Kuh|Mobilität|Eigengewicht|Leicht|plank|Vierfüßlerstand;Rücken runden und strecken;Im Atemrhythmus|Sanft bewegen.
hipflex|Hüftbeuger-Dehnung|Mobilität|Eigengewicht|Leicht|lunge|Ausfallschritt-Position;Hüfte nach vorn schieben;20–30 Sekunden halten|Rücken aufrecht.
forwardfold|Vorbeuge|Mobilität|Eigengewicht|Leicht|stretch|Hüftbreit stehen;Mit gerundetem Rücken nach unten rollen;Locker hängen lassen|Knie leicht gebeugt.
childpose|Kindhaltung|Mobilität|Eigengewicht|Leicht|stretch|Auf die Fersen setzen;Arme nach vorn strecken;Tief atmen|Entspannt halten.
shouldercircle|Schulterkreisen|Mobilität|Eigengewicht|Leicht|raise|Aufrecht stehen;Schultern groß kreisen;Richtung wechseln|Zum Aufwärmen.
armcircle|Armkreisen|Mobilität|Eigengewicht|Leicht|raise|Arme seitlich ausstrecken;Kleine, dann große Kreise;Richtung wechseln|Zum Aufwärmen.
hipcircle|Hüftkreisen|Mobilität|Eigengewicht|Leicht|twist|Hände an die Hüfte;Große Kreise;Richtung wechseln|Zum Aufwärmen.
legswing|Beinschwingen|Mobilität|Eigengewicht|Leicht|calf|An einer Wand abstützen;Bein locker vor und zurück schwingen;Wechseln|Kontrolliert.
quadstretch|Oberschenkel-Dehnung|Mobilität|Eigengewicht|Leicht|stretch|Fuß zum Gesäß ziehen;Knie zeigen nach unten;20–30 Sekunden halten|Gleichgewicht halten.
chestopen|Brustöffner|Mobilität|Eigengewicht|Leicht|press|Hände hinter dem Rücken verschränken;Arme nach hinten oben ziehen;Halten|Nicht ins Hohlkreuz.
declbb|Negativbankdrücken|Brust|Langhantel|Schwer|bench|Auf der Negativbank fixieren;Stange zur unteren Brust senken;Hochdrücken|Immer mit Spotter.
cablecrossl|Kabel-Fliegende von unten|Brust|Kabelturm|Mittel|bench|Kabel unten einstellen;Arme nach oben zusammenführen;Kontrolliert zurück|Schwung vermeiden.
smithinc|Schrägbankdrücken Smith-Maschine|Brust|Smith-Maschine|Mittel|bench|Bank auf 30° stellen;Zur oberen Brust senken;Drücken|Ellbogen nicht zu weit außen.
dbpullover|Pullover mit Kurzhantel|Brust|Kurzhanteln|Mittel|bench|Hantel über der Brust halten;Bogenförmig hinter den Kopf führen;Zurück über die Brust|Rumpf fest.
landmine|Landmine Press|Schultern|Langhantel|Mittel|press|Stangenende fixieren;Auf Schulterhöhe halten;Schräg nach oben drücken|Rumpf anspannen.
rowm|Rudermaschine sitzend|Rücken|Rudermaschine|Leicht|row|Brust an das Pad;Griffe zum Körper ziehen;Langsam strecken|Schulterblätter zusammen.
latwide|Latzug breit|Rücken|Latzugturm|Leicht|pull|Breiter Griff;Stange zur oberen Brust;Langsam hoch|Kein Schwung.
latreverse|Latzug im Untergriff|Rücken|Latzugturm|Mittel|pull|Untergriff schulterbreit;Zur Brust ziehen;Strecken|Bizeps hilft mit.
assistedpu|Assistierte Klimmzüge|Rücken|Maschine|Leicht|pull|Gewicht einstellen;Hochziehen;Ablassen|Weniger Hilfe = schwerer.
invrow|Körperrudern (Australian Pull-up)|Rücken|Eigengewicht|Leicht|row|Unter der Stange liegen;Brust zur Stange ziehen;Ablassen|Körper bleibt gerade.
trapdl|Trap-Bar-Kreuzheben|Rücken|Langhantel|Mittel|hinge|In der Trap-Bar stehen;Heben;Ablassen|Einsteigerfreundlich.
shrugbb|Shrugs mit Langhantel|Schultern|Langhantel|Leicht|press|Stange vor den Oberschenkeln;Schultern hoch;Senken|Arme gestreckt.
revflym|Reverse Fly an der Butterfly|Schultern|Butterfly|Leicht|raise|Brust ans Pad;Arme nach hinten öffnen;Zurück|Schulterblätter zusammen.
supermans|Superman|Rücken|Eigengewicht|Leicht|bridge|Bauchlage;Arme und Beine anheben;Halten und ablegen|Nacken neutral.
bandpull|Band-Pull-Apart|Schultern|Eigengewicht|Leicht|raise|Band auf Brusthöhe;Arme auseinanderziehen;Zurück|Schultern unten.
smithohp|Schulterdrücken Smith-Maschine|Schultern|Smith-Maschine|Leicht|press|Sitzend, Stange auf Schulterhöhe;Hochdrücken;Absenken|Rücken an die Lehne.
shoulderm|Schulterpresse (Maschine)|Schultern|Schulterpresse|Leicht|press|Sitz einstellen;Griffe nach oben drücken;Kontrolliert zurück|Nicht ins Hohlkreuz.
pushpress|Push Press|Schultern|Langhantel|Schwer|press|Leicht in die Knie;Mit Beinschwung hochdrücken;Fangen|Technik üben.
cableface|Face Pull am Kabelturm|Schultern|Kabelturm|Leicht|raise|Seil auf Gesichtshöhe;Zum Gesicht ziehen;Zurück|Ellbogen hoch.
conc|Konzentrations-Curls|Bizeps|Kurzhanteln|Leicht|curl|Ellbogen am Oberschenkel;Hantel beugen;Langsam senken|Sauber statt schwer.
cablecurlrope|Kabel-Hammer-Curls|Bizeps|Kabelturm|Leicht|curl|Seil greifen;Beugen;Zurück|Handgelenke gerade.
skull|Stirndrücken|Trizeps|Langhantel|Mittel|pushdown|Rückenlage, Stange über der Stirn;Ellbogen beugen;Strecken|Ellbogen zeigen nach oben.
tricepext|Trizepsdrücken über Kopf|Trizeps|Kabelturm|Mittel|pushdown|Seil hinter dem Kopf;Nach vorn strecken;Zurück|Ellbogen nah am Kopf.
benchdip|Bank-Dips|Trizeps|Eigengewicht|Leicht|dip|Hände auf der Bank;Hüfte absenken;Hochdrücken|Schultern schonen.
pushdownbar|Trizepsdrücken mit Stange|Trizeps|Kabelturm|Leicht|pushdown|Stange greifen;Nach unten strecken;Zurück|Ellbogen fest.
legpress45|Beinpresse 45°|Beine|Beinpresse|Leicht|squat|Füße schulterbreit;Absenken bis ca. 90°;Drücken|Knie nicht durchstrecken.
legpressh|Beinpresse hohe Fußstellung|Gesäß|Beinpresse|Leicht|squat|Füße hoch auf der Platte;Absenken;Drücken|Gesäß stärker beansprucht.
hackmach|Hack-Squat|Beine|Maschine|Mittel|squat|Schultern ans Polster;Absenken;Hochdrücken|Fersen am Boden.
legextm|Beinstrecker (Maschine)|Beine|Beinstrecker|Leicht|legext|Sitz einstellen;Beine strecken;Langsam senken|Nicht schleudern.
revlunge|Rückwärts-Ausfallschritt|Beine|Eigengewicht|Leicht|lunge|Schritt nach hinten;Knie absenken;Zurück|Gleichgewicht halten.
walklunge|Gehende Ausfallschritte|Beine|Kurzhanteln|Mittel|lunge|Großer Schritt;Absenken;Nächster Schritt|Rumpf stabil.
airsquat|Kniebeuge ohne Gewicht|Beine|Eigengewicht|Leicht|squat|Füße schulterbreit;Absenken;Aufstehen|Gut zum Aufwärmen.
rdldb|Rumänisches Kreuzheben Kurzhanteln|Gesäß|Kurzhanteln|Leicht|hinge|Hanteln vor den Oberschenkeln;Hüfte zurück;Aufrichten|Rücken gerade.
sldl|Einbeiniges Kreuzheben|Gesäß|Kurzhanteln|Mittel|hinge|Auf einem Bein;Oberkörper nach vorn;Aufrichten|Blick nach unten.
hipabd|Hüftabduktion (Maschine)|Gesäß|Maschine|Leicht|legext|Sitz einstellen;Beine nach außen drücken;Zurück|Gleichmäßig.
hipadd|Hüftadduktion (Maschine)|Beine|Maschine|Leicht|legext|Sitz einstellen;Beine zusammenführen;Zurück|Kontrolliert.
singlebridge|Einbeinige Glute Bridge|Gesäß|Eigengewicht|Mittel|bridge|Ein Fuß aufgestellt;Hüfte heben;Senken|Becken gerade.
calfbw|Wadenheben einbeinig|Beine|Eigengewicht|Leicht|calf|Auf einem Bein stehen;Hochdrücken;Senken|Festhalten erlaubt.
sissy|Sissy Squat|Beine|Eigengewicht|Schwer|squat|Festhalten;Knie nach vorn schieben;Zurück|Nur für Fortgeschrittene.
zercher|Zercher Squat|Beine|Langhantel|Schwer|squat|Stange in den Ellenbeugen;Absenken;Aufstehen|Ellbogen schützen.
gobletlunge|Goblet-Ausfallschritt|Beine|Kettlebell|Mittel|lunge|Gewicht vor der Brust;Schritt;Zurück|Aufrecht bleiben.
mtnclimb|Bergsteiger|Core|Eigengewicht|Mittel|climber|Hoher Stütz;Knie abwechselnd zur Brust;Tempo halten|Hüfte tief.
cablewood|Holzfäller am Kabel|Core|Kabelturm|Mittel|twist|Seil hoch;Diagonal nach unten ziehen;Zurück|Hüfte dreht mit.
reverseplank|Umgekehrter Stütz|Core|Eigengewicht|Leicht|plank|Rücken zum Boden gestützt;Hüfte heben;Halten|Nicht durchhängen.
backext|Rückenheben (Bauchlage)|Rücken|Eigengewicht|Leicht|bridge|Bauchlage;Oberkörper anheben;Senken|Nacken neutral.
kbsnatch|Kettlebell-Snatch|Ganzkörper|Kettlebell|Schwer|swing|Hüftschwung;Nach oben reißen;Kontrolliert ablassen|Leichte Kettlebell.
kbclean|Kettlebell Clean|Ganzkörper|Kettlebell|Mittel|swing|Hüftschwung;Zur Schulter ziehen;Ablassen|Nah am Körper.
rowerg|Rudergerät (Cardio)|Cardio|Rudermaschine|Mittel|row|Beine, dann Rücken, dann Arme;Griff zur Brust;Zurück in umgekehrter Reihenfolge|Technik vor Tempo.
bike|Ergometer|Cardio|Maschine|Leicht|squat|Sattel einstellen;Locker treten;Zum Schluss ausrollen|Sattelhöhe prüfen.
crosstr|Crosstrainer|Cardio|Maschine|Leicht|climber|Aufrecht stehen;Gleichmäßig schreiten;Auslaufen|Nicht festkrallen.
jackjump|Hampelmann|Cardio|Eigengewicht|Leicht|jump|Beine und Arme öffnen;Zurück springen;Rhythmus halten|Weich landen.
sled|Schlitten schieben|Ganzkörper|Maschine|Mittel|lunge|Griffe fassen;Vorgebeugt schieben;Schritte|Rücken gerade.
hamstretch|Beinrückseite dehnen|Mobilität|Eigengewicht|Leicht|stretch|Bein vorn ausstrecken;Oberkörper vorbeugen;Halten|Rücken gerade.
tricepstretch|Trizeps-Dehnung|Mobilität|Eigengewicht|Leicht|stretch|Arm hinter den Kopf;Ellbogen sanft ziehen;Halten|Nicht ruckartig.
shoulderstretch|Schulter-Dehnung quer|Mobilität|Eigengewicht|Leicht|stretch|Arm quer vor die Brust;Mit dem anderen Arm ziehen;Halten|Schultern unten.
chestdoor|Brustdehnung am Türrahmen|Mobilität|Eigengewicht|Leicht|stretch|Unterarm am Rahmen;Körper nach vorn drehen;Halten|Nicht überdehnen.
pigeon|Taube (Gesäßdehnung)|Mobilität|Eigengewicht|Leicht|stretch|Ein Bein vor dem Körper abwinkeln;Oberkörper senken;Halten|Sanft bleiben.
calfstretch|Wadendehnung an der Wand|Mobilität|Eigengewicht|Leicht|stretch|Hände an die Wand;Ein Bein nach hinten;Ferse am Boden, halten|Gerade Linie.
worldgreat|World’s Greatest Stretch|Mobilität|Eigengewicht|Leicht|lunge|Ausfallschritt;Hand neben den Fuß;Arm zur Decke drehen|Langsam.
thoracic|Brustwirbelsäulen-Rotation|Mobilität|Eigengewicht|Leicht|twist|Vierfüßlerstand;Hand hinter den Kopf;Aufdrehen|Hüfte ruhig.
inchworm|Inchworm|Mobilität|Eigengewicht|Leicht|push|Vorbeugen;Mit den Händen nach vorn laufen;Zurückgehen|Beine fast gestreckt.
anklemob|Sprunggelenk-Mobilisation|Mobilität|Eigengewicht|Leicht|calf|Fuß vor die Wand;Knie nach vorn schieben;Ferse bleibt unten|Sanft.
foamroll|Faszienrolle oberer Rücken|Mobilität|Eigengewicht|Leicht|stretch|Rolle unter dem oberen Rücken;Langsam rollen;Schmerzpunkte meiden|Nicht auf der Lendenwirbelsäule.`;
export const EXTRA=L.split('\n').map(l=>{const[id,n,m,e,lv,p,s,t]=l.split('|');return{id,n,m,e,l:lv,p,s:s.split(';'),t}});
