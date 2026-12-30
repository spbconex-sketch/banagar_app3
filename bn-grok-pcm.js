class BanagarPCM extends AudioWorkletProcessor{
 constructor(){super();this.buf=new Float32Array(2048);this.ptr=0}
 process(inputs){const input=inputs[0]?.[0];if(!input)return true;for(let i=0;i<input.length;i++){this.buf[this.ptr++]=input[i];if(this.ptr===this.buf.length){const b=this.buf;this.port.postMessage(b,[b.buffer]);this.buf=new Float32Array(2048);this.ptr=0}}return true}
}
registerProcessor('banagar-grok-pcm',BanagarPCM)
