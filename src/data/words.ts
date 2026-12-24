/* Words worth spelling. An acronym that lands on one of these ("SPARK") is far
 * easier to remember than a bare string of initials, so they earn a bonus. */
export const targetWords: readonly string[] = `
ace aces act acts aid aim air alert alive alpha amber amp anchor angel ant apex apple arc arch arena
aria ark arm arrow art arts ascend ash aspen aspire asset astra atlas atom aura aware awe axis
badge bake balance band bank bar bark base basil basin bat bay beach beacon beam bear beat bee bell
best bird blast blaze blend blink bliss block bloom blue boat bold bolt bond book boost boss bow brain
brave bravo bread breeze brew brick bridge bright brook buddy bud build bus buzz cab cactus cadet cake
calm camp can candle canvas cap cape car card care cart case cash cast castle cat catch cedar cell chain
champ chance change charm chart chase chat cheer chef chip choir cider cinema circle city clan clap class
clay clean clear clever cliff climb clip clock cloud clover club coach coast cobalt coda code coin comet
compass cool cope copper coral core cosmos cove craft crane crash create creek crest crew crisp cross crow
crown crystal cub cube cup cure dance dare dart dash dawn day deal deck deep deer den desk dial dish dive
dock dog dome door dot dove draft dragon dream drift drive drum duck dune dusk eagle early earth ease east
easy echo eden edge elm ember emerald epic equal era eve ever evolve fable face fact fair faith falcon fame
fan farm fast feast fern fest fiber field fig film fin find fire firm first fish fit flag flair flame flash
fleet flex flight flint float flock flora flow fluid flux fly focus fog fold folk food force forest forge
form fort forum fox frame free fresh frog front frost fruit fuel fun fund fuse galaxy game garden gate gaze
gear gem gene genie giant gift glad glass gleam glide globe glow goal gold good grace grade grand grant
grape graph grasp great green grid grin grip grit grove grow guard guide gull gust habit halo hand happy
harbor hare harp hatch haven hawk hazel heal heart heat helix help herb here hero hike hill hint hive home
honey hood hook hoop hope horizon horse host hub hunt ice icon idea igloo ignite image impact index ink inn
inspire iris iron island ivory ivy jade jam jazz jet jewel join jolt joy judge juice jump jungle keen keep
key kin kind king kit kite koala lab lake lamp lance land lane lark laser latch laugh launch lava lead leaf
leap learn legacy legend lemon lens level lift light lily lime line link lion list lit live loft logic loop
lotus loud love loyal luck lumen luna lunar lynx lyric magic magma magnet map maple march mark marvel mask
mast master match matrix meadow meld melody mentor merit mesa mesh metro micro mill mind mint mist mix moat
mode model moon mosaic moss motion motor move muse music nest net neat new next nexus nimble noble node north
note nova novel oak oasis ocean olive omega one onyx opal open opera optic orbit orca orchard order origin
osprey otter owl pace pact page paint pal palm panda panel paper park part pass past patch path pause paw peace
peach peak pear pearl peer pen people perch perk pet phase phoenix piano pick pilot pine pint pip pitch pivot
pixel place plan planet plant play plaza plot plum plus poem poet point polar pond pool pop port post power
press pride prime print prism prize pro probe proof pulse pure quest quick quill quilt quiz race radar radio
raft rain raise rally ramp ranch range rapid raven ray reach read ready real reef reign relay rest rich ride
ridge ring rise river road roam roar robin robot rock rocket role roof root rope rose route royal ruby rule run
rush safe saga sage sail salsa salt salute same sand sap satin save scale scan scene scope score scout sea seal
search seat sedan seed seek self sense shade shape share shark sharp shelf shell shield shift shine ship shore
show sigma sign signal silk silver site sketch skill sky slate sleep slice smart smile snap snow soar social
sol solar sole solid solo song sonic soul sound source south space span spark speak spear spice spin spiral spirit
splash spoke sport spot spray spring sprint sprout squad stack staff stage star start state stay steady steam
steel stem step stone storm story stream street stride strike strong studio style sugar summit sun super surf
surge swan sweet swift swim sync table tact tale talent talk tap tango target task taste taxi tea teach team tech
temple tempo tent terra test text theme think thread thrive tide tiger tile time tint titan toast token tone tool
top torch total touch tower town trace track trade trail train trait trance travel tree trek trend tribe trio trip
true trust truth tulip tune turbo turn twin ultra umbra under union unit unite unity upbeat uplift urban valor
value van vault vector velvet venture verse vest vet view villa vine vision visit vista vital vivid voice volt
vote voyage wag walk wall warm watch water wave way wealth web well west whale wheat wheel whisk wild will win
wind window wing wink winter wire wise wish wit wolf wonder wood word work world wow wren yarn yes yoga young
youth zeal zebra zen zenith zero zest zing zip zone zoom
`.trim().split(/\s+/)

/* Strings nobody wants as a name. Constructed results avoid them outright; plain
 * initials that hit one are still shown, last and flagged, because that is the
 * thing you want to find out before printing the T-shirts. */
export const awkwardWords: ReadonlySet<string> = new Set(`
anal anus arse ass bastard bitch boob boobs bum butt clit cock coon crap cum cunt dick die dik dildo dum dumb dyke
fag fart fat fuk fuck gook hell hoe homo isis jap jerk jizz kike kkk kill kys milf nazi nig pee penis piss poo
poop porn pube puke rape rapist sad scum semen sex shit sht sick slut spic ss std sti stupid suck tit tits turd
twat ugly vag vd wank whore wop wtf
`.trim().split(/\s+/))
