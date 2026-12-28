const pin=(icon,title,x,y,z,atX,atZ,face,range=1.1)=>({icon,title,x,y,z,at:{x:atX,z:atZ},face,range})
export const stations={
  wake:pin('alarm','Wecken',-2.58,1.14,-3.18,-3.47,-.48,3.10,1.7),
  sleep:pin('moon','Ins Bett bringen',-4.01,1.06,-2.51,-3.47,-.48,3.10,1.7),
  food:pin('food','Essen holen',4.85,1.74,-2.79,3.49,-1.78,1.92,1.42),
  water:pin('water','Trinken lassen',2.12,1.61,-3.40,1.35,-1.83,2.19,1.28),
  desk:pin('desk','Tastatur besetzen',-.12,1.95,-3.50,.65,-2.55,-2.89,1.48),
  sofa:pin('sofa','Kuscheln',-4.70,1.21,2.29,-3.78,2.62,-1.55,1.23),
  play:pin('play','Wolle jagen',1.24,.63,1.62,1.19,2.15,3.13,1.5),
  cup:pin('cup','Tasse schubsen',-2.45,1.14,2.81,-2.56,1.44,.2,1.14),
  box:pin('box','In den Karton',-.94,.82,3.47,-.95,2.39,.01,1.07),
  tower:pin('tower','Hochklettern',4.41,2.14,2.02,3.36,3.08,1.57,1.56),
  fish:pin('fish','Snack einfordern',4.95,.67,.04,4.14,.36,1.86,1.23),
  pet:pin('heart','Schnurren',0,2.28,0,0,0,0,1.1),
  catch:pin('play','Knäuel fangen',1,.65,1,1,1,0,.49)
}

export const keepsakes={
  wake:['alarm','Weckdienst','Weck deinen Menschen mit einem Miau oder ein paar Pfotenschritten.'],
  food:['food','Frühstücksclub','Ruf am Kühlschrank nach deinem Menschen.'],
  water:['water','Wasser marsch','Erinnere am Spülbecken ans Trinken.'],
  desk:['desk','Pfoten auf die Tasten','Beende eine lange Schreibtischschicht.'],
  play:['play','Wollprofi','Fang alle drei Würfe.'],
  sofa:['sofa','Heizdecke','Kuschel auf dem Sofa.'],
  pet:['heart','Schnurrmotor','Lass dich von deinem Menschen kraulen.'],
  fish:['fish','Personal geschult','Bestell einen Snack am Napf.'],
  cup:['cup','Schwerkraft geprüft','Schubs die gelbe Tasse vom Tisch.'],
  box:['box','Passt genau','Versteck dich im Karton.'],
  tower:['tower','Hoch hinaus','Klettere auf den Kratzbaum.'],
  sleep:['moon','Gute Nacht','Bring deinen Menschen ins Bett.']
}

const wishes=['play','sofa','pet','fish','tower','box']
export const wishText={
  play:'Eine Runde Wolle',sofa:'Kuscheln auf dem Sofa',pet:'Ein bisschen Schnurren',fish:'Die Katze verwöhnen',
  tower:'Deinen höchsten Sprung sehen',box:'Verstecken spielen'
}
export const catCopy=[
  'Milo hält Weckzeiten für Verhandlungssache.',
  'Pip kommt auch in die kleinsten Kartons.',
  'Momo hinterlässt überall ein bisschen Flausch.',
  'Suki hat zu allem eine Meinung. Miau.',
  'Lear schleicht auf leisen Pfoten durchs Haus.',
  '„I am no fat i am fluffy“'
]
export const original=()=>({version:1,day:1,cat:4,name:'Alex',gender:'man',lang:'en',album:[],hearts:0,round:null,sound:true,music:true,track:'paws'})
export function newDay(day){
  const n=day-1
  return {day,wish:wishes[n%wishes.length],clock:395+5*(n%4),food:25+7*(n%4),water:36-6*(n%4),mood:43+4*(n%3),
    energy:91-3*(n%3),done:[],shift:false,finished:false,meows:0,jumps:0,catches:0,earned:0,bonus:[]}
}
const clamp=v=>Math.min(100,Math.max(0,Math.round(v)))
const care={
  wake:[45,0,0,6,6],food:[85,90,-4,4,8],water:[60,0,90,3,7],
  shift:[224,0,0,-12,-29],desk:[91,0,0,10,26],break:[67,0,0,7,19],
  play:[147,-3,-5,44,-6],sofa:[139,0,0,29,30],pet:[45,0,0,15,7],
  fish:[42,0,0,9,1],cup:[21,0,0,-3,1],box:[24,0,0,9,0],tower:[30,0,0,5,0],
  sleep:[60,0,0,3,21]
}
export const meters=['food','water','mood','energy']
export const meterText={food:'Sättigung',water:'Wasser',mood:'Laune',energy:'Energie'}
const german={
  stationTitles:Object.fromEntries(Object.entries(stations).map(([id,s])=>[id,s.title])),
  keepsakes,wishText,catCopy,meterText
}
const english={
  stationTitles:{
    wake:'Wake up',sleep:'Tuck in',food:'Get food',water:'Get water',desk:'Sit on keys',
    sofa:'Snuggle',play:'Chase yarn',cup:'Tip the mug',box:'Hop in',tower:'Climb up',
    fish:'Order a snack',pet:'Purr',catch:'Catch the yarn'
  },
  keepsakes:{
    wake:['alarm','Wake-up call','Wake your human with a meow or a few paw steps.'],
    food:['food','Breakfast club','Call your human over to the fridge.'],
    water:['water','Water break','Remind your human to drink at the sink.'],
    desk:['desk','Paws on keys','Take over the keyboard to end a long shift.'],
    play:['play','Yarn champ','Catch all three throws.'],
    sofa:['sofa','Living blanket','Snuggle up on the sofa.'],
    pet:['heart','Purr machine','Get your human to scratch behind your ears.'],
    fish:['fish','Staff training','Order a snack at your bowl.'],
    cup:['cup','Gravity works','Knock the yellow mug off the table.'],
    box:['box','Perfect fit','Hide in the cardboard box.'],
    tower:['tower','Top cat','Climb to the top of the cat tree.'],
    sleep:['moon','Good night','Tuck your human into bed.']
  },
  wishText:{
    play:'Play catch',sofa:'Snuggle on the sofa',pet:'Hear you purr',
    fish:'Spoil you with a snack',tower:'See your highest jump',box:'Play hide-and-seek'
  },
  catCopy:[
    'Milo thinks wake-up times are negotiable.',
    'Pip fits in even the tiniest box.',
    'Momo leaves a little fluff everywhere.',
    'Suki has an opinion on everything. Meow.',
    'Lear slips through the house on silent paws.',
    '“I am no fat i am fluffy”'
  ],
  meterText:{food:'Fullness',water:'Hydration',mood:'Mood',energy:'Energy'}
}
export const wordsFor=lang=>lang==='de'?german:english
export const keepsakesFor=lang=>wordsFor(lang).keepsakes
export function complete(r,id){
  const [elapsed,...effects]=care[id]
  const first=!r.done.includes(id)
  const minutes=first?elapsed:Math.min(elapsed,58)
  for(const [i,key] of meters.entries()){
    const use=(minutes/60)*[3.2,3.9,.85,2.35][i]
    r[key]=clamp(r[key]+effects[i]*(first||i<2?1:.65)-use)
  }
  if(id==='shift')r.shift=true
  if(id==='desk'||id==='break')r.shift=false
  if(first)r.done.push(id)
  r.clock=Math.min(21*60+45,r.clock+minutes)
  if(id==='sleep'){
    r.clock=Math.max(21*60+15,r.clock)
    r.finished=true
    r.earned=rating(r).filter(v=>v.ok).length
  }
  return first
}
export function readyToSleep(r){
  return r.done.includes('wake')&&(r.clock>=17*60||['food','water','desk','play','sofa'].every(id=>r.done.includes(id)))
}
export function active(r,id){
  const has=k=>r.done.includes(k)
  if(r.finished)return false
  if(id==='wake')return !has('wake')
  if(id==='sleep')return readyToSleep(r)
  if(['cup','box','tower'].includes(id))return id!=='cup'||!has('cup')
  if(!has('wake'))return false
  if(id==='desk')return r.shift
  if(id==='catch')return r.catches>0&&r.catches<3
  return true
}
export function recommend(r){
  const has=k=>r.done.includes(k)
  if(!has('wake'))return 'wake'
  if(r.shift)return 'desk'
  if(r.catches>0&&r.catches<3)return 'catch'
  if(!has('water')&&!has('food'))return r.food<=r.water?'food':'water'
  if(!has('food')||r.food<39)return 'food'
  if(!has('water')||r.water<38)return 'water'
  if(!has(r.wish))return r.wish
  if(r.day===1){
    if(!has('play'))return 'play'
    if(!has('sofa'))return 'sofa'
  }
  if(r.energy<43)return 'sofa'
  if(readyToSleep(r)&&r.mood>=61)return 'sleep'
  if(!has('play')&&r.mood<60&&r.day%2===0)return 'play'
  if(!has('sofa')&&(r.energy<69||r.day%3===0))return 'sofa'
  if(!has('pet')&&r.mood<70)return 'pet'
  return !has('play')&&r.day%3===1?'play':'sofa'
}
export function rating(r,lang='en'){
  const de=lang==='de'
  return [
    {icon:'food',label:de?'Satt und genug getrunken':'Full and hydrated',ok:r.food>=34&&r.water>=34},
    {icon:'energy',label:de?'Pause vom Bildschirm':'Took a screen break',ok:r.done.includes('desk')||r.done.includes('break')},
    {icon:'heart',label:de?'Tageswunsch erfüllt':'Got today’s wish',ok:r.done.includes(r.wish)&&r.mood>=60}
  ]
}
export function wording(id,r,name,lang='en'){
  const who=name||'Alex'
  if(lang!=='de')switch(id){
    case 'wake':return ['Wake '+who+' up','Your human is still asleep']
    case 'food':return [r.done.includes(id)?'Get more toast':'Head to the fridge',who+' is hungry']
    case 'water':return ['Turn on the tap',who+' is thirsty']
    case 'desk':return ['Claim the keyboard','Time for a screen break']
    case 'sofa':return ['Snuggle on the sofa',who+' needs a break']
    case 'play':return ['Play with yarn','Your human needs exercise']
    case 'pet':return ['Purr for '+who,'Time for ear scratches']
    case 'fish':return ['Order a snack','Your bowl is waiting']
    case 'catch':return ['Catch the yarn',r.catches+' of 3 caught']
    case 'sleep':return ['Tuck '+who+' in','Bedtime for your human']
    default:return [english.stationTitles[id],'Cat business']
  }
  switch(id){
    case 'wake':return [who+' wecken','Schlafmütze auf zwei Beinen']
    case 'food':return [r.done.includes(id)?'Noch einen Toast holen':'Zum Kühlschrank',who+' hat Hunger']
    case 'water':return ['Zum Wasserhahn',who+' hat Durst']
    case 'desk':return ['Tastatur besetzen','Zeit für eine Bildschirmpause']
    case 'sofa':return ['Aufs Sofa kuscheln',who+' braucht eine Pause']
    case 'play':return ['Mit Wolle spielen','Ein bisschen Bewegung tut gut']
    case 'pet':return ['Bei '+who+' schnurren','Eine Runde Kraulen']
    case 'fish':return ['Snack einfordern','Dein Napf wartet']
    case 'catch':return ['Knäuel fangen',r.catches+' von 3 gefangen']
    case 'sleep':return [who+' ins Bett bringen','Feierabend für deinen Menschen']
    default:return [stations[id].title,'Katzensache']
  }
}
export function hourText(t){
  const num=n=>String(n).padStart(2,'0')
  return num(Math.floor(t/60)%24)+':'+num(Math.floor(t)%60)
}
