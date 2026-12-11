// data-syma-ideas.js — setup ideas for "So You've Met a Thousand Year Old
// Vampire". Original writing for this app (not from the book). Each pack is
// one coherent setting; the setup cards draw only from the pack in use.
// Tokens: {name} = your Character's first name, {rel1}/{rel2} = the first
// and second people introduced (filled from the pack's `rels`).

const symaIdeaPacks = [
    {
        key: 'lisbon', label: 'Lisbon, 1755',
        names: ['Inês Valadares', 'Tomás Rebelo', 'Benedita Sousa', 'Duarte Pimentel'],
        rels: [
            { name: 'Father Anselmo', pronouns: 'he/him', desc: 'my confessor, who taught me my letters' },
            { name: 'Graça', pronouns: 'she/her', desc: 'my cousin, quick to laugh at my plans' },
            { name: 'Senhor Coelho', pronouns: 'he/him', desc: 'the wine merchant I owe money to' },
            { name: 'Mestre Barros', pronouns: 'he/him', desc: 'the old lacemaker who keeps our books' },
            { name: 'Leonor', pronouns: 'she/her', desc: 'a novice at the convent, my oldest friend' }
        ],
        life1: [
            'I am {name}, a lacemaker in the Alfama. I sell to the fine houses above the river and dream of a shop with my name over the door. Had the Vampire never come, I would have died under the rubble of the great earthquake this November.',
            'I am {name}, a clerk at the customs house, good with sums and bad with people. My family is small and loud and always short of money. Without the Vampire, I would have grown old copying ledgers, and been content.'
        ],
        life2: [
            '{rel1} has known me since I was a child and still corrects my grammar. He is the only one who believes I could be more than I am.',
            'I owe {rel1} more than I can repay, and he never lets me forget it — though he always lends me more.'
        ],
        life3: [
            'I have saved every spare réis for two years. {rel2} found the purse and told the whole street I mean to become a lady.',
            'I entered a lace collar in the Queen’s competition. It was not chosen. {rel2} says I should be grateful it was even looked at.'
        ],
        life4: [
            'I am carrying a wedding veil up the hill at dusk to a house whose shutters are always closed.',
            'I am locking up the customs house late; the lamp has gone out and someone is still inside.'
        ],
        meet: {
            secret: ['The lady of the shuttered house pays in coins a hundred years old. When she leans over my work her reflection is missing from the window glass.'],
            trust: ['The lady of the house asks me to stay and sew by candlelight, and tells me I am the only one in Lisbon she can speak to plainly.']
        }
    },
    {
        key: 'london', label: 'London, 1888',
        names: ['Ada Quill', 'Samuel Fenwick', 'Harriet Mayhew', 'Thomas Ashdown'],
        rels: [
            { name: 'Mrs. Pell', pronouns: 'she/her', desc: 'my landlady, who reads everyone’s post' },
            { name: 'Jonah Tibbs', pronouns: 'he/him', desc: 'a printer’s devil and my dearest friend' },
            { name: 'Inspector Raine', pronouns: 'he/him', desc: 'a policeman who drinks at my brother’s pub' },
            { name: 'Clara', pronouns: 'she/her', desc: 'my sister, married above us and ashamed of it' },
            { name: 'Dr. Okafor', pronouns: 'he/him', desc: 'the only physician in Whitechapel who will see us on credit' }
        ],
        life1: [
            'I am {name}, a typesetter at a penny-dreadful press. I set other people’s murders in lead by day and write my own stories by night. If the Vampire had not come, I would have died of consumption at thirty-one, unpublished.',
            'I am {name}, a hospital porter with clever hands and no prospects. I live two streets from where I was born. Without the Vampire, I would have emigrated to Canada and never written home.'
        ],
        life2: [
            '{rel1} took me in when I had nothing and has never once asked for the rent on time — only for the gossip.',
            'I have known {rel1} since we were both too small to see over the counter. We share everything, including our debts.'
        ],
        life3: [
            'I sent my story to three magazines. {rel2} found the rejection letters and pinned them over my bed as a joke.',
            'I have been learning to read medical Latin from library books. {rel2} caught me at it and has not stopped teasing.'
        ],
        life4: [
            'I am walking home through the fog after a double shift, counting the gas lamps that have gone out.',
            'I am at the docks, collecting a crate of type for the press, when the last ferry is late.'
        ],
        meet: {
            secret: ['The gentleman who commissions a private printing pays in sovereigns and asks for the work to be delivered after midnight. His cuffs are stiff with something that is not ink.'],
            trust: ['A stranger in an old-fashioned coat asks me to read his letters aloud to him, and to tell no one what they say.']
        }
    },
    {
        key: 'neworleans', label: 'New Orleans, 1924',
        names: ['Lucille Broussard', 'Henri Toussaint', 'Josephine Marchand', 'Earl Batiste'],
        rels: [
            { name: 'Aunt Delphine', pronouns: 'she/her', desc: 'raised me, runs a boarding house on Rampart Street' },
            { name: 'Sonny Leblanc', pronouns: 'he/him', desc: 'trumpet player, my sometime sweetheart' },
            { name: 'Mr. Castellano', pronouns: 'he/him', desc: 'owns the club, owns the police, owns my contract' },
            { name: 'Ruby', pronouns: 'she/her', desc: 'the cigarette girl who knows everyone’s business' },
            { name: 'Père Antoine', pronouns: 'he/him', desc: 'an old priest who still says Mass for the river men' }
        ],
        life1: [
            'I am {name}, a singer at a club off Basin Street, good enough to be noticed and not good enough to leave. If the Vampire had not come, I would have married a dentist in Baton Rouge and stopped singing altogether.',
            'I am {name}, a piano tuner who knows every instrument in the Quarter by its sour notes. Without the Vampire, I would have drunk myself out of work by forty.'
        ],
        life2: [
            '{rel1} took me in after the fever took my mother. She calls me her little bird and charges me half rent.',
            'I met {rel1} the night the club flooded; we bailed water together until dawn and have been inseparable since.'
        ],
        life3: [
            'I have been saving for a record audition in Chicago. {rel2} says Chicago will eat me alive.',
            'I wrote my first song and played it for {rel2}, who cried, and then told everyone I cried.'
        ],
        life4: [
            'I am singing the last set to an empty room, except for one table near the back that never orders a drink.',
            'I am tuning an old upright in a house in the Garden District that has been shut up since the war.'
        ],
        meet: {
            secret: ['The man at the back table applauds without a sound. Later I see him on the levee, kneeling over a drunk who does not get up.'],
            trust: ['The owner of the shut-up house asks me to play for her, just once, a song nobody has heard since 1803. She knows I can learn it.']
        }
    },
    {
        key: 'edo', label: 'Edo, 1803',
        names: ['Oharu', 'Kensuke', 'Tama', 'Ihei'],
        rels: [
            { name: 'Grandmother Sato', pronouns: 'she/her', desc: 'runs our noodle stall and the whole lane' },
            { name: 'Jūrō', pronouns: 'he/him', desc: 'a kabuki stagehand, my oldest friend' },
            { name: 'Lady Matsudaira', pronouns: 'she/her', desc: 'a samurai’s widow who buys my fans' },
            { name: 'Gonbei', pronouns: 'he/him', desc: 'the ward headman, honest and tired' },
            { name: 'Kiku', pronouns: 'she/her', desc: 'a geisha apprentice with debts like mine' }
        ],
        life1: [
            'I am {name}, a fan-painter in Nihonbashi. I paint cranes and plum blossoms for people richer than me. If the Vampire had not come, I would have died in the great fire of 1806 with my brushes in my hands.',
            'I am {name}, a lantern-maker’s child who was meant to inherit the shop. Without the Vampire, I would have married well and made lanterns until I was very old.'
        ],
        life2: [
            '{rel1} has fed half the lane on credit for thirty years. She says I am too thin and too proud.',
            '{rel1} learned to swim in the same canal I did, sixty years before me. She still says I swim like a dropped fan.'
        ],
        life3: [
            'I painted a fan for the summer festival that everyone talked about. {rel2} says it went to my head.',
            'I have been copying the prints of a famous master in secret. {rel2} found them and wants half of what they sell for.'
        ],
        life4: [
            'I am delivering fans to a house by the river where the lanterns are lit but no one ever answers the gate.',
            'I am walking home after the theatre closes, past the temple bell that rings at the wrong hour.'
        ],
        meet: {
            secret: ['The customer behind the screen never shows a face. When I bow, I see that its shadow on the paper does not bow back.'],
            trust: ['A stranger in old court robes asks me to paint a fan of a garden that burned two hundred years ago, and describes every stone of it.']
        }
    },
    {
        key: 'seoul', label: 'Seoul, today',
        names: ['Han Ji-woo', 'Park Seo-yeon', 'Kim Do-hyun', 'Lee Mi-rae'],
        rels: [
            { name: 'Eomma', pronouns: 'she/her', desc: 'my mother, who calls every evening at nine' },
            { name: 'Joon', pronouns: 'he/him', desc: 'my roommate, a night-shift nurse' },
            { name: 'Manager Choi', pronouns: 'he/him', desc: 'my boss at the convenience store' },
            { name: 'Ha-eun', pronouns: 'she/her', desc: 'my best friend since school, now a lawyer' },
            { name: 'Mr. Bae', pronouns: 'he/him', desc: 'the old man who feeds the alley cats' }
        ],
        life1: [
            'I am {name}, working nights at a convenience store while I study for an exam I have failed twice. If the Vampire had not come, I would have passed on the fourth try and spent forty years in an office I hated.',
            'I am {name}, a delivery rider who knows every alley in Mapo-gu. Without the Vampire, I would have saved enough to open a small café, and been happy.'
        ],
        life2: [
            '{rel1} worries about me professionally and personally. She sends side dishes I never have time to eat.',
            'I live with {rel1} in a flat the size of a coffin. We mostly communicate by notes on the fridge.'
        ],
        life3: [
            'I finally applied for the job I actually want. {rel2} helped me write the letter and then told me not to get my hopes up.',
            'I started posting my drawings online. {rel2} is my only follower who isn’t a bot.'
        ],
        life4: [
            'It is 3 a.m. at the store. A customer is standing at the drinks fridge and has not moved for twenty minutes.',
            'I am delivering an order to a rooftop flat in a building that does not appear on the map app.'
        ],
        meet: {
            secret: ['The customer at 3 a.m. buys nothing but pays me anyway, in coins from a country that no longer exists. On the security camera, the aisle is empty.'],
            trust: ['The tenant on the roof asks me to come back every night at the same time, and to bring nothing — just to sit and tell them what the city is like now.']
        }
    },
    {
        key: 'cairo', label: 'Cairo, 1923',
        names: ['Nadia Haddad', 'Youssef Mansour', 'Leila Fakhry', 'Edward Pryce'],
        rels: [
            { name: 'Umm Karim', pronouns: 'she/her', desc: 'my landlady in Bab al-Louq, who misses nothing' },
            { name: 'Professor Whitcombe', pronouns: 'he/him', desc: 'the Egyptologist I translate for, half-blind and proud' },
            { name: 'Samir', pronouns: 'he/him', desc: 'my brother, a nationalist with a printing press' },
            { name: 'Mrs. Ferrante', pronouns: 'she/her', desc: 'owns the café where I read the foreign papers' },
            { name: 'Hassan the porter', pronouns: 'he/him', desc: 'carries crates at the museum and knows every rumour' }
        ],
        life1: [
            'I am {name}, a translator who reads five languages and is paid for two. The city is restless and the British are nervous. Had the Vampire never come, I would have taught French to the daughters of pashas until I was grey.',
            'I am {name}, a photographer’s assistant who develops other people’s pictures of the pyramids. Without the Vampire, I would have opened my own studio in Alexandria and photographed weddings for forty years.'
        ],
        life2: [
            '{rel1} rents me two rooms and a great deal of advice. She says a person who reads at night is hiding from something.',
            '{rel1} lets me work at her late husband’s desk and asks for one page of my translations as rent. She reads every word.'
        ],
        life3: [
            'I have been writing a dictionary of the words my grandmother used. {rel2} laughed and said nobody will print it.',
            'I want to sit the examination for the Ministry. {rel2} thinks a person like me will never be let through the door.'
        ],
        life4: [
            'I am cataloguing a crate from an excavation near Saqqara, alone in the museum storeroom after closing.',
            'I am walking home along the Nile at night when the call to prayer comes at the wrong hour.'
        ],
        meet: {
            secret: ['The crate’s inventory lists one item more than it holds. When I count again, a woman is sitting on the lid, reading the list over my shoulder in a language no one has spoken for three thousand years.'],
            trust: ['A foreign scholar asks me to read aloud the letters that arrive for him, because, he says, his eyes are tired of daylight. He trusts no one else with them.']
        }
    },
    {
        key: 'petrograd', label: 'Petrograd, 1917',
        names: ['Vera Solovyova', 'Mikhail Orlov', 'Anya Belinskaya', 'Pyotr Danilov'],
        rels: [
            { name: 'Grandfather Ilya', pronouns: 'he/him', desc: 'a retired clockmaker who still winds every clock in the flat' },
            { name: 'Katya', pronouns: 'she/her', desc: 'my friend from the tram depot, braver than me' },
            { name: 'Comrade Rybakov', pronouns: 'he/him', desc: 'chairs the house committee and counts our coal' },
            { name: 'Madame Lvova', pronouns: 'she/her', desc: 'a former countess I give piano lessons to, for bread' },
            { name: 'Father Gleb', pronouns: 'he/him', desc: 'a priest who keeps a church open without permission' }
        ],
        life1: [
            'I am {name}, a typist at the Admiralty, which now belongs to whoever shouts loudest. I queue for bread before dawn. Had the Vampire never come, I would have left on the last train south and died of typhus in Kyiv.',
            'I am {name}, a piano teacher with no pupils who can pay. The winter is coming and the city is hungry. Without the Vampire, I would have survived it all, joined the Party, and never played again.'
        ],
        life2: [
            '{rel1} winds the clocks every evening as if time still matters. He calls me by my mother’s name when he is tired.',
            'I share a stove and a ration card with {rel1}. We argue about politics and lend each other boots.'
        ],
        life3: [
            'I have been saving sugar to trade for a ticket out. {rel2} found the jar and said running away is a kind of treason.',
            'I played at a meeting and the hall went silent. {rel2} says I should play only what the committee approves.'
        ],
        life4: [
            'I am typing the night’s orders by candlelight in an empty ministry when the telephone rings, though the lines were cut a week ago.',
            'I am giving a lesson in a palace where the furniture has all been sold, and the last mirror is covered with a sheet.'
        ],
        meet: {
            secret: ['The officer who signs the night orders never stands near the stove and never eats. Under his cuff his wrist is cold as the river, and the signature is dated 1812.'],
            trust: ['A stranger in an old-fashioned uniform asks me to hide a music box in my piano. He says it is the only thing he has left, and that I am the only person in the city he trusts.']
        }
    },
    {
        key: 'ohio', label: 'Ohio, 1976',
        names: ['Debbie Kowalski', 'Ray Albright', 'Linda Marsh', 'Curtis Freeman'],
        rels: [
            { name: 'Mom', pronouns: 'she/her', desc: 'works nights at the hospital, worries in the daytime' },
            { name: 'Darnell', pronouns: 'he/him', desc: 'my best friend, fixes cars, wants out of this town' },
            { name: 'Mr. Hendricks', pronouns: 'he/him', desc: 'manages the roller rink where I work' },
            { name: 'Sheila', pronouns: 'she/her', desc: 'my older sister, married young, never lets me forget it' },
            { name: 'Sheriff Doyle', pronouns: 'he/him', desc: 'went to school with my dad and watches me like a hawk' }
        ],
        life1: [
            'I am {name}, nineteen, working the skate counter at the rink off Route 33 while the steel plant lays everybody off. Had the Vampire never come, I would have married the first boy who asked and stayed here forever.',
            'I am {name}, a night clerk at a motel by the interstate, saving for community college. Without the Vampire, I would have become an accountant in Columbus and been quietly happy.'
        ],
        life2: [
            '{rel1} leaves notes on the fridge and casseroles in the oven. We have not had a real conversation since Dad left.',
            '{rel1} raised my sister and me on night shifts and coffee. She still checks whether I have eaten, though I am nineteen.'
        ],
        life3: [
            'I sent an application to Ohio State and told nobody. {rel2} found the envelope and asked who I think I am.',
            'I have been learning guitar from a library book. {rel2} heard me practising in the garage and laughed for a week.'
        ],
        life4: [
            'I am closing up the rink after the Saturday-night skate. One skater is still going round under the mirror ball, alone, in perfect silence.',
            'I am on the night shift at the motel when a guest checks in with no car, no luggage, and cash from 1932.'
        ],
        meet: {
            secret: ['The last skater pays in old silver dollars and leaves no marks on the floor. In the office mirror, the rink behind me is empty.'],
            trust: ['The guest in Room 9 asks me to knock at sunset every day and tell them what is on the news. They say I am the only person in town who doesn’t ask questions.']
        }
    }
];

if (typeof module !== 'undefined' && module.exports) module.exports = { symaIdeaPacks: symaIdeaPacks };
