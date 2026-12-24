/* Vocabulary for invented phrases, sorted by the job a word can do in one.
 *
 *   adj     "Open …"               topic   "… Energy …" (a noun used as modifier)
 *   act     "… Research …"         head    "… Alliance"
 *   plural  "for … Makers"
 *
 * Words file under their first letter, except ones written with a capital X
 * ("eXchange"), which file under X the way XML and UX do. */
export type Role = "adj" | "topic" | "act" | "head" | "plural"
export type Vocabulary = Partial<Record<Role, string>>

export const general: Record<Role, string> = {
  adj: `active advanced allied applied affordable better bold bright balanced creative civic collaborative
    central clean digital dynamic direct daily everyday essential emerging electric flexible future friendly
    fair fresh global green good grassroots human healthy helpful honest independent integrated inclusive
    international joint joyful just kind keen kinetic local living lasting lean modern mobile mutual
    national new natural neighborhood open original online outdoor public practical progressive personal
    quality quick quiet quantum regional responsible rapid renewable shared smart sustainable social
    simple trusted thriving traditional tactical united urban universal useful vital virtual vibrant
    voluntary wise western worldwide wild eXtended eXperimental eXceptional young youthful yearly
    zonal zealous zero-waste`,
  topic: `animal art aviation agriculture book business bicycle biology community climate culture coastal data
    disaster dance energy ecology employment family food forest film garden grain geography health housing
    heritage history information infrastructure industry island justice journal jazz knowledge kitchen kayak
    language land labor library music marine media market neighborhood nutrition nature ocean orchard opera
    people park policy power quilt quartz quarry river resource rural reading science street school space
    technology transit travel trade user utility urban vehicle village voter vision water wildlife weather
    women eXport eXperience youth yoga yacht zoo zinc zoology`,
  act: `access advocacy analysis action building budgeting broadcasting coordination conservation communication
    development design delivery discovery education engagement engineering evaluation funding forecasting
    fabrication growth governance guidance healing hosting help innovation integration improvement inspection
    justice journalism judging knowledge kindness learning leadership logistics licensing management mapping
    monitoring mentoring navigation negotiation networking operations outreach optimization oversight
    planning protection production preservation quality quantification research recovery regulation restoration
    support safety standards storytelling training testing transformation translation understanding upkeep
    verification visualization volunteering wellbeing writing welfare eXploration eXpansion eXchange
    yield youthwork zoning`,
  head: `alliance association agency academy bureau board bank council center collective coalition
    department division directorate exchange enterprise ensemble foundation forum federation fund group guild
    hub house institute initiative junction jury kit kiosk league laboratory library network nexus movement
    museum mission office organization observatory program project partnership panel quorum quarter registry
    roundtable society service studio system trust team taskforce union unit university venture vault
    workshop works eXchange eXpo yard yearbook zone`,
  plural: `artists athletes actors builders bakers bands cities creators communities citizens designers dreamers
    developers engineers educators experts families farmers friends founders gardens gamers growers homes
    heroes humans ideas innovators inventors islands journeys journalists jobs kids kitchens knitters leaders
    learners librarians makers musicians mentors neighbors nurses networks organizers oceans owners people
    pioneers parents places questions quests quilters readers researchers rivers students scientists stories
    schools teachers thinkers teams towns users universities volunteers voices villages voters workers writers
    worlds women eXplorers eXperts eXperiments youths years yards zones zoologists zoos`,
}

/* A theme is picked when a word of the user's phrase appears in `keys`. */
export const themes: Record<string, Vocabulary & { keys: string }> = {
  food: {
    keys: `food candy sweet sugar chocolate confection treat cake baking bake bakery bread coffee tea cook cooking
      kitchen restaurant chef meal lunch dinner breakfast pizza fruit vegetable snack dessert wine beer cheese recipe`,
    adj: `artisan baked buttery crunchy delicious edible fresh gourmet homemade irresistible juicy local natural
      organic premium quality rich savory sweet tasty velvety wholesome yummy zesty`,
    topic: `apple bakery bread cocoa candy confectionery chocolate dessert espresso flavor fruit grain honey ingredient
      icing jam kitchen lemon meal noodle nutrition olive pastry recipe snack sugar spice taffy truffle umami vanilla waffle`,
    act: `appreciation baking cooking catering dining eating fermentation grilling harvesting indulgence icing
      juicing kneading mixing nourishment picnicking roasting snacking tasting`,
    plural: `appetites bakers cooks confections chefs diners eaters flavors foodies grocers ingredients
      kitchens lunches meals pastries recipes snacks sweets treats tastes`,
  },
  music: {
    keys: `music song audio band sound melody guitar piano jazz concert singer singing choir orchestra album rhythm dj drum`,
    adj: `acoustic audible classical electronic folk harmonic instrumental live lyrical melodic orchestral rhythmic sonic
      tuneful vocal`,
    topic: `audio band beat choir concert drum ensemble guitar harmony instrument jazz keyboard lyric melody music
      note opera orchestra piano rhythm song sound soul tempo tune vocal vinyl`,
    act: `arranging broadcasting composition drumming harmonizing improvisation jamming listening mixing performance
      recording remixing sampling singing songwriting touring`,
    plural: `artists audiences bands composers drummers ensembles fans guitarists instruments listeners musicians
      performers rhythms records singers songs sounds tunes voices`,
    head: `band choir ensemble orchestra quartet trio`,
  },
  technology: {
    keys: `technology tech software code coding computer computing ai digital data internet web app cloud robot robotics
      cyber programming developer algorithm hardware network server`,
    adj: `adaptive automated autonomous connected cloud digital distributed encrypted embedded generative hosted
      intelligent interactive linked modular neural networked online programmable quantum real-time reliable secure
      scalable technical unified virtual wireless`,
    topic: `application algorithm browser cloud code computer data device engine firmware gateway hardware interface
      information internet kernel language machine model network object platform protocol query robot server software
      system technology user video web`,
    act: `automation analytics computing coding debugging deployment encryption engineering forecasting hosting
      integration indexing learning modeling networking optimization programming processing querying reasoning
      security storage simulation testing visualization`,
    head: `application architecture bot console compiler database engine framework gateway interface index kernel library
      machine network operator platform protocol queue repository runtime server suite system toolkit tracker utility
      virtualizer workbench eXecutor`,
    plural: `apps algorithms bots coders computers developers devices engineers hackers interfaces machines networks
      programmers robots systems servers tools users`,
  },
  health: {
    keys: `health medical medicine doctor hospital nurse patient clinic care wellness fitness mental therapy disease
      cancer dental exercise yoga heart`,
    adj: `accessible behavioral clinical compassionate emotional family holistic integrated medical mental nutritional
      occupational preventive pediatric physical rehabilitative therapeutic universal vital whole-person`,
    topic: `body brain care clinic diagnosis emergency family fitness health heart hospital immunity mind medicine nurse
      nutrition patient recovery sleep therapy vaccine wellness`,
    act: `assessment care diagnosis exercise healing intervention nursing nutrition prevention rehabilitation recovery
      screening support treatment therapy vaccination wellbeing`,
    head: `clinic hospital`,
    plural: `caregivers clinicians doctors families hospitals nurses patients survivors therapists`,
  },
  education: {
    keys: `education school student teacher teaching learn learning university college class classroom kid child children
      academic study tutor tutoring literacy reading book library`,
    adj: `academic bilingual curious educational early gifted hands-on interactive lifelong literary multilingual
      postgraduate remote scholarly undergraduate vocational`,
    topic: `academic book classroom college curriculum degree early-years faculty graduate history knowledge language
      library literacy mathematics phonics reading school science student teacher university vocabulary youth`,
    act: `achievement assessment coaching education enrichment instruction learning literacy mentoring reading
      scholarship study teaching tutoring`,
    head: `academy college faculty institute kindergarten library school university`,
    plural: `children educators graduates kids learners pupils readers scholars students teachers tutors undergraduates youths`,
  },
  nature: {
    keys: `nature environment environmental climate green forest tree garden gardening ocean river wildlife animal bird
      energy solar water sustainable sustainability recycling recycle farm farming plant beach earth park dog cat pet`,
    adj: `alpine botanical coastal clean ecological environmental floral green horticultural indigenous native natural
      organic pristine renewable riverside solar sustainable tropical verdant wild`,
    topic: `animal air biodiversity bird climate carbon delta earth ecosystem energy forest flora garden habitat insect
      jungle kelp land lake marine meadow nature ocean plant pollinator rainforest river soil species tree tundra
      upland valley water wetland wildlife`,
    act: `afforestation awareness conservation composting cleanup diversity gardening growth harvesting monitoring
      preservation protection planting recycling restoration rewilding stewardship sustainability`,
    head: `arboretum conservancy garden grove reserve sanctuary nursery`,
    plural: `animals birds bees creatures ecosystems forests farmers gardeners gardens habitats insects lakes meadows
      oceans plants rivers seas species trees valleys wetlands woods`,
  },
  sport: {
    keys: `sport sports game gaming football soccer basketball baseball tennis running runner run cycling bike bicycle swim
      swimming athlete gym hockey race chess golf climbing hiking`,
    adj: `active athletic amateur competitive elite energetic fast intercollegiate junior legendary olympic professional
      recreational sporting tactical ultimate victorious winning`,
    topic: `athlete ball bicycle champion cup endurance football fitness game goal hockey junior kayak league match
      net olympic player race racket score soccer sport swim tennis track trail trophy victory`,
    act: `athletics climbing coaching competition cycling endurance fitness gaming hiking jumping kicking lifting
      practice racing rowing running skating swimming training`,
    head: `arena championship club cup gym invitational league open tournament team`,
    plural: `athletes bikers champions climbers fans gamers hikers joggers players racers runners swimmers teams winners`,
  },
  business: {
    keys: `business company startup finance financial money bank sales marketing market investment invest shop store retail
      trade office work job career product customer`,
    adj: `agile commercial corporate competitive entrepreneurial financial growing industrial international lean lucrative
      operational profitable professional strategic wholesale`,
    topic: `asset brand business capital career commerce customer deal equity executive finance growth income industry
      investment job market office product profit retail revenue sales trade venture wealth workforce`,
    act: `accounting acquisition budgeting consulting distribution financing growth hiring investment
      leasing marketing negotiation operations pricing procurement recruiting retail sales strategy trading`,
    head: `agency bank company corporation enterprise firm fund group holdings incorporated partners ventures`,
    plural: `advisors brands businesses clients customers entrepreneurs executives founders investors merchants
      partners professionals retailers startups traders vendors workers`,
  },
  arts: {
    keys: `art arts design artist painting paint drawing film movie theater theatre dance photography photo fashion craft
      writing writer poetry poem story novel creative creativity museum`,
    adj: `abstract aesthetic avant-garde bold colorful creative decorative expressive figurative graphic handmade
      imaginative kinetic literary modern narrative original poetic surreal theatrical visual`,
    topic: `art architecture book ballet canvas color craft design drama exhibition film fashion gallery graphics
      illustration literature mural novel painting photo poetry print sculpture stage story textile theater video`,
    act: `animation creativity dance design drawing expression filmmaking illustration knitting painting
      photography performance printmaking sculpture sketching storytelling theater weaving writing`,
    head: `atelier company exhibition gallery museum salon showcase studio theater`,
    plural: `artists actors authors creators dancers designers filmmakers galleries illustrators makers novelists
      painters photographers poets sculptors storytellers visionaries writers`,
  },
  science: {
    keys: `science scientific research space astronomy physics chemistry biology laboratory lab experiment planet star
      rocket moon engineering math mathematics nuclear quantum genetics gene`,
    adj: `advanced astronomical applied atomic biological chemical cosmic experimental fundamental galactic genetic
      interstellar interplanetary kinetic lunar molecular nuclear orbital physical quantum robotic scientific solar
      theoretical universal`,
    topic: `astronomy atom biology chemistry comet cosmos deep-space earth energy fusion galaxy genome gravity helium ion
      jupiter laser lunar matter molecule neutron orbit particle physics plasma planet quantum radiation rocket science
      space star telescope universe vacuum X-ray`,
    act: `analysis astronomy calibration computation discovery exploration experimentation imaging investigation
      measurement modeling navigation observation propulsion research simulation spectroscopy testing`,
    head: `academy accelerator observatory laboratory mission institute telescope station`,
    plural: `astronauts atoms biologists chemists experiments explorers galaxies genes inventors molecules particles
      physicists planets researchers scientists stars theories worlds`,
  },
}
