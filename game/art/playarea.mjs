const wood = '#AA6741', honey = '#D99A60', rope = '#E3B779'
const wool = '#FFF0D0', teal = '#5CA8A0', seam = '#327571'

// A slab with one square taken out of each corner.
function slab(k, x, y, z, w, h, d, trim, color) {
  k.box(x, y, z, w, h, d - trim * 2, color)
  for (const s of [-1, 1]) k.box(x, y, z + s * (d - trim) / 2, w - trim * 2, h, trim, color)
}

function perch(k, x, y, z, w, d) {
  slab(k, x, y - .102, z, w - .035, .056, d - .035, .055, wood)
  slab(k, x, y - .072, z, w, .025, d, .055, honey)
  slab(k, x, y - .048, z, w - .018, .029, d - .018, .062, seam)
  slab(k, x, y - .019, z, w - .012, .038, d - .012, .066, teal)
  for (let i = -3; i <= 3; i++) {
    k.box(x + i * w * .108, y - .035, z + d / 2 - .003, .035, .012, .018, wool)
  }
}

function sisal(k, x, z, bottom, top, width) {
  const count = Math.round((top - bottom - .08) / .046)
  const dy = (top - bottom - .08) / count
  for (const y of [bottom + .02, top - .02]) {
    slab(k, x, y, z, width + .074, .04, width + .074, .035, wood)
  }
  for (let i = 0; i < count; i++) {
    const y = bottom + .04 + (i + .5) * dy
    const w = width - (i % 2) * .012
    slab(k, x, y, z, w, dy, w, .034, [rope, '#C99054', '#F3CB8C', '#CCA066'][i % 4])
    if (i % 2 === 0) k.box(x + (i % 6 - 2) * .016, y, z + w / 2, .058, dy * .58, .015, '#FFE0A1')
  }
}

function tree(k) {
  k.soft(4.66, 2.56, 1.99, 2.39, .33)
  slab(k, 4.68, .035, 2.53, 1.54, .07, 1.87, .105, wood)
  slab(k, 4.68, .082, 2.53, 1.56, .024, 1.89, .115, honey)
  slab(k, 4.68, .101, 2.53, 1.47, .014, 1.8, .116, '#ECD1A5')
  sisal(k, 4.22, 3.11, .108, .37, .246)
  sisal(k, 4.193, 1.96, .108, 1.515, .24)
  k.soft(4.22, 3.11, .63, .63, .36, .112)
  k.soft(4.193, 1.96, .67, .67, .37, .112)
  perch(k, 4.22, .50, 3.11, .72, .80)
  perch(k, 5.01, 1.055, 2.72, 1.00, .96)
  perch(k, 4.415, 1.645, 1.995, .99, .91)

  // Felt-lined cubby, with a square-stepped arch and a cushion inside.
  k.soft(4.99, 2.72, 1.12, 1.13, .52, .113)
  for (const x of [4.71, 5.314]) for (const z of [2.46, 2.98]) {
    k.box(x, .18, z, .136, .146, .136, wood)
  }
  k.box(5.01, .278, 2.72, .902, .06, .86, '#B77749')
  k.box(5.01, .613, 2.328, .882, .619, .072, '#553C40')
  for (const x of [4.605, 5.415]) k.box(x, .615, 2.72, .08, .622, .808, '#E7B47B')
  k.box(5.01, .345, 2.702, .736, .077, .696, '#A74F48')
  k.box(5.01, .39, 2.724, .674, .018, .646, '#F08A6B')
  const face = (dx, y, w, h) => k.box(5.01 + dx, y, 3.117, w, h, .065, '#F1C890')
  face(0, .344, .89, .08)
  face(0, .881, .89, .09)
  for (const s of [-1, 1]) {
    face(.359 * s, .61, .172, .452)
    face(.24 * s, .777, .066, .118)
    face(.169 * s, .81, .076, .052)
    k.box(5.01 + .308 * s, .55, 3.155, .024, .274, .018, '#FFDEA5')
  }
  // Paw-shaped embroidery on the side the player sees from the room.
  k.box(5.465, .547, 2.716, .025, .103, .181, '#A36246')
  k.box(5.465, .611, 2.716, .025, .038, .103, '#A36246')
  for (const t of [-1,0,1]) {
    k.box(5.465, .7 - Math.abs(t) * .038, 2.716 + t * .121, .025, .069, .067, '#A36246')
  }

  // A low bolster leaves most of the top free for landing.
  k.box(4.415, 1.686, 1.62, .827, .082, .108, '#79BFB1')
  for (const s of [-1, 1]) {
    k.box(4.415 + s * .404, 1.678, 1.782, .094, .066, .216, '#73B6AE')
  }
  k.box(4.074, 1.344, 2.332, .02, .343, .02, '#965D44')
  k.box(4.074, 1.184, 2.332, .058, .058, .058, '#F6BD46')
  slab(k, 4.074, 1.104, 2.332, .173, .115, .173, .03, '#DA6851')
  k.box(4.074, 1.104, 2.332, .109, .167, .109, '#FF9271')
}

function carton(k) {
  const x = -.94, z = 3.48
  const paper = '#D79859', edge = '#EDB974', inside = '#AA683B', tape = '#FBD197'
  k.soft(x, z, 1.56, 1.32, .42)
  k.box(x, .02, z, 1.04, .04, .87, inside)
  k.box(x, .044, z, .105, .009, .803, '#C18A54')
  k.box(x, .215, z - .419, 1.04, .35, .032, paper)
  k.box(x, .219, z - .399, .997, .342, .012, inside)
  for (const s of [-1, 1]) {
    k.box(x + s * .503, .215, z, .034, .35, .806, paper)
    k.box(x + s * .59, .345, z, .194, .024, .779, edge, {rz:-s * .52})
    k.box(x + s * .504, .384, z, .043, .016, .801, tape)
    k.box(x + s * .522, .188, z + .119, .009, .296, .086, '#C18246')
    for (let n = -4; n <= 4; n++) k.box(x + s * .523, .304, z + .071 * n, .009, .032, .022, inside)
  }
  // Actual ears and whiskered face cut out of the cardboard.
  const panel = (dx, y, w, h) => k.box(x + dx, y, z + .419, w, h, .032, paper)
  panel(0, .079, 1.04, .078)
  panel(0, .354, 1.04, .072)
  panel(0, .29, .131, .056)
  for (const s of [-1, 1]) {
    panel(.33 * s, .218, .38, .20)
    panel(.123 * s, .134, .034, .032)
    panel(.13 * s, .295, .02, .046)
    for (const n of [-1, 1]) k.box(x + s * .19, .208 + n * .032, z + .438, .091, .013, .011, inside, {rz:s * n * .15})
  }
  k.box(x - .365, .207, z + .439, .095, .33, .01, tape)
  k.box(x - .365, .062, z + .443, .061, .042, .014, '#FFE3AD')
  k.box(x, .407, z - .504, 1.02, .023, .196, edge, {rx:.29})
  k.box(x, .366, z + .474, .989, .022, .129, edge, {rx:.41})
  k.box(x, .384, z + .419, 1.01, .014, .039, tape)
}

function feeding(k) {
  const x = 4.94, z = .04
  // Fish-shaped silicone placemat, tail to the left.
  for (const [left,right,depth] of [[-.695,-.582,.414],[-.582,-.48,.248],[-.48,-.368,.44],[-.368,.556,.61],[.556,.655,.441],[.655,.695,.268]]) {
    k.box(x+(left+right)/2, .012, z, right-left, .024, depth, '#3F8388')
  }
  k.box(x+.081, .027, z, .92, .012, .548, '#78BAB0')
  k.box(x+.58, .029, z-.066, .062, .013, .059, '#FFEDC4')
  k.box(x+.586, .04, z-.062, .028, .009, .033, '#324B5B')
  for(const [cx,bowl,rim] of [[4.75,'#BE5A42','#F38A61'],[5.21,'#437B96','#8CCFE3']]) {
    k.soft(cx, z, .6, .56, .5, .038)
    slab(k,cx,.072,z,.42,.072,.399,.06,bowl)
    for(const s of [-1,1]){
      k.box(cx,.13,z+s*.181,.307,.053,.041,rim)
      k.box(cx+s*.183,.13,z,.042,.053,.281,rim)
      for (const t of [-1,1]) k.box(cx+s*.153,.13,z+t*.15,.051,.053,.043,rim)
    }
  }
  slab(k,5.21,.117,z,.337,.025,.326,.04,'#65B6CE')
  k.box(5.157,.133,z-.047,.101,.008,.024,'#D6F1EF')
  k.box(5.268,.133,z+.064,.056,.008,.027,'#A9E3EC')
  for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++) {
    const r=i*i+j*j
    if(r>5) continue
    const colors=['#8F472C','#AA5B2C','#C87C38','#E69647']
    k.box(4.75+i*.057,.144-.003*r,z+j*.06,.051,.054,.053,colors[(i+2*j+8)%4],{ry:i*.32+j})
  }
}

// Bands wrap around a solid nine-voxel-diameter ball and rotate with it.
function yarn(p) {
  const unit = .354 / 9
  const dark=['#AD273A','#F44C45','#FF7E5F','#E93848','#D63543']
  const light=['#C92C40','#EF3742','#FF604F','#FF8466','#ED4245']
  for(let z=-4;z<=4;z++)for(let y=-4;y<=4;y++){
    const limit=Math.floor(Math.sqrt(21-y*y-z*z))
    if(!Number.isFinite(limit))continue
    const shade=i=>{
      // Merge the interior of each row. Only exposed cells need strand colors.
      if(i*i+y*y+z*z+2*Math.max(Math.abs(i),Math.abs(y),Math.abs(z))+1<=21)return '#D63543'
      const back = (i+y*.42-z*.75)>1.9
      const stripe=back?i-y+z:i+y-z
      return (back?dark:light)[(stripe+15)%5]
    }
    for(let x=-limit;x<=limit;){
      let end=x
      while(end<limit&&shade(end+1)===shade(x))end++
      p.box((x+end)*.5*unit,y*unit,z*unit,(end-x+1)*unit,unit,unit,shade(x))
      x=end+1
    }
  }
}

export function buildZone(k) {
  k.rug(1.41,1.64,3.90,2.64,'#94C6BA','#417F84','#FFF0CD')
  tree(k)
  carton(k)
  feeding(k)
  k.part('yarn',1.24,.177,1.62,yarn)
}
