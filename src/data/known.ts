/* Abbreviations people actually use: `KEY|meaning|meaning…`, best known first.
 * Both directions read this table, so one entry serves "ASAP" and
 * "as soon as possible". */
const table = `
AC|air conditioning|alternating current
ADHD|attention deficit hyperactivity disorder
AFK|away from keyboard
AI|artificial intelligence
AKA|also known as
ANSI|American National Standards Institute
API|application programming interface
AR|augmented reality|accounts receivable
ASAP|as soon as possible
ASCII|American Standard Code for Information Interchange
ATM|automated teller machine|at the moment
AWOL|absent without leave
B2B|business to business
B2C|business to consumer
BBC|British Broadcasting Corporation
BBQ|barbecue
BFF|best friends forever
BMI|body mass index
BRB|be right back
BTW|by the way
BYOB|bring your own bottle
CAD|computer aided design|Canadian dollar
CAPTCHA|completely automated public Turing test to tell computers and humans apart
CBT|cognitive behavioral therapy|computer based training
CDC|Centers for Disease Control and Prevention
CEO|chief executive officer
CFO|chief financial officer
CI|continuous integration|confidence interval
CIA|Central Intelligence Agency|confidentiality, integrity and availability
CLI|command line interface
CMS|content management system
COO|chief operating officer
CPR|cardiopulmonary resuscitation
CPU|central processing unit
CRM|customer relationship management
CSS|cascading style sheets
CSV|comma separated values
CTO|chief technology officer
CV|curriculum vitae|computer vision
DBA|doing business as|database administrator
DC|direct current|District of Columbia
DIY|do it yourself
DJ|disc jockey
DM|direct message|dungeon master
DMV|Department of Motor Vehicles
DNA|deoxyribonucleic acid
DNS|domain name system
DOB|date of birth
DOD|Department of Defense
DOE|Department of Energy
DOJ|Department of Justice
DVD|digital versatile disc
EOD|end of day|explosive ordnance disposal
EPA|Environmental Protection Agency
ER|emergency room
ERP|enterprise resource planning
ESL|English as a second language
ETA|estimated time of arrival
EU|European Union
EV|electric vehicle|expected value
FAA|Federal Aviation Administration
FAQ|frequently asked questions
FBI|Federal Bureau of Investigation
FDA|Food and Drug Administration
FEMA|Federal Emergency Management Agency
FIFA|Fédération Internationale de Football Association
FIFO|first in, first out
FOMO|fear of missing out
FTP|file transfer protocol
FYI|for your information
GDP|gross domestic product
GIF|graphics interchange format
GMO|genetically modified organism
GMT|Greenwich Mean Time
GOAT|greatest of all time
GPA|grade point average
GPS|global positioning system
GPU|graphics processing unit
GUI|graphical user interface
HIV|human immunodeficiency virus
HOA|homeowners association
HQ|headquarters
HR|human resources|home run
HTML|hypertext markup language
HTTP|hypertext transfer protocol
HVAC|heating, ventilation and air conditioning
IBM|International Business Machines
ICU|intensive care unit
ICYMI|in case you missed it
ID|identification
IDE|integrated development environment
IDK|I don't know
IMF|International Monetary Fund
IMHO|in my humble opinion
IMO|in my opinion
IOT|internet of things
IOU|I owe you
IP|intellectual property|internet protocol
IPO|initial public offering
IQ|intelligence quotient
IRL|in real life
IRS|Internal Revenue Service
ISO|International Organization for Standardization|in search of
ISP|internet service provider
IT|information technology
JPEG|Joint Photographic Experts Group
JSON|JavaScript object notation
KPI|key performance indicator
LAN|local area network
LASER|light amplification by stimulated emission of radiation
LCD|liquid crystal display
LED|light emitting diode
LGBT|lesbian, gay, bisexual and transgender
LLC|limited liability company
LLM|large language model
LMK|let me know
LOL|laughing out loud
MBA|Master of Business Administration
MC|master of ceremonies
MIA|missing in action
MIT|Massachusetts Institute of Technology
ML|machine learning
MLB|Major League Baseball
MRI|magnetic resonance imaging
MVP|most valuable player|minimum viable product
NASA|National Aeronautics and Space Administration
NATO|North Atlantic Treaty Organization
NBA|National Basketball Association
NDA|non-disclosure agreement
NFL|National Football League
NGO|non-governmental organization
NHL|National Hockey League
NIH|National Institutes of Health
NPC|non-player character
NPR|National Public Radio
NSA|National Security Agency
NVM|never mind
NYC|New York City
OCD|obsessive compulsive disorder
OMG|oh my god
OOO|out of office
OS|operating system
OSHA|Occupational Safety and Health Administration
OTC|over the counter
PC|personal computer|politically correct
PDF|portable document format
PIN|personal identification number
PM|project manager|prime minister|product manager
PO|purchase order|post office
POV|point of view
PR|public relations|pull request|personal record
PS|postscript
PSA|public service announcement
PTA|parent teacher association
PTO|paid time off
PTSD|post-traumatic stress disorder
QA|quality assurance|questions and answers
QC|quality control
QR|quick response
R&D|research and development
RADAR|radio detection and ranging
RAM|random access memory
RIP|rest in peace
RN|registered nurse|right now
RNA|ribonucleic acid
ROI|return on investment
ROM|read only memory|range of motion
RPG|role playing game|rocket propelled grenade
RSVP|répondez s'il vous plaît
RV|recreational vehicle
SAAS|software as a service
SAT|Scholastic Aptitude Test
SCUBA|self contained underwater breathing apparatus
SDK|software development kit
SEO|search engine optimization
SLA|service level agreement
SMART|specific, measurable, achievable, relevant and time-bound
SME|subject matter expert|small and medium enterprises
SMS|short message service
SONAR|sound navigation and ranging
SOP|standard operating procedure
SPF|sun protection factor
SQL|structured query language
SSN|social security number
STEM|science, technology, engineering and mathematics
SUV|sport utility vehicle
SWAT|special weapons and tactics
SWOT|strengths, weaknesses, opportunities and threats
TBA|to be announced
TBD|to be determined
TED|technology, entertainment, design
TGIF|thank God it's Friday
TLC|tender loving care
TLDR|too long; didn't read
TTYL|talk to you later
TV|television
UFO|unidentified flying object
UI|user interface
UK|United Kingdom
UN|United Nations
UNESCO|United Nations Educational, Scientific and Cultural Organization
UNICEF|United Nations International Children's Emergency Fund
UPS|uninterruptible power supply|United Parcel Service
URL|uniform resource locator
US|United States
USA|United States of America
USB|universal serial bus
USPS|United States Postal Service
UTC|coordinated universal time
UV|ultraviolet
UX|user experience
VIP|very important person
VPN|virtual private network
VR|virtual reality
W3C|World Wide Web Consortium
WFH|work from home
WHO|World Health Organization
WTO|World Trade Organization
WWF|World Wide Fund for Nature
WWII|World War II
WWW|World Wide Web
XML|extensible markup language
YMCA|Young Men's Christian Association
YOLO|you only live once
YTD|year to date
ZIP|Zone Improvement Plan
`

export const known: ReadonlyMap<string, readonly string[]> = new Map(
  table.trim().split("\n").map((line) => {
    const [key, ...meanings] = line.split("|")
    return [key, meanings] as const
  }),
)

/* Dictionary short forms for single words, used for "Eng. Dept." style results. */
const standardTable = `
account acct|administration admin|advertisement ad|afternoon aft|alternative alt|amount amt
apartment apt|application app|appointment appt|approximately approx|assistant asst|associate assoc
association assn|attention attn|avenue ave|average avg|boulevard blvd|brothers bros|building bldg
captain capt|certified cert|company co|continued cont|coordinator coord|corporation corp|department dept
development dev|director dir|distribution dist|division div|doctor dr|document doc|education ed
engineer engr|engineering eng|environment env|equipment equip|established est|estimated est|example ex
executive exec|experience exp|general gen|government govt|headquarters hq|hospital hosp|hour hr
incorporated inc|information info|institute inst|international intl|introduction intro|kilogram kg
kilometer km|laboratory lab|library lib|limited ltd|management mgmt|manager mgr|manufacturing mfg
maximum max|meeting mtg|message msg|minimum min|minute min|miscellaneous misc|month mo|mountain mt
national natl|number no|operations ops|organization org|package pkg|paid pd|parkway pkwy|picture pic
population pop|professor prof|quantity qty|quarter qtr|reference ref|regarding re|registered reg
representative rep|required req|research rsch|road rd|saint st|science sci|secretary sec|section sect
sergeant sgt|service svc|services svcs|specification spec|square sq|standard std|street st|student stu
technical tech|technology tech|telephone tel|temperature temp|temporary temp|university univ|vegetable veg
versus vs|veterinarian vet|volume vol|week wk|weight wt|year yr
`

export const standard: ReadonlyMap<string, string> = new Map(
  standardTable.trim().split(/[|\n]/).map((pair) => pair.split(" ") as [string, string]),
)
