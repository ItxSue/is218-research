// Keep controls available while the physically based renderer loads.
(() => {
 const state={paused:matchMedia('(prefers-reduced-motion:reduce)').matches,finish:'red',night:false};let renderer;
 window.supercar={pause(v){state.paused=v;renderer?.pause(v);},finish(v){state.finish=v;renderer?.finish(v);},night(v){state.night=v;renderer?.night(v);}};
 import('./supercar-webgl.js').then(module=>{renderer=module.start(state);}).catch(()=>{
  document.querySelector('.console-note').textContent='The 3D preview could not start on this device. Your projects and résumé are still available below.';
  document.querySelector('.concept-caption').textContent='VECTOR / 01 · 3D PREVIEW UNAVAILABLE';
 });
})();
