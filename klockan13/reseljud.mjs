// Återuppta endast ljud som just den här fliken själv pausade.
export function followVisibility(ac,page=document){
 if(!ac)return ()=>{};
 let paused=false;
 function change(){
   if(ac.state==='closed')return;
   if(page.hidden){
     if(!paused&&ac.state==='running'){
       paused=true;ac.suspend().catch(()=>{paused=false});
     }
   }else if(paused){
     paused=false;ac.resume().catch(()=>{});
   }
 }
 page.addEventListener('visibilitychange',change);
 ac.addEventListener('statechange',change);
 change();
 return ()=>{
   page.removeEventListener('visibilitychange',change);
   ac.removeEventListener('statechange',change);
 };
}
