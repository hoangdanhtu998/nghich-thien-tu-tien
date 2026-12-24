import wind from './sound/wind.wav?inline';
import cut from './sound/cut.wav?inline';
import hit from './sound/hit.wav?inline';
import dive from './sound/dash.wav?inline';
import storm from './sound/storm.wav?inline';
import gem from './sound/gem.wav?inline';
import bolt from './sound/bolt.wav?inline';

export function soundscape(){
  const clips={};
  for(const [name,url] of Object.entries({wind,slash:cut,hit,dash:dive,storm,upgrade:gem,bolt})){
    const clip=new Audio(url);
    clip.volume=({wind:.48,slash:.43,hit:.19,dash:.42,storm:.52,upgrade:.56,bolt:.24})[name];
    clip.loop=name==='wind';
    clips[name]=clip;
  }
  function play(name){
    const audio=clips[name];
    if(!audio||document.hidden)return;
    if(name!=='wind')audio.currentTime=0;
    audio.play().catch(()=>{});
  }
  return {play,stop:()=>Object.values(clips).forEach(a=>a.pause())};
}
