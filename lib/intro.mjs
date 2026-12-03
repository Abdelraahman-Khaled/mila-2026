export const INTRO_KEY = 'mk-intro';

// Shared with the CSP hash: changing this script updates its allowed hash too.
export const introScript = `try{if(sessionStorage.getItem("${INTRO_KEY}")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.setAttribute("data-intro","done")}catch(e){}`;
