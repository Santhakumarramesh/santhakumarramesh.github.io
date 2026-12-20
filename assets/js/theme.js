/* Runs before first paint: marks the page as JavaScript-enabled and applies a saved
   Light or Dark choice so the other theme never flashes. */
(function(){
  var root=document.documentElement;
  root.classList.add("js");
  try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")root.setAttribute("data-theme",t);}catch(e){}
})();
