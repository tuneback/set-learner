/**
 * Curated public-domain Irish traditional tunes in ABC notation.
 * Each tune includes chord symbols for accompaniment practice and
 * metadata for filtering by rhythm, key, and melodic instrument suitability.
 */
export const TUNES = [
  {
    id: "kesh-jig",
    title: "The Kesh Jig",
    rhythm: "Jig",
    key: "G dur",
    instruments: ["Flétna / Whistle", "Housle", "Harfa / Koncertina"],
    defaultBpm: 110,
    abc: `X: 1
T: The Kesh Jig
R: jig
M: 6/8
L: 1/8
Q: 3/8=110
K: Gmaj
|: "G"G3 GAB | "D"A3 ABd | "G"edd gdd | "D"edB dBA |
"G"G3 GAB | "D"A3 ABd | "G"edd gdB | "D"AGF "G"G3 :|
|: "G"B3 dBd | "C"ege "G"dBG | "G"B3 dBG | "Am"ABA "D"AGA |
"G"B3 dBd | "C"ege "G"dBd | "G"gfg "D"aga | "G"bgf g3 :|`
  },
  {
    id: "cooleys-reel",
    title: "Cooley's Reel",
    rhythm: "Reel",
    key: "E dórská",
    instruments: ["Flétna / Whistle", "Housle", "Harfa / Koncertina"],
    defaultBpm: 108,
    abc: `X: 2
T: Cooley's Reel
R: reel
M: 4/4
L: 1/8
Q: 1/2=108
K: Edor
|: D2 | "Em"EBBA B2 EB | "Em"B2 AB dBAG | "D"FDAD BDAD | "D"FDAD dAFD |
"Em"EBBA B2 EB | "Em"B2 AB defg | "G"afec "D"dBAF | "Em"DEFD E2 :|
|: gf | "Em"eB B2 efge | "Em"eB B2 gedB | "D"A2 FA DAFA | "D"A2 FA defg |
"Em"eB B2 eBgB | "Em"eB B2 defg | "G"afec "D"dBAF | "Em"DEFD E2 :|`
  },
  {
    id: "the-butterfly",
    title: "The Butterfly",
    rhythm: "Slip Jig",
    key: "E moll",
    instruments: ["Flétna / Whistle", "Housle", "Harfa / Koncertina"],
    defaultBpm: 112,
    abc: `X: 3
T: The Butterfly
R: slip jig
M: 9/8
L: 1/8
Q: 3/8=112
K: Emin
|: "Em"B2E G2E F3 | "Em"B2E G2E "D"FED | "Em"B2E G2E F3 | "G"B2d d2B "D"AFD :|
|: "Em"B2c e2f g3 | "Em"B2d g2e "D"dBA | "Em"B2c e2f g2a | "G"b2a g2e "D"dBA :|
|: "Em"B3 B2A G2A | "Em"B3 BAB "D"dBA | "Em"B3 B2A G2A | "G"B2d g2e "D"dBA :|`
  },
  {
    id: "silver-spear",
    title: "The Silver Spear",
    rhythm: "Reel",
    key: "D dur",
    instruments: ["Flétna / Whistle", "Housle", "Harfa / Koncertina"],
    defaultBpm: 110,
    abc: `X: 4
T: The Silver Spear
R: reel
M: 4/4
L: 1/8
Q: 1/2=110
K: Dmaj
|: "D"FA A2 BAFA | "D"dfed "G"BcdB | "D"FA A2 BAFA | "A"dfed B2 A2 |
"D"FA A2 BAFA | "D"dfed "G"Bdef | "G"g2 ge "D"f2 fe | "A"dfed "D"B2 A2 :|
|: "D"fa a2 bfaf | "G"gfed "A"Bdef | "D"fa a2 bfaf | "G"gfed "A"B2 A2 |
"D"fa a2 bfaf | "G"gfed "A"Bdef | "G"g2 ge "D"f2 fe | "A"dfed "D"B2 A2 :|`
  },
  {
    id: "morrisons-jig",
    title: "Morrison's Jig",
    rhythm: "Jig",
    key: "E dórská",
    instruments: ["Flétna / Whistle", "Housle", "Harfa / Koncertina"],
    defaultBpm: 114,
    abc: `X: 5
T: Morrison's Jig
R: jig
M: 6/8
L: 1/8
Q: 3/8=114
K: Edor
|: "Em"E3 BEB | "Em"EBE "D"AFD | "Em"E3 BEB | "D"dcB AGF |
"Em"E3 BEB | "Em"EBE "D"AFD | "G"G2G "D"FGA | "Em"dAG FED :|
|: "Em"Bee fee | "Em"aee "D"fed | "Em"Bee fee | "D"fag fed |
"Em"Bee fee | "Em"aee "D"fef | "G"gfe d2A | "D"BAG FED :|`
  },
  {
    id: "drowsy-maggie",
    title: "Drowsy Maggie",
    rhythm: "Reel",
    key: "E dórská",
    instruments: ["Flétna / Whistle", "Housle", "Harfa / Koncertina"],
    defaultBpm: 112,
    abc: `X: 6
T: Drowsy Maggie
R: reel
M: 4/4
L: 1/8
Q: 1/2=112
K: Edor
|: "Em"E2 BE dEBE | "Em"E2 BE "D"AFDF | "Em"E2 BE dEBE | "G"BABc "D"dAFD |
"Em"E2 BE dEBE | "Em"E2 BE "D"AFDF | "Em"E2 BE dEBE | "G"BABc "D"dAFA :|
|: "D"d2 fd "A"c2 ec | "D"defg afge | "D"d2 fd "A"c2 ec | "G"BABc "D"dAFA |
"D"d2 fd "A"c2 ec | "D"defg afge | "D"afge fdec | "G"BABc "D"dAFD :|`
  },
  {
    id: "kerry-polka",
    title: "Egan's Polka (The Kerry Polka)",
    rhythm: "Polka",
    key: "D dur",
    instruments: ["Flétna / Whistle", "Housle", "Harfa / Koncertina"],
    defaultBpm: 120,
    abc: `X: 7
T: Egan's Polka
R: polka
M: 2/4
L: 1/8
Q: 1/4=120
K: Dmaj
|: "D"fA BA | "D"fA BA | "D"d2 e>f | "G"ed BA |
"D"fA BA | "D"fA BA | "D"d2 e>f | "A"ed "D"d2 :|
|: "D"fa fe | "G"ed BA | "D"d2 e>f | "G"ed BA |
"D"fa fe | "G"ed BA | "D"d2 e>f | "A"ed "D"d2 :|`
  },
  {
    id: "rights-of-man",
    title: "The Rights of Man",
    rhythm: "Hornpipe",
    key: "E moll",
    instruments: ["Housle", "Harfa / Koncertina", "Flétna / Whistle"],
    defaultBpm: 88,
    abc: `X: 8
T: The Rights of Man
R: hornpipe
M: 4/4
L: 1/8
Q: 1/2=88
K: Emin
|: GA | "Em"B2 A2 G2 F2 | "Em"EFGA B2 ef | "G"gfed edBd | "D"cBAG A2 GA |
"Em"BcAB GAFG | "Em"EFGA B2 ef | "G"gfed "D"Bgfg | "Em"e2 E2 E2 :|
|: ga | "Em"babg efga | "Em"babg egfe | "D"d^cde fefg | "D"afdf a2 gf |
"Em"edef gfga | "Em"bgaf gfed | "G"gfed "D"Bgfg | "Em"e2 E2 E2 :|`
  },
  {
    id: "out-on-the-ocean",
    title: "Out on the Ocean",
    rhythm: "Jig",
    key: "G dur",
    instruments: ["Flétna / Whistle", "Housle", "Harfa / Koncertina"],
    defaultBpm: 112,
    abc: `X: 9
T: Out on the Ocean
R: jig
M: 6/8
L: 1/8
Q: 3/8=112
K: Gmaj
|: "G"D2B BAG | "G"BdB "D"A2B | "G"GED G2A | "Em"B2B AGE |
"G"D2B BAG | "G"BdB "D"A2B | "G"GED G2A | "D"BGG "G"G3 :|
|: "Em"e2e edB | "Em"ege edB | "D"d2d dBA | "D"ded dBA |
"G"G2A B2d | "C"ege "G"dBA | "G"GED G2A | "D"BGG "G"G3 :|`
  },
  {
    id: "swallowtail-jig",
    title: "The Swallowtail Jig",
    rhythm: "Jig",
    key: "E dórská",
    instruments: ["Flétna / Whistle", "Housle", "Harfa / Koncertina"],
    defaultBpm: 114,
    abc: `X: 10
T: The Swallowtail Jig
R: jig
M: 6/8
L: 1/8
Q: 3/8=114
K: Edor
|: "Em"GEE BEE | "Em"GEE BAG | "D"FDD ADD | "D"dcd AGF |
"Em"GEE BEE | "Em"GEE B2c | "D"dcd AGF | "Em"GEE E3 :|
|: "Em"Bcd e2f | "Em"e2f edB | "Em"Bcd e2f | "G"edB "D"d3 |
"Em"Bcd e2f | "Em"e2f edB | "D"dcd AGF | "Em"GEE E3 :|`
  }
];
