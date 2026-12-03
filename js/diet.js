// Automatische Erkennung von Ernährungsformen und Allergenen anhand der Zutatennamen (ohne Gewähr).
const MEAT=/hähnchen|huhn|hühner|pute|rind|schwein|hack|steak|schinken|salami|bacon|speck|bratwurst|döner|lachs|thunfisch|forelle|kabeljau|sardine|garnele|fisch|sushi|lasagne|gyros/i;
const EGG=/\bei\b|eiweiß|mayo|pfannkuchen|kuchen|croissant/i;
const DAIRY=/milch|quark|skyr|joghurt|käse|mozzarella|feta|parmesan|gouda|butter|sahne|whey|\beis\b|nougat|buttermilch|lasagne|croissant|kuchen|pfannkuchen/i;
const HONEY=/honig/i;
const GLUTEN=/mehl|nudeln|brot|brötchen|toast|baguette|tortilla|wrap|couscous|bulgur|knäcke|müsli|cornflakes|hafer|pizza|keks|kuchen|croissant|pfannkuchen|bier|lasagne|burger|gerste/i;
export const ALLERGENS={Gluten:GLUTEN,Laktose:DAIRY,Ei:EGG,Fisch:/lachs|thunfisch|forelle|kabeljau|sardine|garnele|fisch|sushi/i,Nüsse:/nuss|nüsse|mandel|cashew|haselnuss|erdnuss|walnuss|nougat/i,Soja:/soja|tofu|edamame/i,Sesam:/sesam|tahini/i};
const clean=n=>n.replace(/kokos(milch|öl|raspel)|hafer(drink|milch)|soja(drink|milch)|mandel(drink|milch)|erdnussbutter|kakaobutter/gi,'x');
export function diet(names){const c=names.map(clean),has=re=>c.some(n=>re.test(n));
  const meat=has(MEAT),egg=has(EGG),dairy=has(DAIRY),honey=has(HONEY),gl=has(GLUTEN);
  return{veg:!meat,vegan:!meat&&!egg&&!dairy&&!honey,lf:!dairy,gf:!gl}}
export const allergenHits=(names,sel)=>sel.filter(a=>names.map(clean).some(n=>ALLERGENS[a]?.test(n)));
const DEPT=[['🥬 Obst & Gemüse',/apfel|banane|beere|birne|orange|zitrone|mango|kiwi|ananas|trauben|melone|karotte|zwiebel|knoblauch|paprika|tomate(?!nsauce|nmark)|gurke|salat|spinat|brokkoli|zucchini|aubergine|kürbis|spargel|lauch|sellerie|radieschen|rote bete|kohl|champignon|ingwer|avocado|kartoffel|pilz|mais|erbsen|bohnen(?!, ge)|rucola/i],['🥩 Fleisch & Fisch',/hähnchen|pute|rind|schwein|hack|steak|schinken|salami|bacon|bratwurst|lachs|thunfisch|forelle|kabeljau|sardine|garnele|fisch/i],['🥛 Milch & Eier',/milch|quark|skyr|joghurt|käse|mozzarella|feta|parmesan|gouda|butter|sahne|\bei\b|eiweiß/i],['🍞 Backwaren',/brot|brötchen|toast|baguette|wrap|tortilla|knäcke/i],['🍝 Trockenwaren & Konserven',/reis|nudeln|hafer|mehl|zucker|couscous|quinoa|bulgur|linsen|kichererbsen|bohne|müsli|nuss|nüsse|mandel|chia|samen|öl|sauce|mark|brühe|kokosmilch|honig|sirup|zimt|kakao|schoko|whey|hummus|tofu|senf|pesto|datteln|raspel/i]];
export const dept=n=>(DEPT.find(([,re])=>re.test(n))||['🛒 Sonstiges'])[0];
export const DEPTS=[...DEPT.map(d=>d[0]),'🛒 Sonstiges'];
