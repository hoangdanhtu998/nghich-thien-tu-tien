// Adapted from Humanoit 31ebd49. See LICENSE for copyright and terms.
const {min,max}=Math
export const sat=x=>min(1,max(0,x))
export const lerp=(a,b,t)=>a+(b-a)*t
export const smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
export const clamp=(v,lo,hi)=>max(lo,min(hi,v))
