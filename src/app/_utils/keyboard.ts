/**
 * Runs before the first paint (inline in <head>) and sets `data-kbd` on <html>, which the shortcut hints read in CSS:
 * `mac` is a keyboard with Option (shown as ⌥), `alt` any other keyboard, `none` touch only, where the hints hide.
 * A fine pointer that can hover means a computer or a tablet with a trackpad. Pressing Tab or a modifier key, which
 * on-screen keyboards don't have, also counts, for tablets with a keyboard and no trackpad. A touch sets it back to
 * `none`, since some phones report a fine pointer; the next mouse press or such a key brings the hints back.
 * From Lite Design System (`src/lib/keyboard.ts`).
 */
export const KEYBOARD_SCRIPT = `(function(){try{var d=document.documentElement,n=navigator,p=(n.userAgentData&&n.userAgentData.platform)||n.platform||"",mac=/mac|iphone|ipad|ipod/i.test(p)||/Mac OS X/.test(n.userAgent),m=matchMedia("(hover: hover) and (pointer: fine)"),k=false,t=false,s=function(){d.dataset.kbd=(m.matches&&!t)||k?(mac?"mac":"alt"):"none"};s();m.addEventListener("change",s);addEventListener("keydown",function(e){if(!k&&(e.key==="Tab"||e.metaKey||e.ctrlKey||e.altKey)){k=true;s()}},true);addEventListener("pointerdown",function(e){t=e.pointerType!=="mouse";if(t)k=false;s()},true)}catch(e){}})()`;
