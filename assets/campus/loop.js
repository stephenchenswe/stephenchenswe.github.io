// The six seconds of fragmented AVC use integral wave cycles. Append another
// copy ahead of the playhead so the decoder never seeks back to frame zero.
// Only adjacent cycles are held. Hosts without source buffers use normal MP4.
export function continuous(video, url, failed) {
  const format = 'video/mp4; codecs="avc1.64002A"';
  let source, buffer, objectURL, segment, cursor=0, inactive=false, direct=false, remaining=[];
  const abort = new AbortController();
  const detach = () => {
    abort.abort();
    video.removeEventListener('timeupdate',pump);
    buffer?.removeEventListener('updateend',pump);
    if(objectURL) URL.revokeObjectURL(objectURL);
    segment = objectURL = buffer = source = null;
    remaining.length = 0;
  };
  function nativeLoop() {
    if(inactive || direct) return;
    direct = true;
    detach();
    video.loop = true;
    video.src = url;
    video.dataset.waterMode = 'native';
  }
  function error() {
    if(inactive)return;
    if(!direct) nativeLoop();
    else failed();
  }
  function pump(){
    if(inactive || direct || !buffer || buffer.updating || source.readyState !== 'open') return;
    try {
      if(remaining.length) { buffer.appendBuffer(remaining.shift()); return; }
      if(!segment)return;
      const ranges=buffer.buffered, t=video.currentTime;
      if(ranges.length && t-ranges.start(0)>14) {
        buffer.remove(0,t-7); return;
      }
      // Reuse small chunks instead of copying and parsing the entire movie
      // on each boundary. At most one asynchronous write is in flight.
      if(!ranges.length || ranges.end(ranges.length-1)-t<5.5) {
        buffer.appendBuffer(segment[cursor]);
        cursor=(cursor+1)%segment.length;
      }
    } catch { nativeLoop(); }
  }
  async function open(){
    if(inactive || direct)return;
    try {
      buffer=source.addSourceBuffer(format);
      buffer.mode='sequence';
      buffer.addEventListener('updateend',pump);
      buffer.addEventListener('error',nativeLoop,{once:true});
      video.addEventListener('timeupdate',pump);
      const response=await fetch(url,{signal:abort.signal});
      if(!response.ok)throw Error('Missing animation');
      if (!response.body) {
        const bytes=await response.arrayBuffer();
        if(!bytes.byteLength)return nativeLoop();
        segment=[bytes];
      } else {
        const reader=response.body.getReader(), chunks=[];
        let size=0;
        // Feed a coalesced stream while retaining a single reusable cycle.
        let batch=[], bytes=0;
        while(!inactive && !direct){
          const {done,value}=await reader.read();
          if(!done){batch.push(value); bytes+=value.byteLength;}
          if(bytes && (done || bytes>=512*1024)){
            const part=new Uint8Array(bytes);
            let offset=0;
            for(const x of batch){part.set(x,offset);offset+=x.byteLength;}
            chunks.push(part);size+=part.byteLength;
            remaining.push(part);batch=[];bytes=0;pump();
          }
          if(done)break;
        }
        if(!size||inactive||direct)return nativeLoop();
        segment=chunks;
      }
      pump();
    }catch{nativeLoop();}
  }
  video.addEventListener('error',error);
  try{
    if(!globalThis.MediaSource?.isTypeSupported(format)) nativeLoop();
    else {
      video.loop=false;
      source=new MediaSource();
      objectURL=URL.createObjectURL(source);
      source.addEventListener('sourceopen',open,{once:true});
      video.src=objectURL;
      video.dataset.waterMode='sequence';
    }
  } catch {nativeLoop();}
  return ()=>{inactive=true;video.removeEventListener('error',error);detach();};
}
