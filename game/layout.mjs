// World metres. h is the top above the floor, base the underside of a raised part.
const solid=(id,x,z,w,d,h,options)=>({id,x,z,w,d,h,...options})
const step={step:true}

// Shared by floor routes and object picking. Keep one target per large piece.
export const boxes=[
  solid('bed',-4.05,-2.46,2.12,2.97,.623),
  solid('pillow',-4.034,-3.378,1.778,.565,.699,step),
  solid('headboard',-4.05,-3.941,1.962,.186,1.30),
  // Extend the left nightstand to the wall to close the pocket behind the bed.
  solid('lamp',-5.38,-3.66,.64,1.28,.60),
  solid('clock',-2.42,-3.44,.78,.72,.60),
  solid('desk',-.20,-3.514,2.45,.952,.8445),
  solid('screen',-.14,-3.7785,1.13,.165,1.745),
  solid('chair',-.14,-2.379,.695,.634,.49),
  solid('chairback',-.14,-2.084,.632,.18,1.03),
  solid('kitchen',2.88,-3.65,2.72,1.221,.98),
  solid('fridge',4.94,-3.465,1.26,1.16,2.28),
  solid('sofa',-4.96,1.94,1.37,3.37,.52),
  solid('backrest',-5.398,1.94,.488,3.23,1.15),
  solid('arm',-4.955,.383,1.36,.256,.78),
  solid('arm2',-4.955,3.497,1.36,.256,.78),
  solid('table',-2.59,2.44,1.3,1,.52),
  solid('box',-.94,3.48,1.04,.87,.39),
  solid('low',4.22,3.11,.72,.8,.50),
  solid('cubby',5.01,2.72,1.00,.96,1.055),
  solid('perch',4.415,1.995,.99,.91,1.645),
  solid('bowls',4.98,.04,.88,.403,.1565)
]

// Cat-sized surfaces, grouped like the meshes in art/. Low steps let the
// paws follow textiles and small props without a separate jump for each one.
export const details=[
  solid('bedpost',-5.028,-3.958,.193,.194,1.335),
  solid('bedpost',-3.072,-3.958,.193,.194,1.335),
  solid('bedLamp',-5.40,-3.435,.386,.352,1.267),
  solid('alarm',-2.458,-3.302,.438,.206,1.063),
  solid('bedPlant',-2.218,-3.639,.198,.16,.995),
  solid('slipper',-2.792,-1.344,.286,.359,.128,step),
  solid('slipper',-2.538,-1.236,.165,.325,.128,step),

  solid('monitorStand',-.14,-3.765,.432,.233,.90,step),
  solid('deskMat',-.014,-3.323,1.204,.443,.875,step),
  solid('keyboard',-.142,-3.324,.597,.211,.9305,step),
  solid('mouse',.357,-3.332,.115,.17,.963,step),
  solid('deskLamp',-1.053,-3.728,.511,.27,1.485),
  solid('deskPlant',.79,-3.788,.209,.169,1.265),
  solid('deskBooks',.749,-3.277,.304,.341,.948,step),
  solid('pencils',-.957,-3.285,.179,.153,1.202),
  solid('pinboard',-1.18,-4.215,.823,.161,2.128,{base:1.396}),
  solid('shelf',-.186,-4.075,2.764,.445,2.399,{base:2.274}),
  solid('shelfBooks',-1.02,-4.081,.768,.223,2.753,{base:2.395}),
  solid('shelfBooks',.375,-4.065,.346,.236,2.552,{base:2.395,step:true}),
  solid('shelfPlant',.881,-4.061,.39,.382,2.983,{base:2.395}),

  solid('towel',1.81,-3.016,.342,.172,.747,{base:.313}),
  solid('ovenHandle',3.54,-2.996,.673,.144,.662,{base:.601}),
  solid('freezerHandle',4.94,-2.853,.612,.089,.669,{base:.605}),
  solid('sinkRim',2.13,-3.615,.919,.676,1.01,step),
  solid('tap',2.183,-3.788,.232,.455,1.356),
  solid('soap',1.626,-3.925,.14,.13,1.265),
  solid('sponge',2.449,-4.06,.171,.119,1.05,step),
  solid('stove',3.54,-3.651,.86,.724,1.053,step),
  solid('kettle',3.677,-3.824,.426,.255,1.429),
  solid('toast',2.84,-3.375,.412,.554,1.213),
  solid('fruit',2.83,-3.949,.404,.347,1.329),
  solid('utensils',4.105,-3.968,.217,.185,1.508),
  solid('fridgePlant',5.198,-3.492,.48,.47,3.003),
  solid('jar',4.644,-3.427,.317,.284,2.654),

  solid('cushion',-4.964,.811,.468,.561,1.01,step),
  solid('cushion',-4.976,3.036,.376,.528,1.01,step),
  solid('blanket',-4.872,3.246,.62,.17,.553,step),
  solid('blanket',-4.872,3.508,.62,.395,.829,step),
  solid('books',-2.972,2.257,.354,.449,.638,step),

  solid('box',-1.53,3.48,.18,.779,.404,{base:.286}),
  solid('box',-.35,3.48,.18,.779,.404,{base:.286}),
  solid('box',-.94,2.976,1.02,.194,.446,{base:.368}),
  solid('box',-.94,3.954,.989,.127,.402,{base:.33}),
  solid('treeBase',4.68,2.53,1.56,1.89,.108,step),
  solid('bolster',4.415,1.62,.827,.108,1.727,step),
  solid('bolster',4.011,1.782,.094,.216,1.711,step),
  solid('bolster',4.819,1.782,.094,.216,1.711,step),
  solid('placemat',4.94,.04,1.39,.61,.033,step),
  solid('kibble',4.75,.04,.28,.29,.171,step),

  solid('sill',-5.725,-2.20,.391,2.425,1.2345,{base:1.1255}),
  solid('sill',-5.725,1.96,.391,3.385,1.4245,{base:1.3155}),
  solid('sill',2.79,-4.225,2.675,.391,1.3345,{base:1.2255}),
  solid('windowPlant',-5.64,2.915,.422,.413,2.0625,{base:1.426}),
  solid('windowPlant',-5.639,1.01,.286,.216,1.968,{base:1.426}),
  solid('windowPlant',3.481,-4.16,.28,.212,1.868,{base:1.336})
]
const p=(x,z)=>({x,z})
export const stops={
  bed:p(-2.39,-2.10), breakfast:p(4.62,-2.21), water:p(2.12,-2.32),
  desk:p(-.88,-2.22), sofa:p(-3.64,1.62), play:p(1.37,.02),
  center:p(.41,-.68), window:p(-3.79,.02), stretch:p(3.43,-.49)
}
export const start=p(-3.61,-.32)
export const bed={x:-4.20,z:-2.48,y:.625,yaw:0}
export const chair={x:-.14,z:-2.38,y:.49,yaw:Math.PI}
export const sofa={x:-4.516,z:1.96,y:.52,yaw:Math.PI/2}
export const yarn={x:1.24,y:.177,z:1.62}
export const cup={x:-2.45,y:.52,z:2.81}
