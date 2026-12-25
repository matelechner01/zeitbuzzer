// Songliste: Jahr|Titel|Interpret – eine Zeile pro Song.
// Jahr = Erstveröffentlichung. Einfach Zeilen ergänzen oder löschen.
const SONGS = {
  international: `
1961|Stand by Me|Ben E. King
1964|Oh, Pretty Woman|Roy Orbison
1965|(I Can't Get No) Satisfaction|The Rolling Stones
1965|California Dreamin'|The Mamas & The Papas
1965|Yesterday|The Beatles
1966|Paint It, Black|The Rolling Stones
1967|Ain't No Mountain High Enough|Marvin Gaye
1967|Respect|Aretha Franklin
1967|What a Wonderful World|Louis Armstrong
1968|Born to Be Wild|Steppenwolf
1968|Hey Jude|The Beatles
1969|Bad Moon Rising|Creedence Clearwater Revival
1969|Come Together|The Beatles
1969|Fortunate Son|Creedence Clearwater Revival
1969|Here Comes the Sun|The Beatles
1969|Sweet Caroline|Neil Diamond
1970|Let It Be|The Beatles
1970|Paranoid|Black Sabbath
1971|Imagine|John Lennon
1971|Stairway to Heaven|Led Zeppelin
1971|Take Me Home, Country Roads|John Denver
1973|Knockin' on Heaven's Door|Bob Dylan
1974|Sweet Home Alabama|Lynyrd Skynyrd
1975|Bohemian Rhapsody|Queen
1975|Mamma Mia|ABBA
1976|Dancing Queen|ABBA
1976|Hotel California|Eagles
1977|Dreams|Fleetwood Mac
1977|Heroes|David Bowie
1977|Mr. Blue Sky|Electric Light Orchestra
1977|Stayin' Alive|Bee Gees
1977|The Chain|Fleetwood Mac
1977|We Will Rock You|Queen
1978|Don't Stop Me Now|Queen
1978|Roxanne|The Police
1978|September|Earth, Wind & Fire
1978|Sultans of Swing|Dire Straits
1979|Another Brick in the Wall|Pink Floyd
1979|Gimme! Gimme! Gimme!|ABBA
1979|Highway to Hell|AC/DC
1979|I Was Made for Lovin' You|KISS
1979|Message in a Bottle|The Police
1980|Another One Bites the Dust|Queen
1980|Back in Black|AC/DC
1981|Don't Stop Believin'|Journey
1981|In the Air Tonight|Phil Collins
1981|Tainted Love|Soft Cell
1981|Under Pressure|Queen
1982|Africa|Toto
1982|Beat It|Michael Jackson
1982|Billie Jean|Michael Jackson
1982|Eye of the Tiger|Survivor
1983|Every Breath You Take|The Police
1983|Girls Just Want to Have Fun|Cyndi Lauper
1983|Sweet Dreams (Are Made of This)|Eurythmics
1983|Total Eclipse of the Heart|Bonnie Tyler
1984|Footloose|Kenny Loggins
1984|Forever Young|Alphaville
1984|Purple Rain|Prince
1984|Wake Me Up Before You Go-Go|Wham!
1985|Cheri Cheri Lady|Modern Talking
1985|Everybody Wants to Rule the World|Tears for Fears
1985|Money for Nothing|Dire Straits
1985|Take On Me|a-ha
1986|Livin' on a Prayer|Bon Jovi
1986|The Final Countdown|Europe
1987|I Wanna Dance with Somebody|Whitney Houston
1987|Never Gonna Give You Up|Rick Astley
1987|Sweet Child O' Mine|Guns N' Roses
1987|With or Without You|U2
1989|Like a Prayer|Madonna
1990|Thunderstruck|AC/DC
1990|Wind of Change|Scorpions
1991|Come As You Are|Nirvana
1991|Enter Sandman|Metallica
1991|Losing My Religion|R.E.M.
1991|Nothing Else Matters|Metallica
1991|November Rain|Guns N' Roses
1991|Smells Like Teen Spirit|Nirvana
1991|Under the Bridge|Red Hot Chili Peppers
1992|Creep|Radiohead
1992|Friday I'm in Love|The Cure
1992|I Will Always Love You|Whitney Houston
1992|Killing in the Name|Rage Against the Machine
1993|What Is Love|Haddaway
1994|Basket Case|Green Day
1994|Self Esteem|The Offspring
1994|Zombie|The Cranberries
1995|Gangsta's Paradise|Coolio
1995|Wonderwall|Oasis
1996|Killing Me Softly With His Song|Fugees
1996|Wannabe|Spice Girls
1997|Barbie Girl|Aqua
1997|Bitter Sweet Symphony|The Verve
1997|Everlong|Foo Fighters
1997|My Heart Will Go On|Céline Dion
1997|Song 2|Blur
1997|Torn|Natalie Imbruglia
1998|...Baby One More Time|Britney Spears
1998|Believe|Cher
1998|Iris|Goo Goo Dolls
1999|All Star|Smash Mouth
1999|All the Small Things|blink-182
1999|Californication|Red Hot Chili Peppers
1999|I Want It That Way|Backstreet Boys
1999|Mambo No. 5|Lou Bega
1999|Still D.R.E.|Dr. Dre
2000|Beautiful Day|U2
2000|In the End|Linkin Park
2000|It's My Life|Bon Jovi
2000|One More Time|Daft Punk
2000|Oops!... I Did It Again|Britney Spears
2000|Stan|Eminem
2000|The Real Slim Shady|Eminem
2000|Yellow|Coldplay
2001|Can't Get You Out of My Head|Kylie Minogue
2001|Chop Suey!|System of a Down
2001|How You Remind Me|Nickelback
2001|Whenever, Wherever|Shakira
2002|Can't Stop|Red Hot Chili Peppers
2002|Clocks|Coldplay
2002|Complicated|Avril Lavigne
2002|Lose Yourself|Eminem
2002|The Scientist|Coldplay
2002|Without Me|Eminem
2003|Bring Me to Life|Evanescence
2003|Crazy in Love|Beyoncé
2003|Hey Ya!|Outkast
2003|In Da Club|50 Cent
2003|Mr. Brightside|The Killers
2003|Numb|Linkin Park
2003|Seven Nation Army|The White Stripes
2003|Toxic|Britney Spears
2003|Where Is the Love?|Black Eyed Peas
2004|American Idiot|Green Day
2004|Boulevard of Broken Dreams|Green Day
2004|Mockingbird|Eminem
2004|Somewhere Only We Know|Keane
2004|Unwritten|Natasha Bedingfield
2004|Yeah!|Usher
2005|Feel Good Inc.|Gorillaz
2005|Fix You|Coldplay
2005|How to Save a Life|The Fray
2005|Hung Up|Madonna
2006|Chasing Cars|Snow Patrol
2006|Crazy|Gnarls Barkley
2006|Hips Don't Lie|Shakira
2006|Promiscuous|Nelly Furtado
2006|SexyBack|Justin Timberlake
2006|Welcome to the Black Parade|My Chemical Romance
2007|505|Arctic Monkeys
2007|Apologize|Timbaland
2007|Don't Stop the Music|Rihanna
2007|Stronger|Kanye West
2007|Umbrella|Rihanna
2008|Halo|Beyoncé
2008|Heartless|Kanye West
2008|I Kissed a Girl|Katy Perry
2008|I'm Yours|Jason Mraz
2008|Just Dance|Lady Gaga
2008|Poker Face|Lady Gaga
2008|Sex on Fire|Kings of Leon
2008|Single Ladies (Put a Ring on It)|Beyoncé
2008|Viva la Vida|Coldplay
2009|Bad Romance|Lady Gaga
2009|Fireflies|Owl City
2009|Hey, Soul Sister|Train
2009|I Gotta Feeling|Black Eyed Peas
2009|Party in the U.S.A.|Miley Cyrus
2009|TiK ToK|Kesha
2009|Uprising|Muse
2010|Baby|Justin Bieber
2010|Danza Kuduro|Don Omar
2010|Firework|Katy Perry
2010|Grenade|Bruno Mars
2010|Just the Way You Are|Bruno Mars
2010|Last Friday Night (T.G.I.F.)|Katy Perry
2010|Love the Way You Lie|Eminem
2010|Only Girl (In the World)|Rihanna
2010|Pumped Up Kicks|Foster the People
2010|Rolling in the Deep|Adele
2010|S&M|Rihanna
2010|The One That Got Away|Katy Perry
2010|Waka Waka (This Time for Africa)|Shakira
2011|A Thousand Years|Christina Perri
2011|Call Me Maybe|Carly Rae Jepsen
2011|Can't Hold Us|Macklemore
2011|Give Me Everything|Pitbull
2011|Levels|Avicii
2011|Moves Like Jagger|Maroon 5
2011|Paradise|Coldplay
2011|Party Rock Anthem|LMFAO
2011|Set Fire to the Rain|Adele
2011|Somebody That I Used to Know|Gotye
2011|Someone Like You|Adele
2011|Titanium|David Guetta
2011|Video Games|Lana Del Rey
2011|We Found Love|Rihanna
2011|What Makes You Beautiful|One Direction
2012|Another Love|Tom Odell
2012|Beauty and a Beat|Justin Bieber
2012|Demons|Imagine Dragons
2012|Diamonds|Rihanna
2012|Don't You Worry Child|Swedish House Mafia
2012|Hall of Fame|The Script
2012|Ho Hey|The Lumineers
2012|Let Her Go|Passenger
2012|Locked Out of Heaven|Bruno Mars
2012|Payphone|Maroon 5
2012|Radioactive|Imagine Dragons
2012|Skyfall|Adele
2012|Stay|Rihanna
2012|Summertime Sadness|Lana Del Rey
2012|Sweater Weather|The Neighbourhood
2012|Thrift Shop|Macklemore
2012|When I Was Your Man|Bruno Mars
2013|All of Me|John Legend
2013|Counting Stars|OneRepublic
2013|Dark Horse|Katy Perry
2013|Do I Wanna Know?|Arctic Monkeys
2013|Get Lucky|Daft Punk
2013|Happy|Pharrell Williams
2013|I Wanna Be Yours|Arctic Monkeys
2013|Pompeii|Bastille
2013|Riptide|Vance Joy
2013|Roar|Katy Perry
2013|Royals|Lorde
2013|Rude|MAGIC!
2013|Story of My Life|One Direction
2013|Take Me to Church|Hozier
2013|Timber|Pitbull
2013|Wake Me Up|Avicii
2013|Wrecking Ball|Miley Cyrus
2013|Young and Beautiful|Lana Del Rey
2014|A Sky Full of Stars|Coldplay
2014|Blank Space|Taylor Swift
2014|Chandelier|Sia
2014|I'm Not the Only One|Sam Smith
2014|Maps|Maroon 5
2014|Night Changes|One Direction
2014|Photograph|Ed Sheeran
2014|Rather Be|Clean Bandit
2014|Shake It Off|Taylor Swift
2014|Shut Up and Dance|WALK THE MOON
2014|Stay With Me|Sam Smith
2014|Style|Taylor Swift
2014|Sugar|Maroon 5
2014|Summer|Calvin Harris
2014|The Nights|Avicii
2014|Thinking Out Loud|Ed Sheeran
2014|Uptown Funk|Mark Ronson
2015|7 Years|Lukas Graham
2015|Cake by the Ocean|DNCE
2015|Can't Feel My Face|The Weeknd
2015|Faded|Alan Walker
2015|Hello|Adele
2015|Hymn for the Weekend|Coldplay
2015|I Took a Pill in Ibiza|Mike Posner
2015|Lean On|Major Lazer
2015|Love Me Like You Do|Ellie Goulding
2015|Love Yourself|Justin Bieber
2015|Lush Life|Zara Larsson
2015|Ride|twenty one pilots
2015|See You Again|Wiz Khalifa
2015|Sorry|Justin Bieber
2015|Stitches|Shawn Mendes
2015|Stressed Out|twenty one pilots
2015|The Hills|The Weeknd
2015|The Night We Met|Lord Huron
2015|Waiting for Love|Avicii
2015|What Do You Mean?|Justin Bieber
2016|24K Magic|Bruno Mars
2016|Can't Stop the Feeling!|Justin Timberlake
2016|Closer|The Chainsmokers
2016|Die For You|The Weeknd
2016|Don't Let Me Down|The Chainsmokers
2016|Heathens|twenty one pilots
2016|Human|Rag'n'Bone Man
2016|Into You|Ariana Grande
2016|Let Me Love You|DJ Snake
2016|One Dance|Drake
2016|Rockabye|Clean Bandit
2016|Say You Won't Let Go|James Arthur
2016|Side to Side|Ariana Grande
2016|Starboy|The Weeknd
2016|This Is What You Came For|Calvin Harris
2016|Treat You Better|Shawn Mendes
2016|Unstoppable|Sia
2016|We Don't Talk Anymore|Charlie Puth
2016|goosebumps|Travis Scott
2017|Attention|Charlie Puth
2017|Beggin'|Måneskin
2017|Believer|Imagine Dragons
2017|Despacito|Luis Fonsi
2017|Dusk Till Dawn|ZAYN
2017|HUMBLE.|Kendrick Lamar
2017|Havana|Camila Cabello
2017|I Like Me Better|Lauv
2017|IDGAF|Dua Lipa
2017|Mi Gente|J Balvin
2017|New Rules|Dua Lipa
2017|Perfect|Ed Sheeran
2017|Shape of You|Ed Sheeran
2017|Sign of the Times|Harry Styles
2017|Something Just Like This|The Chainsmokers
2017|Symphony|Clean Bandit
2017|There's Nothing Holdin' Me Back|Shawn Mendes
2017|Thunder|Imagine Dragons
2017|Unforgettable|French Montana
2017|rockstar|Post Malone
2018|Always Remember Us This Way|Lady Gaga
2018|God's Plan|Drake
2018|Happier|Marshmello
2018|High Hopes|Panic! At The Disco
2018|I Like It|Cardi B
2018|One Kiss|Calvin Harris
2018|SICKO MODE|Travis Scott
2018|Shallow|Lady Gaga
2018|Someone You Loved|Lewis Capaldi
2018|Sunflower|Post Malone
2018|Sweet but Psycho|Ava Max
2018|Taki Taki|DJ Snake
2018|Youngblood|5 Seconds of Summer
2018|lovely|Billie Eilish
2018|thank u, next|Ariana Grande
2019|7 rings|Ariana Grande
2019|Adore You|Harry Styles
2019|Blinding Lights|The Weeknd
2019|Circles|Post Malone
2019|Cruel Summer|Taylor Swift
2019|Dance Monkey|Tones And I
2019|Don't Start Now|Dua Lipa
2019|I Don't Care|Ed Sheeran
2019|Lover|Taylor Swift
2019|Memories|Maroon 5
2019|Señorita|Shawn Mendes
2019|Watermelon Sugar|Harry Styles
2019|bad guy|Billie Eilish
2020|Dynamite|BTS
2020|Heat Waves|Glass Animals
2020|Levitating|Dua Lipa
2020|Mood|24kGoldn
2020|Save Your Tears|The Weeknd
2021|Bad Habits|Ed Sheeran
2021|Cold Heart|Elton John
2021|Easy On Me|Adele
2021|Enemy|Imagine Dragons
2021|INDUSTRY BABY|Lil Nas X
2021|Kiss Me More|Doja Cat
2021|Leave the Door Open|Silk Sonic
2021|MONTERO (Call Me By Your Name)|Lil Nas X
2021|STAY|The Kid LAROI
2021|Shivers|Ed Sheeran
2021|Woman|Doja Cat
2021|drivers license|Olivia Rodrigo
2021|good 4 u|Olivia Rodrigo
2022|About Damn Time|Lizzo
2022|Anti-Hero|Taylor Swift
2022|As It Was|Harry Styles
2022|Calm Down|Rema
2022|End of Beginning|Djo
2022|I Ain't Worried|OneRepublic
2022|I'm Good (Blue)|David Guetta
2022|Kill Bill|SZA
2022|Stick Season|Noah Kahan
2022|Unholy|Sam Smith
2023|Daylight|David Kushner
2023|Flowers|Miley Cyrus
2023|Lose Control|Teddy Swims
2023|Paint The Town Red|Doja Cat
2023|Seven|Jung Kook
2023|greedy|Tate McRae
2023|vampire|Olivia Rodrigo
2024|A Bar Song (Tipsy)|Shaboozey
2024|APT.|ROSÉ
2024|BIRDS OF A FEATHER|Billie Eilish
2024|Beautiful Things|Benson Boone
2024|Die With A Smile|Lady Gaga
2024|Espresso|Sabrina Carpenter
2024|Good Luck, Babe!|Chappell Roan
2024|Please Please Please|Sabrina Carpenter
2024|That's So True|Gracie Abrams
2024|Too Sweet|Hozier
2025|Abracadabra|Lady Gaga
2025|Golden|HUNTR/X
2025|Manchild|Sabrina Carpenter
2025|Ordinary|Alex Warren
2025|The Fate of Ophelia|Taylor Swift`,

  ungarisch: `
2012|Belehalok|Majka
2015|Eső|Margaret Island
2015|Darabokra törted a szívem|Halott Pénz
2015|Emlékszem, Sopronban|Wellhello
2015|Varázsszavak|Kowalsky meg a Vega
2016|Valami van a levegőben|Halott Pénz
2017|Mindenki táncol|Majka
2018|Nem tudja senki|Follow The Flow
2018|Anyám mondta|Follow The Flow
2021|Mind1|Azahriah
2022|tevagyazalány|Azahriah
2022|Úristen|Valmar
2022|Pullup|Azahriah
2022|Felednéd|Azahriah
2022|Várnék|Dzsúdló
2022|four moods|Azahriah
2022|rút|Azahriah
2022|Papa|DESH
2023|3 Nap|Manuel
2023|Balenciaga|Manuel
2023|Introvertált dal|Azahriah
2023|Gát|Azahriah
2023|szosziazi|Azahriah
2023|Haramia|DESH
2024|TÜKÖRTEREM|Beton.Hofi
2024|Voodoo Baba|Manuel
2024|Strawberry|DESH
2024|BAKPAKK|DESH
2024|PANNONIA|DESH
2024|SUV|DESH
2024|MOKKA|DESH
2024|díva|Dzsúdló
2024|Jégszívű lány|BSW
2025|Csurran, cseppen|Majka
2025|Talpra cigányok|DESH
2025|Vinnipu|DESH
2025|SÖTÉT|Dzsúdló
2025|Szar az élet|Mehringer
2025|BE VAGYOK ZÁRVA|Beton.Hofi
2025|TOP TIER|Bruno X Spacc
2026|Jól leszek újra|Nagy Bogi
2026|TIP TIP|DESH
2026|Dada|Manuel
2026|Michelin csillag|Pogány Induló
2026|Féltéglák|Mehringer
2026|Boszorkány|Mehringer
2026|Kiskece|DESH
2026|kamera|Dzsúdló
2026|Van Valami|T. Danny
2026|SUV 2|DESH
2026|HELLO HELLO|Beton.Hofi
2026|SZALAD EL|Beton.Hofi
2026|Celica|Manuel`,

  weihnachten: `
1963|Christmas (Baby Please Come Home)|Darlene Love
1963|It's the Most Wonderful Time of the Year|Andy Williams
1964|A Holly Jolly Christmas|Burl Ives
1970|Feliz Navidad|José Feliciano
1971|Happy Xmas (War Is Over)|John Lennon
1973|Merry Xmas Everybody|Slade
1979|Wonderful Christmastime|Paul McCartney
1980|Stop the Cavalry|Jona Lewie
1984|Last Christmas|Wham!
1984|Do They Know It's Christmas?|Band Aid
1986|Driving Home for Christmas|Chris Rea
1987|Fairytale of New York|The Pogues
1988|Mistletoe and Wine|Cliff Richard
1994|All I Want for Christmas Is You|Mariah Carey
2003|Christmas Time (Don't Let the Bells End)|The Darkness
2011|Mistletoe|Justin Bieber
2013|One More Sleep|Leona Lewis
2014|Santa Tell Me|Ariana Grande
2017|Snowman|Sia`
};
for (const k in SONGS)
  SONGS[k] = SONGS[k].trim().split('\n').map(l => { const [y, t, a] = l.split('|'); return { y: +y, t, a }; });
