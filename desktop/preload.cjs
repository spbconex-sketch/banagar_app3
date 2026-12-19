'use strict';
const {contextBridge,ipcRenderer}=require('electron');
const invoke=(name,...args)=>ipcRenderer.invoke('bn18:'+name,...args);
contextBridge.exposeInMainWorld('BanagarDesktop',Object.freeze({
  windowAction:action=>invoke('window',action),
  backupStatus:()=>invoke('backupStatus'),
  chooseBackupRoot:()=>invoke('chooseBackupRoot'),
  backupSave:text=>invoke('backupSave',text),
  backupRead:()=>invoke('backupRead'),
  hubStatus:()=>invoke('hubStatus'),
  hubLatest:()=>invoke('hubLatest'),
  hubPublish:(expected,text)=>invoke('hubPublish',expected,text),
  hubSafety:text=>invoke('hubSafety',text),
  voiceStatus:()=>invoke('voiceStatus'),
  voiceInstall:()=>invoke('voiceInstall'),
  voiceSpeak:(text,rate)=>invoke('voiceSpeak',text,rate),
  voiceRecognize:pcm=>invoke('voiceRecognize',pcm),
  voiceStop:()=>invoke('voiceStop'),
  checkUpdate:()=>invoke('checkUpdate'),
  downloadUpdate:()=>invoke('downloadUpdate'),
  installUpdate:()=>invoke('installUpdate'),
  openRelease:()=>invoke('openRelease')
}));
