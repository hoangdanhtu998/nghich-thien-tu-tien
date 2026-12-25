// Adapted from Humanoit 31ebd49. See LICENSE for copyright and terms.
export const percent=(id,label,initial=50,max=100,min=0)=>({id,label,type:'number',min,max,step:1,unit:'%',default:initial})
const angle=(id,label,initial,min,max)=>({id,label,type:'number',min,max,step:1,unit:'°',default:initial})
export const animeFields=[
  angle('azimuth','Light direction',-14,-180,180),angle('elevation','Light height',45,-30,90),
  percent('shadow','Shadow strength'),percent('bands','Shadow bands'),percent('softness','Edge softness'),
  percent('warmth','Shadow warmth'),{...percent('faceLight','Face shading'),requiresAnimeFace:true},
  percent('relief','Back shading'),
  percent('highlight','Highlights'),percent('ink','Line weight'),percent('detailInk','Inner lines'),
  percent('surfaceDetail','Fabric texture',0)
]
