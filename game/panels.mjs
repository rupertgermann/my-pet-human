import {cats} from '../data.mjs'
import {icon} from './icons.mjs'
import {rating,stations,wordsFor} from './day.mjs'

const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(event,ic,text,sub='')=>'<button class="key row" data-do="'+event+'">'+icon(ic)+'<span>'+text+'</span>'+(sub?'<b>'+sub+'</b>':'')+'</button>'
const primary=(event,ic,text)=>'<button class="primary" data-do="'+event+'"><i>'+icon(ic)+'</i><span>'+text+'</span></button>'
const title=text=>'<h2 id="modal-title">'+text+'</h2>'
const footnote=text=>'<p class="footnote">'+text+'</p>'

export function panelHTML(which,{profile,world,saved,cast,people}){
  const de=profile.lang==='de'
  const t=(en,ger)=>de?ger:en
  const {keepsakes,wishText}=wordsFor(profile.lang)
  const r=world?.r,n=safe(profile.name),cat=cats[profile.cat].name
  const woman=profile.gender==='woman'
  const close=which==='end'?'':'<button class="key close" aria-label="'+t('Close','Schließen')+'" data-do="back">'+icon('close',18)+'</button>'
  const album=t('Paw Album','Pfotenalbum')
  const home=t('Title screen','Zum Startbildschirm')
  const help=t('How to play','So spielst du')
  const source=t('Source &amp; license','Quellcode &amp; Lizenz')
  const characters=t('Cat &amp; human','Katze &amp; Mensch')
  const total=Object.keys(keepsakes).length
  if(which==='pause'){
    const lang=t('Language','Sprache')
    const onOff=enabled=>enabled?t('On','An'):t('Off','Aus')
    const languages='<div class="choose-language"><span>'+lang+'</span><div class="languages" role="group" aria-label="'+lang+'">'+
      ['en','de'].map(code=>'<button type="button" lang="'+code+'" data-lang="'+code+'" aria-label="'+(code==='en'?'English':'Deutsch')+'" aria-pressed="'+(code===(de?'de':'en'))+'">'+code.toUpperCase()+'</button>').join('')+'</div></div>'
    const wish='<div class="daily"><i>'+icon(stations[r.wish].icon)+'</i><div><small>'+t(n+'’s wish today','Tageswunsch von '+n)+'</small>'+
      wishText[r.wish]+'</div>'+(r.done.includes(r.wish)?icon('check'):'')+'</div>'
    const track=profile.track==='music'?'Window Seat':'Paws Before Breakfast'
    const switchTitle=t('Switch track','Musikstück wechseln')
    const music='<div class="tunes">'+button('music','music',t('Music','Musik')+'<small>'+track+'</small>',onOff(profile.music))+
      '<button class="key skip" data-do="track" title="'+switchTitle+'" aria-label="'+switchTitle+'">'+icon('skip',21)+'</button></div>'
    const saving=saved?t('This browser saves your game after each action.','Dein Spiel wird nach jeder Aktion in diesem Browser gespeichert.'):
      t('This browser can’t save your game. Keep this tab open to keep playing.','Dieser Browser lässt lokales Speichern gerade nicht zu. Dein Spiel bleibt in diesem Tab erhalten.')
    return close+title(t('Taking a break','Kleine Pause'))+wish+
      button('change','paw',characters)+button('album','star',album,profile.album.length+' / '+total)+
      music+
      button('audio',profile.sound?'sound':'muted',t('Sound','Ton'),onOff(profile.sound))+
      languages+button('help','help',help)+button('title','home',home)+footnote(saving)+
      primary('resume','paw',t('Resume','Weiterspielen'))+
      '<button class="plain" data-do="license">'+source+'</button>'
  }
  if(which==='license'){
    const terms=JSON.parse(document.getElementById('legal').textContent)
    const repo='https://github.com/rupertgermann/my-pet-human',tag=terms.sourceTag
    const download=repo+'/releases/download/'+tag+'/My-Pet-Human.zip'
    const link=(url,caption)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+caption+'</a>'
    const section=(label,content)=>'<details><summary>'+label+'</summary><div class="terms">'+safe(content)+'</div></details>'
    const plain=text=>text.replace(/^#+ /gm,'').replaceAll('**','').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').trim()
    const english=section('English · License 1.0',plain(terms.en))
    const german=section('Deutsch · Lizenz 1.0',plain(terms.de))
    return close+title(source)+'<p>My Pet Human v'+terms.version+' · Rupert Germann</p>'+
      '<div class="downloads">'+link(download,t('Download game &amp; source (ZIP)','Spiel &amp; Quellcode laden (ZIP)'))+
      link(repo+'/tree/'+tag,t('Browse the source on GitHub','Quellcode auf GitHub ansehen'))+'</div>'+
      '<p>'+t('This version includes the editable artwork and audio files. The game is licensed for noncommercial use.',
        'Das ZIP enthält auch die bearbeitbaren Grafik- und Tondateien. Für das Spiel gilt die nichtkommerzielle Lizenz.')+'</p>'+
      (de?german+english:english+german)+section(t('Adoption notice','Freigabeerklärung'),plain(terms.adoption))+
      section(t('Third-party licenses','Lizenzen Dritter'),terms.libraries)+
      footnote(t('Support the game on ','Unterstütze das Spiel auf ')+link('https://patreon.com/rupertgermann','Patreon')+
        t(' or ',' oder ')+link('https://buymeacoffee.com/rupertgermann','Buy Me a Coffee')+'.')+
      primary('back','paw',t('Back','Zurück'))
  }
  if(which==='help'){
    const keys=[
      [t('Walk','Laufen'),'WASD','↑ ↓ ← →'],[t('Run','Schneller laufen'),'Shift'],
      [t('Jump','Springen'),t('Space','Leertaste')],[t('Nearby action','Aktion in der Nähe'),'E'],
      [t('Meow','Miauen'),'M'],[t('Go to your human','Zum Menschen'),'F'],
      [t('Apartment view','Wohnung überblicken'),'Tab'],['Zoom','+','−'],['Pause','Esc']
    ]
    return close+title(help)+'<p>'+t(
      'You’re the cat. When work gets busy, '+n+' forgets to eat, drink and play. Look after '+(woman?'her':'him')+' until bedtime.',
      'Du bist die Katze. Beim Arbeiten vergisst '+n+' schon mal das Essen, Trinken und Spielen. Kümmere dich um '+n+' und bring '+(woman?'sie':'ihn')+' abends ins Bett.'
    )+'</p><p>'+t(
      'Tap a piece of furniture or an icon. Your cat will run over and get to work. The button at the bottom suggests what to do next.',
      'Tippe auf ein Möbelstück oder ein Symbol. Deine Katze läuft hin und legt los. Unten in der Mitte siehst du, was gerade hilft.'
    )+'</p><p class="thumb-tip">'+icon('jump',28)+'<span>'+t(
      'To jump onto the bed, hold the left joystick up and tap the green arrow with your right thumb. Let go of the joystick when you land.',
      'So kommst du aufs Bett. Halte den linken Stick nach oben und tippe mit dem rechten Daumen auf den grünen Pfeil. Lass den Stick bei der Landung los.'
    )+'</span></p><div class="howto">'+keys.map(([label,...buttons])=>'<div><span>'+label+'</span><span>'+buttons.map(k=>'<kbd>'+k+'</kbd>').join('')+'</span></div>').join('')+
      '</div>'+footnote(t('Tap the floor or drag to walk. To catch the yarn, run up to it or tap it. Time only passes when you do something.',
        'Tippe oder ziehe auf dem Boden, um zu laufen. Zum Fangen lauf zum Wollknäuel oder tippe es an. Die Uhr läuft nur durch Aktionen weiter.'))+
      primary('back','check',t('Got it','Alles klar'))
  }
  if(which==='change'){
    const human=t('Your human','Dein Mensch')
    return close+title(characters)+'<div class="choose-again">'+cast()+'</div>'+
      '<label class="rename"><span>'+human+'</span><span class="field"><input id="rename" maxlength="16" spellcheck="false" aria-label="'+t('Change name','Name ändern')+'"><i>'+icon('edit',17)+'</i></span></label>'+
      '<div class="people" role="group" aria-label="'+human+'">'+people()+'</div>'+
      footnote(t('You keep your progress and all your memories.','Der Tag und alle Erinnerungen bleiben erhalten.'))+
      primary('back','paw',t('Continue with ','Weiter mit ')+cat)
  }
  if(which==='album'){
    const count=profile.album.length+t(' of ',' von ')+total+t(' memories',' Erinnerungen')
    const hearts=profile.hearts+' '+(profile.hearts===1?t('heart','Herz'):t('hearts','Herzen'))
    return close+title(album)+'<p>'+count+' · '+hearts+t(' earned',' gesammelt')+'</p>'+
      '<div class="collection">'+Object.entries(keepsakes).map(([k,[ic,text]])=>'<button class="'+(profile.album.includes(k)?'got':'locked')+'" data-sticker="'+k+'" title="'+safe(text)+'">'+icon(ic,32)+safe(text)+'</button>').join('')+
      '</div><p id="clue">'+t('Tap a picture for a hint.','Tippe auf ein Bild, um den Hinweis zu lesen.')+'</p>'+primary('back','paw',t('Back','Zurück'))
  }
  if(which==='end'){
    const hearts=rating(r,profile.lang)
    const thankYou=r.earned===3?t('“You can wake me up again tomorrow.”','„Morgen darfst du mich wieder wecken.“'):
      !hearts[1].ok?t('“Get me off the computer a bit earlier tomorrow?”','„Holst du mich morgen früher vom Rechner weg?“'):
      t('“More snuggles tomorrow?”','„Morgen machen wir’s uns wieder gemütlich.“')
    const meows=r.meows+t(r.meows===1?' meow':' meows',' Mal miaut')
    const jumps=r.jumps+t(r.jumps===1?' jump':' jumps',r.jumps===1?' Sprung':' Sprünge')
    const bonus=r.bonus.length+t(r.bonus.length===1?' new memory':' new memories',r.bonus.length===1?' neue Erinnerung':' neue Erinnerungen')
    return title(t('Good night, ','Gute Nacht, ')+n+'!')+
      '<div class="total-hearts">'+hearts.map(({ok})=>'<i class="'+(ok?'':'dim')+'">'+icon('heart',48)+'</i>').join('')+'</div>'+
      '<p>'+t('Day ','Tag ')+r.day+t(' with ',' mit ')+cat+' · '+r.earned+t(' of 3 hearts',' von 3 Herzen')+'</p>'+
      hearts.map(({ok,label})=>'<div class="result">'+icon(ok?'check':'close',20)+'<span>'+label+'</span></div>').join('')+
      '<div class="summary">'+meows+' · '+jumps+'<br>'+bonus+'</div>'+footnote(thankYou)+
      primary('tomorrow','day',t('Start day '+(r.day+1),'Tag '+(r.day+1)+' starten'))+
      '<button class="plain" data-do="album">'+t('View Paw Album','Pfotenalbum ansehen')+'</button><button class="plain" data-do="title">'+home+'</button>'
  }
  return ''
}
