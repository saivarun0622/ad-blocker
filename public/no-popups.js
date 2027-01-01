(() => {
   const wrapperOpen = window.open;

   window.open = function (url, target, features){
      if(!navigator.userActivation || !navigator.userActivation.isActive)
         return null;

      if(typeof url === "string" && /(\bpop(up|under)?\b|adserver|doubleclick|clickadu|propeller)/i.test(url))
         return null;

      return wrapperOpen.apply(this,arguments);
   }
})();