/* vídeo grande vira MP4 em até 1080p no próprio aparelho de quem manda, pra caber no banco sem ficar feio */
import {MAX} from './comum.js?v=3';
export const ORIGEM=1000e6, DURA=300; const LEVE=25e6;
const erro=t=>Object.assign(new Error(t),{aviso:t});
export async function ajustaVideo(arq,anda){
  const direto=/^video\/(mp4|webm|quicktime)$/.test(arq.type)&&arq.size<=MAX; let M; try{ M=await import('./lib/mediabunny.min.js'); }catch(e){ if(direto) return arq; throw e; }
  let ent; try{
    ent=new M.Input({source:new M.BlobSource(arq),formats:M.ALL_FORMATS}); const v=await ent.getPrimaryVideoTrack(); if(!v) throw erro('Esse arquivo não tem vídeo.');
    const d=await ent.computeDuration(), cod=v.codec; if(d>DURA) throw erro(`Esse vídeo tem ${Math.ceil(d/60)} minutos. O limite é ${DURA/60}.`);
    if(direto&&arq.size<=LEVE&&cod!=='hevc') return arq;
    let taxa=Math.min(8e6,(MAX*.86*8)/d-130e3); const W=v.displayWidth, H=v.displayHeight;
    for(let vez=0;vez<3;vez++){
      const lado=taxa<1.8e6||vez>1?720:1080, k=Math.min(1,lado/Math.min(W,H),lado*16/9/Math.max(W,H)), w=Math.round(W*k/2)*2, h=Math.round(H*k/2)*2;
      const avc=await M.canEncodeVideo('avc',{width:w,height:h,bitrate:Math.round(taxa)}), sai=new M.Output({format:new M.Mp4OutputFormat({fastStart:'in-memory'}),target:new M.BufferTarget()});
      const c=await M.Conversion.init({input:ent,output:sai,video:{width:w,height:h,fit:'contain',...(avc?{codec:'avc'}:{}),bitrate:Math.round(taxa),...(d>90||vez?{frameRate:30}:{}),forceTranscode:true},audio:{bitrate:128e3},showWarnings:false});
      if(!c.isValid||c.discardedTracks.some(t=>t.track.type==='video')) throw new Error('sem compactador'); c.onProgress=p=>anda?.(Math.min(1,p)); await c.execute();
      const b=new Blob([sai.target.buffer],{type:'video/mp4'}); if(!b.size) throw new Error('vazio'); if(b.size<=MAX) return b; taxa*=MAX/b.size*.75; /* cena difícil passou do tamanho: tenta mais leve */
    }
    throw new Error('ficou grande');
  }catch(e){ if(e.aviso) throw e; console.warn('compactar',e); if(direto) return arq; throw erro(`Esse aparelho não conseguiu compactar o vídeo. Manda um de até ${MAX/1e6} MB, ou tenta num computador com Chrome.`); }
  finally{ ent?.dispose?.(); }
}
