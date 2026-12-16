// Experimental voice transport; requires an authenticated same-origin SDP endpoint.
export async function connectBanagarVoice({token,onEvent=()=>{},endpoint='/api/realtime/call'}={}){
 if(!token) throw new Error('Authentication required');
 const pc=new RTCPeerConnection();
 const audio=document.createElement('audio');
 audio.autoplay=true;
 let stream;
 const close=()=>{stream?.getTracks().forEach(t=>t.stop());pc.close();audio.srcObject=null;};
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
 for(const track of stream.getTracks())pc.addTrack(track,stream);
 pc.ontrack=e=>{audio.srcObject=e.streams[0];audio.play().catch(()=>{});};
 const dc=pc.createDataChannel('oai-events');
 dc.onmessage=e=>{try{onEvent(JSON.parse(e.data));}catch{}};
 const offer=await pc.createOffer();
 await pc.setLocalDescription(offer);
 const response=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/sdp'},body:offer.sdp,signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw new Error('Voice connection failed: '+response.status);
 await pc.setRemoteDescription({type:'answer',sdp:await response.text()});
 return {close,mute(value){stream.getAudioTracks().forEach(t=>t.enabled=!value);},audio};
 }catch(error){close();throw error;}
}
