// So You've Met a Thousand Year Old Vampire — Prompt text (Tim Hutchings, ©2026
// Petit Guignol LLC). Bundled at the owner's request for their own play.
// `symaPrompts[n][tier]` = { text, options?: [string, string] }; option text
// holds the story line(s) then the instructions. `symaAlt` = Appendix I
// ({ n, g: 'sequence'|'first'|'second'|'third', t }).
// Source fix: 25b option 1 is missing from the plaintext (it repeats the
// entry); its text was taken from the printed book, page 25.
const symaPrompts = {
 "1": {
  "a": {
   "text": "The Vampire becomes a hungering, frightful thing.",
   "options": [
    "You are in danger.\nTake a Skull. Check the Coffin. Change a Life into a Betrayal or a Secret.",
    "The Vampire attacks a Relationship. They now know what the Vampire is, even if you don’t.\nChange a Life into a Trust or Betrayal. Take a Skull and add two Skulls to each Relationship."
   ]
  },
  "b": {
   "text": "The Vampire’s hunger is unrelenting.",
   "options": [
    "The Vampire comes for you again; this time there is no escape.\nTake three Skulls. Check the Coffin. If you survive, remove two Skulls. Change a Life or Trust into a Betrayal or a Secret",
    "To save yourself, you deliver a Relationship into the clutches of the Vampire.\nAdd three Skulls to the Relationship. Change a Life into a Secret. For the rest of the game you may choose to Check the Coffin for a Relationship in lieu of Checking the Coffin for yourself. Now, Check the Coffin."
   ]
  },
  "c": {
   "text": "The one great truth is that the Vampire must feed. You form a cult dedicated to sating its hunger. Begin a New Arc with a Life introducing two new Relationships who join you in serving the Vampire."
  }
 },
 "2": {
  "a": {
   "text": "The Vampire gives you a raw, visceral experience that explodes your understanding of the world. What happened? Was it transgressive? Primordial? Magical?",
   "options": [
    "This world is an incredible place.\nChange a Life or Betrayal to a Strength.",
    "Pull away. It’s too much.\nChange a Betrayal to a Strength. Take a Skull. Which Relationship were you thinking of when you rejected the Vampire? Add a Skull to that Relationship"
   ]
  },
  "b": {
   "text": "A Relationship prepared for the Vampire’s attack on them. It did little good. Or did they await its coming willingly?",
   "options": [
    "You see where they failed.\nChange any Experience into a Strength.",
    "Vow revenge. The Vampire mocks your words.\nChange a Life into a Betrayal."
   ]
  },
  "c": {
   "text": "The Vampire makes a damning, disastrous error and things change dramatically. Power structures are inverted; the Vampire loses all of its powers, possessions or friends; the hunter becomes the hunted. The error ripples through every aspect of the Vampire’s existence and affects every Relationship. Begin a New Arc with a Strength or a Betrayal in which everything unfolds just as you predicted."
  }
 },
 "3": {
  "a": {
   "text": "The Vampire has a servant, henchman, or minder. Create an Unusual Relationship.",
   "options": [
    "Where the Vampire goes, they go. Are they alert like a bodyguard? Do they fawn over the Vampire? Do they wheedle and implore? You see them alone and approach.\nChange any Experience to a Life.",
    "There’s something odd about this person. Do they dissolve into the background when unneeded? Do they sometimes stand tall and dominate the Vampire?\nChange a Life into a Secret."
   ]
  },
  "b": {
   "text": "The Vampire is involved in a discreet game of cat and mouse with some clever opponent. Who is pursuing whom? Do the participants carry out their chase with a perverse sense of good sportsmanship, each honoring the other’s clever rue de guerres? The Vampire’s opponent might reveal themselves at any point during the game, even as a Relationship in disguise, but not quite yet.",
   "options": [
    "You suspect one side or the other is using you as a tool in this game.\nChange a Life to a Secret or Betrayal.",
    "You receive a warning from one side of the contest which you immediately share with the other.\nChange any Experience to a Secret or Trust."
   ]
  },
  "c": {
   "text": "Two minor Shakespearean characters observe your life from their corner of the stage. They make witty and sarcastic comments which provide insight into things you yourself find unclear. Begin a New Arc with a Secret in which Fool #1 remarks on how the Vampire is positioning you between it and its foe. Experiences under this Arc should be alternating lines of dialog between Fool #1 and Fool #2. You may make Relationship entries for the fools, but God help you if you do so."
  }
 },
 "4": {
  "a": {
   "text": "The Vampire goes to a secret place and you follow. Is it beautiful? Strange? Exhilarating? In what peculiar way does the Vampire gain access?",
   "options": [
    "The Vampire brought you here as a challenge and you exceed expectations. It is pleased and, perhaps, a little taken aback.\nChange a Life or Betrayal into a Strength.",
    "Disjointed memories of this night will haunt you, although you can never quite remember exactly what happened.\nChange a Life or a Strength into a Betrayal or a Secret.\nTake a Skull."
   ]
  },
  "b": {
   "text": "You return to this mysterious place on your own. Why is it a terrible mistake?",
   "options": [
    "Someone associates you with the Vampire and it makes you feel foolish. What bargain do you strike to keep the visit secret from the Vampire?\nChange a Strength or Trust into a Betrayal. Take a Skull.",
    "You become lost, injured, or otherwise imperiled. The Vampire must rescue you. Does the Vampire seem disappointed? Furious? Disinterested? Proud?\nChange any Experience into a Betrayal or a Secret."
   ]
  },
  "c": {
   "text": "Ghostly orchestras manifest under the full moon; ethereal mushrooms sprout from the rich humus in which the Vampire sleeps; wispy hands reach forth from shadows to caress and pluck at those petitioning favors... Begin a New Arc with a Life in which some phantasm of the Vampire becomes real. Create a new Supernatural Relationship."
  }
 },
 "5": {
  "a": {
   "text": "The Vampire consumes your thoughts. You dream about it constantly, wonder at its motives, and can’t help but seek it out.",
   "options": [
    "You cannot find it. You feel like the harder you search, the further away you get.\nChange a Trust or Secret to a Life or Betrayal.",
    "The Vampire makes idle talk with you, leaving you frustrated. You want more.\nChange any Experience to a Betrayal."
   ]
  },
  "b": {
   "text": "You do something drastic to get the Vampire’s attention.",
   "options": [
    "Completely mess this up. You blame the Vampire even though it wasn’t involved?\nChange a Life or a Strength into a Betrayal.",
    "The Vampire really sees you for the first time. You have its attention and feel you’ve grabbed a tiger by the tail.\nChange a Life or Betrayal into Trust"
   ]
  },
  "c": {
   "text": "What, this old thing? The Vampire begs a simple gift of you–your grandfather’s tie pin, the key to your mistress’s hunting lodge in the mountains, a lock of hair. This innocuous boon, easily given, will turn out to be very important later. Right now, though, it is just a small thing easily shared with a new friend. Begin a New Arc with a Strength, in which you find pleasure in giving the gift ."
  }
 },
 "6": {
  "a": {
   "text": "You have a bully or odious pest. Has this person always been a thorn in your side, or is this a recent development? Create a new Mundane Relationship.",
   "options": [
    "You assert yourself. The bully is still a bully, but you’ve shown them there is a price to pay.\nChange any Strength to a Life.",
    "The Vampire intervenes on your behalf, whether you asked it to or not. Your chastened enemy now knows the Vampire as something unnatural.\nChange any Experience to a Life or a Betrayal."
   ]
  },
  "b": {
   "text": "An unconscious sailor cast up on the beach, a lost wayfarer seeking shelter from the storm, a refugee fleeing authorities–a person in need arrives. Create a Mundane Relationship.",
   "options": [
    "The Vampire takes them in and displays an easy competency in treating their many hurts. How do you help the Vampire aid this person?\nChange a Trust or Secret to a Life or Trust.",
    "You hide this person from the Vampire.\nChange a Trust or a Life to a Secret. Take a Skull."
   ]
  },
  "c": {
   "text": "The Vampire uses its prisoners in a way unrelated to feeding. Are they used to propitiate some greater, more awful being? Are they laborers in concealed spaces underground? Are they enrolled in the Vampire’s multi-level marketing network? Begin a New Arc with a Betrayal or Trust in which you assist the Vampire in training or preparing a new prisoner. Create a Mundane or Unusual Relationship."
  }
 },
 "7": {
  "a": {
   "text": "The Vampire Tells a Story about a long journey it has recently taken. Is it a tale of adventure, of exploration, of sybaritic exploitation? Is the Vampire describing how it came to your land? Are you told this story directly or do you puzzle it together from clues?",
   "options": [
    "You are enchanted with the story’s romance. This person is simply fascinating!\nChange a Life to a Trust.",
    "You check up on the story later. What proves to be false? What surprising part is true?\nChange any Experience to a Secret."
   ]
  },
  "b": {
   "text": "The Vampire frequents a place travelers use–a highway rest stop, a seedy convention hotel, a train line that connects two cities. It enjoys anonymity here, as another face in the crowd. Does the Vampire find victims here? How does it avoid the authorities that manage the place? What forced the Vampire to move on to another location? Create a Relationship who never leaves this place.",
   "options": [
    "What are they up to? You skulk and spy and learn much and nothing all at once.\nChange a Life to a Secret.",
    "Are you concerned for an innocent?\nChange a Trust to a Life."
   ]
  },
  "c": {
   "text": "The Vampire is rebelling against whatever is on offer. The government? Local power brokers? God? Things will get very messy very fast. Is the Vampire foolish and angry? Calm and crafty? It will eventually sacrifice a Relationship for the cause. Begin an Arc with an Experience introducing a Relationship who represents the opposite party in this conflict."
  }
 },
 "8": {
  "a": {
   "text": "What draws you to the Vampire? Or what do you think draws them to you? Are you watching them from afar? Have you scraped up an introduction?",
   "options": [
    "The Vampire needs you in some way, even if you don’t yet know how.\nChange a Life into a Strength.",
    "The Vampire has an indefinable charisma or animal magnetism.\nChange a Trust or Betrayal a Life."
   ]
  },
  "b": {
   "text": "The Vampire recruits an enemy of yours to cement its power, complete a task, or intimidate you. The Vampire Tells a Story to explain what they are trying to accomplish together.",
   "options": [
    "The Relationship is higher than you in whatever hierarchy can be written onto this situation. What perquisites do they enjoy? What annoyances do they inflict? What thing of value do they take from you?\nChange a Life or Strength to a Betrayal",
    "You have finally had enough and strike your enemy down. Does this mean a fistfight? A murder? Sabotage? Informing on them?\nChange a Betrayal or Trust to a Strength or Life. Take two Skulls yourself and add two Skulls to the Relationship."
   ]
  },
  "c": {
   "text": "The Vampire Tells a Story of hidden places, false faces, and the vagueness of “real.” You realize you have been living in a false reality–your beloveds are not what they appear; the places you know are shadows of something else. Begin a New Arc with a Life in which you accidentally reveal your new knowledge to a Relationship."
  }
 },
 "9": {
  "a": {
   "text": "You are in a public or social space when the Vampire arrives in an unlikely, alarming, or dreadful manner. A Relationship you wished to keep ignorant of your interest in the Vampire is also present.",
   "options": [
    "You are shocked and delighted; others are scandalized or outraged. This person is marvelous!\nChange a Life or a Betrayal to a Trust.",
    "The Vampire has transgressed social mores, created a dangerous situation, or otherwise violated the laws of God and man.\nChange a Life or a Trust to a Betrayal. Take a Skull if you confront the Vampire about its actions."
   ]
  },
  "b": {
   "text": "All your Relationships know some odd fact or piece of gossip related to the Vampire.",
   "options": [
    "Your Relationships want you to avoid the Vampire, betray it, marry it, or to take some other action that meets their expectations.\nChange a Strength or Betrayal into a Life. Add a Skull to each Relationship.",
    "The rumors shared by your Relationships are grossly, humorously wrong... All but one who is entirely correct.\nGive that Relationship five Skulls. Change a Secret or Life into a Life or Strength."
   ]
  },
  "c": {
   "text": "The Vampire’s arrival coincides with war, plague, the rise of authoritarianism, or some other disaster. The two are connected, but how? Is the Vampire a scavenger, following death and hopelessness? Does the dust storm follow the Vampire like a tame dog? Are the Vampire and the disaster inextricably bound together, waxing and waning as one? Does the Vampire know there’s a connection? Begin a New Arc with a Life describing the death of a Relationship."
  }
 },
 "10": {
  "a": {
   "text": "The Vampire comes to your home. How did it know where you live? Does it come as a guest? On legitimate or contrived business? Or is its rubbery white face pressed against the window glass, watching you?",
   "options": [
    "This is unsettling but nothing bad will happen.\nChange any Experience into a Trust or a Life.",
    "A Relationship has invited the Vampire into your home. You find the two of them chatting amicably.\nChange any Experience into a Life or a Secret. Add two Skulls to the third party they were discussing."
   ]
  },
  "b": {
   "text": "The Vampire moves in next door, has regular business at your place of work, or in some other way becomes very present in your life. Create a Mundane Relationship, if appropriate.",
   "options": [
    "This is clearly contrived so the Vampire can be near you or a Relationship.\nChange a Life or Trust to a Secret or Life.",
    "When interacting with you in this space, the Vampire conducts itself perfectly as a neighbor, a business associate, or whatever is appropriate. Outside of this social space it is much different.\nChange any Experience to a Secret or Betrayal."
   ]
  },
  "c": {
   "text": "The slow collapse of civilization begins to affect your life–corruption, rolling power outages, shortages of food and medicine, a failure of civil services... This will not get better. Begin a New Arc with a Life in which the Vampire finally experiences some want which can no longer be satisfied."
  }
 },
 "11": {
  "a": {
   "text": "How does the Vampire affect people when it enters a room? How does it affect you? Where do you feel it in your body?",
   "options": [
    "All eyes lock onto the Vampire and the room falls silent like birds enthralled by a serpent.\nChange a Strength to a Betrayal or a Secret.",
    "The Vampire drifts into a room without attracting notice, or seemingly manifests out of nothing. You struggle to even focus your eyes on it until it wants your attention.\nChange a Life to a Trust or a Strength. Take a Skull."
   ]
  },
  "b": {
   "text": "The Vampire’s recent acquaintance finds their way to you. Are they a victim? A roistering companion? Someone who knows the Vampire by another name? Create a Mundane or Unusual Relationship.",
   "options": [
    "They tell you things about the Vampire, good or bad, true or not. Why do they want you to know all of this? Does their information feel truthful?\nChange a Secret to a Strength.",
    "They insist you stay away from the Vampire and back this up with threats against you or a vulnerable Relationship. Are they jealous? Are they protecting you?\nChange a Secret or a Trust to a Life."
   ]
  },
  "c": {
   "text": "The Vampire edits its body in an attempt to forget or prevent some wrong. Does it cut away the hand that killed its beloved? Carve the dead heart from its chest and burn it in a fire? Does the memory of a murder lie in the hand and not the mind? Begin a New Arc with a Trust or a Secret describing what the Vampire does with the trimmings."
  }
 },
 "12": {
  "a": {
   "text": "You see the Vampire while going about your life but it doesn’t see you. What absorbs its attention? Why would you never expect to see it in this place?",
   "options": [
    "What is the Vampire up to? Is it collecting some particular oddment? Making social calls? Taking diction lessons? Shopping?\nChange any Experience to a Life.",
    "You came here to do something illegal, unsavory, or just plain embarrassing. Hide from the Vampire.\nChange a Life or a Secret to a Life or Strength."
   ]
  },
  "b": {
   "text": "The great house conceals an ancient keep in its core; the bluffs return echoes that match no shouted word; a river was paved over a century ago but still flows beneath the city. There is some trick of architecture or geography here, which the locals no longer perceive but certain visitors find quite remarkable.",
   "options": [
    "The Vampire’s actions draw your attention to this quirk of the environment.\nChange a Secret or Life to a Secret or Life.",
    "A Relationship is agitated when the Vampire prowls around things best left alone.\nChange any Experience to a Life."
   ]
  },
  "c": {
   "text": "The Vampire casually and irrefutably upends everything you thought true about life, death, gods, or reality. You’d already come to grips, more or less, with there being such a thing as vampires, but this revelation is on another scale. Begin a New Arc with a Life in which you take steps to forget what you’ve learned."
  }
 },
 "13": {
  "a": {
   "text": "You come across an image from years, decades, or centuries ago. In it, the Vampire (or their look-alike) is posed and dressed in the style of the times but otherwise appears exactly as they do today.",
   "options": [
    "You show the image to the Vampire. Does it seem pleased? Confused? Does it remark that, indeed, the likeness is startling but coincidental?\nChange a Strength into a Trust or Secret.",
    "You dig deeper. The image will Tell a Story which gives context to its subject, its location, and the person who made it.\nCreate a Mundane Relationship who assists you with your research. Change a Betrayal or Trust into a Secret."
   ]
  },
  "b": {
   "text": "Another party has noted the resemblance of the Vampire to the person in the old image. Create a Mundane or Unusual Relationship or use an existing Relationship.",
   "options": [
    "For all their interest, this person conspicuously avoids meeting the Vampire.\nChange any Trust or Secret to a Life.",
    "This Relationship approaches you with insistent questions about the Vampire and, soon after, they disappear. If they ever return they will be changed and have a number of Skulls equal to a roll of the ten-sided die.\nChange any Experience to a Betrayal or a Secret."
   ]
  },
  "c": {
   "text": "The Vampire is (was?) a significant historic figure. You are certain. Begin a New Arc with a Secret in which you and a Relationship agree that the Vampire should not know who it once was."
  }
 },
 "14": {
  "a": {
   "text": "The Vampire Tells a Story about your ancestors. How does it know all of this? What prompted it to tell you this story at this time?",
   "options": [
    "The history the Vampire describes is not that of you or your people. It seems to have the wrong person. Why don’t you want to correct it?\nChange a Betrayal or Strength to a Secret.",
    "Something to do with your family line constitutes a threat to the Vampire. Why is it drawn to you regardless? Did it mean to tell you this?\nChange any Experience to a Secret or Trust."
   ]
  },
  "b": {
   "text": "The Vampire’s story about your ancestors is still resonating within you.",
   "options": [
    "You reconsider your relationship with Vampire and what it really wants in the long run.\nChange a Trust to a Strength or Betrayal. Take a Skull.",
    "You have been having dreams as if you were your ancestor from the story.\nChange any Experience into a Life which confuses your time period with theirs."
   ]
  },
  "c": {
   "text": "Oh... They’re here. Your ancestor has come to you, somehow. Do they manifest as a cloud of ectoplasm? Show up on your doorstep hale and hearty, suitcase in hand? Did an existing Relationship reveal themselves as this relative in disguise? Create or change a Relationship. If this person is bent on harm to you or the Vampire, take a Skull for your Character. Begin a New Arc with a Life in which you conceal this person from the Vampire."
  }
 },
 "15": {
  "a": {
   "text": "The Vampire engages in a quick, surreptitious exchange with a seemingly random passerby. Are you even sure of what you saw?",
   "options": [
    "How do you respond when this person later confronts you for spying?\nChange a Life or a Strength to a Betrayal or a Secret. Create a Relationship.",
    "The Vampire Tells a Story that hints at why it has these exchanges with strangers.\nChange a Betrayal or a Secret to a Trust or a Life."
   ]
  },
  "b": {
   "text": "You have, intentionally or not, been spying out things the Vampire does not want you to know. It thinks you are planning to harm it.",
   "options": [
    "The Vampire acts dramatically to curtail your investigations. Does it use guile, wealth, social influence, or threats?\nChange a Life to a Betrayal. Either Check the Coffin or add four Skulls to a Relationship.",
    "The Vampire physically harms you, possibly by accident. Afterwards it is contrite. How does the Vampire try to make this up to you? What scar or other mark will you carry?\nChange a Strength to a Betrayal. Remove a Skull from your Character."
   ]
  },
  "c": {
   "text": "You become a guardian of the Vampire, protecting it when it is vulnerable. Do you stand vigil over the Vampire while it lies helpless in its coffin? Are you like a service animal who accompanies it to ensure it doesn’t get caught up in counting rice? Did you volunteer for this or did the Vampire force this upon you? Begin a New Arc with a Life in which you are still learning what the Vampire expects of you."
  }
 },
 "16": {
  "a": {
   "text": "The Vampire demonstrates an unexpected fluency in a foreign language or other cultural competency. Does it write French with a cultured hand? Is it proficient with a Mongolian bow? Does it seem at home amongst its social inferiors?",
   "options": [
    "Meet a new sort of person through the Vampire. New to you, anyways.\nCreate a Mundane Relationship. Change any Experience to a Life or a Trust.",
    "Something is wrong here. Do you suspect the Vampire is exploiting people? Or has it been misrepresenting itself to you?\nChange a Trust or Life into a Secret or a Betrayal."
   ]
  },
  "b": {
   "text": "The Vampire sees and acknowledges people who are socially invisible to you.",
   "options": [
    "You emulate the Vampire’s egalitarianism.\nChange a Betrayal or Strength to a Life.",
    "You are embarrassed on the Vampire’s behalf.\nChange any Experience to a Strength."
   ]
  },
  "c": {
   "text": "To create servitors, the Vampire twists people into something else. Are they dosed with alchemical salts to become half-alive zombies? Are their minds warped by the Vampire’s hypnotic stare? Do they become shadows on the wall, praying and singing? If you or a Relationship die during a Check the Coffin you will become one of these things and may continue playing the game. Begin a New Arc with a Life in which you recognize a recently created servant as someone you’ve seen before but never met. This Unusual Relationship will assure you that they have never been happier, if they can talk."
  }
 },
 "17": {
  "a": {
   "text": "The Vampire bridges two disparate parts of your life, crossing geography, social divisions, or time. Create a new Relationship if necessary.",
   "options": [
    "Two unconnected Relationships know the Vampire under different names.\nChange any Experience into a Secret or Betrayal.",
    "The Vampire shows up with a Relationship it shouldn’t have a connection with. It wants you to talk with them.\nChange a Betrayal or Secret into a Betrayal or Trust."
   ]
  },
  "b": {
   "text": "The Vampire is composing a hagiography, pathography, or other text which honors or excoriates some long-gone acquaintance.",
   "options": [
    "It is clear that the Vampire plans to take a dramatic action when this text is completed.\nChange a Betrayal or a Life to a Secret or a Trust.",
    "Is it really writing about...me? You see an uncomfortable number of parallels between yourself and the Vampire’s subject.\nChange a Trust or Life to a Betrayal or Strength."
   ]
  },
  "c": {
   "text": "When the Vampire’s body wears out, it moves its consciousness into a newer, fresher body. That time is approaching, and the Vampire needs your help during the transition. Does it ask you to help secure a particular corpse for it to occupy or, worse, to prepare a living person for the process? Does the Vampire need you to split open its skull and move its physical brain into the recipient’s head? Does it ask you to give it your body so that the two of you can be bound together, body and soul? Begin a New Arc with a Trust that describes the first steps of the process. You may opt to interfere with this process at a crucial moment, destroy the Vampire, then Return to Normal."
  }
 },
 "18": {
  "a": {
   "text": "A Relationship shares dark surmises about the Vampire. Do they speak frankly or are their thoughts revealed through surreptitious actions and flinching fears?",
   "options": [
    "You tell the Vampire.\nCheck the Coffin for that Relationship. Change any Experience to a Betrayal or Trust.",
    "The Relationship soon becomes the Vampire’s intimate.\nChange a Strength or a Trust into a Life. Add a Skull to the Relationship."
   ]
  },
  "b": {
   "text": "The Vampire has a religious affiliation or antipathy. Does it fear crucifixes or insist on monthly moon rituals? Was it recently the leader of a religious group? Is it damned or lauded in ancient holy texts?",
   "options": [
    "The Vampire has been concealing this until a Relationship dramatically revealed it, intentionally or not. Create any sort of Relationship, if appropriate.\nChange any Experience to a Secret or a Strength.",
    "The Vampire Tells A Story that explains why it holds to some belief. Does the Vampire knowingly honor empty rituals or does it believe there is an efficacy to the religious rites?\nChange a Life or Strength into a Betrayal or a Trust."
   ]
  },
  "c": {
   "text": "The Vampire is a literal puppet for something or someone else in some far-off place. Its body is a mindless shell through which this other entity senses and acts. Does this same intelligence puppet other bodies? Is there a thinking ego inside the Vampire’s body, crushed beneath the thumb of the controller? Begin a New Arc with a Secret or Trust in which the body’s connection with this mind is broken for just a moment."
  }
 },
 "19": {
  "a": {
   "text": "The Vampire interferes in a quarrel or other contentious situation, real or imagined, on your behalf.",
   "options": [
    "The intervention is so smooth you barely notice it. With a few words, a gesture, the Vampire resolves the issue.\nChange a Trust or a Strength into a Life.",
    "You’re not sure what happened, but a different Relationship is now furious at you and won’t say why.\nChange any Experience into a Life."
   ]
  },
  "b": {
   "text": "The Vampire entrusts you with an item which reeks of importance–a brilliantly bejeweled key, a beating heart in a jar of whiskey, a bankbook for a Swiss account containing an unfathomable fortune in the name of a prominent politician. Someone important wants this thing.",
   "options": [
    "Almost immediately, there’s a knock on the door–the real owner has arrived and wishes their item returned. They meet your stuttering lies with a curt, mocking bow and depart.\nCreate a Relationship who will get what’s theirs. Change a Trust or a Secret into a Betrayal or Life.",
    "This... This thing is wonderful. You make use of it and don’t tell the Vampire. Lies compound with lies as you abuse both the power of the item and the trust of the Vampire.\nChange a Strength or Betrayal to a Life. Add one Skull to each of your friendly Relationships."
   ]
  },
  "c": {
   "text": "The Vampire must depart. Begin a New Arc with a Secret describing the Vampire’s leave-taking. For some or all of the rest of the game the Vampire will only communicate from afar and act through intermediaries. It might return when the time is right."
  }
 },
 "20": {
  "a": {
   "text": "The Vampire takes you to a social gathering. Are these the Vampire’s friends, victims, relations, or enemies? Are socially prominent people present? Are there other incongruous personages? Create an Unusual Relationship. Take a Skull if something dangerous happens.",
   "options": [
    "How are you like the people here? How are you totally different?\nChange a Life into a Strength.",
    "What unspoken rule did you transgress? Who did you offend?\nChange a Life or a Secret into a Trust."
   ]
  },
  "b": {
   "text": "What’s that tapping at your window? Just a tree branch. Maybe.",
   "options": [
    "The Vampire has come to collect you for another outing. Where does it take you? Does this become a regular occurrence?\nChange a Trust into a Secret.",
    "Oh wait, it is a tree branch. You experience a moment of clarity– there are no vampires, no magic in this world. You’re not special. Return to Normal and either end the game or have the Vampire return and prove you very, very wrong."
   ]
  },
  "c": {
   "text": "You are sequestered away in a place you cannot leave. This might be a gothic mansion perched on a cliff top, an abandoned Soviet submarine resting on the floor of the Baltic Sea, or a Greek temple where you are treated as the incarnation of a god. The rest of the game will be played in this odd place. Begin a New Arc with a Betrayal in which you realize you are well and truly stuck here."
  }
 },
 "21": {
  "a": {
   "text": "The Vampire is markedly ignorant of a basic social protocol, natural law, local religious tenet, or a common item’s function.",
   "options": [
    "Help the Vampire understand.\nChange a Strength or Betrayal to a Trust or Life.",
    "You exploit this weakness; to what end?\nChange a Trust or Secret to a Strength."
   ]
  },
  "b": {
   "text": "The Vampire’s technical ignorance seems to be a symptom of some larger difference in its physiology, psychology, or spiritual manifestation in our mortal realm.",
   "options": [
    "You work with the Vampire to overcome this peculiar blind spot.\nChange a Betrayal or Strength to a Trust.",
    "The Vampire’s condition puts you in real and direct danger. What do you lose?\nChange a Trust or Life to a Secret or Betrayal."
   ]
  },
  "c": {
   "text": "A Relationship now consumes your attention. Are you in love? Do they need constant care? Does the Relationship have characteristics similar to those which draw you to the Vampire? Do they encourage you, reject you, or mock you? Begin a New Arc with a Life describing how you feel when you think about the Relationship. Over the course of the game, occasionally substitute the Relationship for the Vampire when answering Prompts."
  }
 },
 "22": {
  "a": {
   "text": "The Vampire has become reliant on someone or something–a Relationship, a community, a chemical, or a concept.",
   "options": [
    "You control the Vampire’s access to the thing it needs most. Exert your power to force the Vampire to obey your wishes. This is dangerous.\nChange any Experience to a Strength. Take two Skulls.",
    "The Vampire acts badly, foolishly, or dangerously to get what it wants. Create an Unusual Relationship who seeks out vampires by exploiting their need for this very thing. Change a Life or a Secret to a Betrayal or a Strength."
   ]
  },
  "b": {
   "text": "The Vampire acts badly, foolishly, or dangerously to get what it wants. Create an Unusual Relationship who seeks out vampires by exploiting their need for this very thing. Change a Life or a Secret to a Betrayal or a Strength.",
   "options": [
    "It’s the best you could arrange, given what you had to work with. Now you are knee-deep in the Vampire’s blood sourcing and see no way out.\nChange any Experience to a Trust or a Life. Remove a Skull from your Character.",
    "The Vampire did an excellent job of keeping its system secret but things are collapsing all around it. You can see this; the Vampire can’t. The Vampire is in great danger.\nChange a Life or a Secret to a Strength."
   ]
  },
  "c": {
   "text": "The Vampire is working with secret police, immigration enforcement, or similar agents of oppression and terror. It informs on both the guilty and the innocent, and benefits either way. What does it trade for those who are disappeared? Do its employers know what it is they are dealing with? Begin a New Arc with the lie you tell yourself in order to make this okay."
  }
 },
 "23": {
  "a": {
   "text": "The Vampire leaves a precious thing where you can steal it.",
   "options": [
    "Point this out to the Vampire.\nChange a Betrayal into a Trust.",
    "Steal it.\nChange any Experience into a Strength. Take a Skull."
   ]
  },
  "b": {
   "text": "Examining the Vampire’s personal possessions tells you more than you suspected. Let the object Tell a Story.",
   "options": [
    "You understand the Vampire better. It is a creature suffering under a cruel condition that keeps it apart from all humanity. It needs help that only you can give. How would the Vampire react if it knew you were privy to this insight?\nChange a Trust or a Betrayal to a Secret.",
    "The Vampire is a monster, a twisted beast, or a nightmare. What you’ve learned is horrific, if true.\nAt this moment you may Check the Coffin and destroy the Vampire if you FAIL the check. Otherwise, change a Secret or Strength into a Betrayal as you realize the Vampire’s been playing a cruel game with you. Take two Skulls."
   ]
  },
  "c": {
   "text": "Among the Vampire’s things is a crumbling leather bag containing thirty small silver coins, ancient and thick with tarnish. You cannot help but steal the bag and its contents. In the future you will help any authority who seeks the Vampire or a Relationship. If someone else winds up with the coins, they will betray you. Begin a New Arc with a Life in which you learn that these coins cannot be returned, given away, sold, or destroyed."
  }
 },
 "24": {
  "a": {
   "text": "The Vampire calls you on the telephone, sends a messenger, or otherwise contacts you from afar. It needs you to come to it and render a service, or take it to some other place.",
   "options": [
    "The Vampire is grateful for your help. Or not. On the long ride home the Vampire Tells A Story about what it was doing and why it called for you.\nChange a Life to a Trust or a Secret.",
    "By the time you arrive the Vampire is gone. You become embroiled in the mess it left behind.\nChange a Trust or Strength into a Betrayal or Secret. Create a Mundane Relationship."
   ]
  },
  "b": {
   "text": "The Vampire has drawn the attention of some sort of organized group–criminals, supernatural investigators, the neighborhood watch...",
   "options": [
    "Negotiate on the Vampire’s behalf or take direct action to ameliorate the threat.\nChange a Strength into a Trust.",
    "The two of you go into hiding. What is it like being sequestered away with the Vampire?\nChange any Experience into a Life. Take a Skull."
   ]
  },
  "c": {
   "text": "The Vampire speaks about its troubles, doubts, and fears. It has had a long, complicated existence; its brain overflows with competing languages, contradictory worldviews, and outdated social constructs. It talks and you respond, acknowledging its problems and offering your thoughts when appropriate. Soon, these quiet talks are happening regularly. Begin a New Arc with a Trust in which the Vampire thanks you for listening. Additional Experiences added to this Arc should include discussions of the Vampire’s past or future actions. Check the Coffin if you mention anything from this Arc to a Relationship."
  }
 },
 "25": {
  "a": {
   "text": "The Vampire Tells a Story about a hidden treasure, lost secret, or fantastic opportunity.",
   "options": [
    "The Vampire entices you into some specific action. You can’t help but take the bait.\nChange a Secret to a Betrayal or Life.",
    "The Vampire didn’t mean to share this information. Change a Trust to a Secret.\nTake two Skulls if you ever acquire this treasure."
   ]
  },
  "b": {
   "text": "The Vampire has some small token that it keeps close. A vial containing a piece of ribbon, a piece of broken jewelry, a scrap of parchment bearing holy words. Is this a new acquisition?",
   "options": [
    "You steal it, but are unsure why you do so.\nChange a Trust or Secret into a Life. During the next Prompt the item will fall into the hands of a Relationship. Give them five Skulls.",
    "You feel sure that if you could hold the object, if only for a moment, you and it would establish some sort of mystical rapport. The Vampire, seemingly unconsciously, never lets that happen.\nChange a Life or Trust to a Secret."
   ]
  },
  "c": {
   "text": "Everything goes your way and you seem to be able to do no wrong. Begin a New Arc with an Experience describing the worst action with the least desirable outcome you could take at this moment. This new Experience doesn’t actually happen. If you ever have to answer a Prompt in a way that you find unpleasant or detrimental, add that Experience to this new Arc–nothing added to this Arc actually happens or has any effect on your Character."
  }
 },
 "26": {
  "a": {
   "text": "The Vampire holds or has recently acquired a job, a position, or a place in the community.",
   "options": [
    "Does the Vampire use this trust to gain access to power, trust, or victims? How does it involve you in its shady business?\nTake a Skull. Change any Experience into a Life or Secret.",
    "The Vampire seems to seek isolation and it labors in a lonely place. What chance event brings you there while the Vampire discharges its responsibilities?\nChange a Life or a Secret into a Trust or Strength."
   ]
  },
  "b": {
   "text": "The Vampire offers to “fix” an unhappy or problematic Relationship. Doing so will change them forever. There is no way that the victim would ever willingly agree to this.",
   "options": [
    "You accept, and all is as the Vampire promised. Your own life improves while the Relationship suffers.\nChange any Experience to a Life. Remove all Skulls from that Relationship and remove one Skull from yourself.",
    "You want no part of this and tell the Vampire so. It cannot understand your attitude. Does it act anyway?\nChange a Strength or a Trust to a Life or a Betrayal. Take one Skull."
   ]
  },
  "c": {
   "text": "The Vampire’s physical form shifts in a dramatic way. Is it now a bat most of the time? Is it beginning to rot, turn gold, or grow new limbs? Begin a New Arc with a Trust in which you help the Vampire adapt its living space to its new needs."
  }
 },
 "27": {
  "a": {
   "text": "Something about the Vampire’s body marks it as other than a human being.",
   "options": [
    "You spy this out without the Vampire’s knowledge. Why were you prying into its most private moments?\nChange a Life or Betrayal to a Secret.",
    "The Vampire shares its secret with you. Do you experience revulsion? Elation? Fear?\nChange any Experience into a Trust."
   ]
  },
  "b": {
   "text": "A Relationship interrupts the Vampire’s plans, damages its property, or otherwise inconveniences the Vampire. Was this intentional?",
   "options": [
    "Scold this person. They are angry, ashamed, or hurt. Add four Skulls to them or take a Skull yourself.\nChange a Life into a Trust.",
    "Cover for them. The Vampire knows you are lying but insults you by not caring.\nChange a Strength into a Betrayal."
   ]
  },
  "c": {
   "text": "There you go, literally. You see your seemingly perfect doppelganger out with a Relationship–they are gone before you can catch them. How can such a thing be? Create a Relationship entry for this vexing lookalike who might turn out to be someone in disguise, a clone, a hallucination, a devil, or any number of other things. Begin a New Arc with a Life in which a Relationship thanks you for something this other-you did."
  }
 },
 "28": {
  "a": {
   "text": "You’ve made a new friend who is very interested in the Vampire. Could they know what it is? Surely not. Create what seems to be a Mundane Relationship.",
   "options": [
    "This new Relationship is often present when you are with the Vampire. Is this chance?\nChange a Life to a Life.",
    "You dissemble, lie, trick, and bully in order to keep the Vampire’s secrets.\nChange a Betrayal or Secret to a Trust."
   ]
  },
  "b": {
   "text": "The Vampire receives a communication from parties unknown. It begins treating you differently.",
   "options": [
    "An unidentified existing Relationship has told the Vampire something about you. You don’t know what.\nChange any Experience to a Life.",
    "A mysterious person has sent the Vampire an obscure token which communicated something that only it can understand. Change a Life or a Trust to a Betrayal."
   ]
  },
  "c": {
   "text": "Look deeply into the Vampire’s eyes. Without speaking, it tells you of its past. Immediately play five rounds of Thousand Year Old Vampire as the Vampire. If this is impractical, use another game or randomly choose another third tier Prompt from this game book. You will immediately forget this strange interlude. Write no response for this Prompt."
  }
 },
 "29": {
  "a": {
   "text": "Your involvement with the Vampire is upsetting your regular life. Have your studies suffered? Have you lost your creative spark? Have you grown wary of the dark? Are your Relationships becoming concerned?",
   "options": [
    "You fail to meet obligations and suffer for it. Have you been evicted from your home? Lost a friend? Been expelled from the cooperative?\nChange any Experience into a Life.",
    "With your best interests at heart, a Relationship tries to sabotage your relations with the Vampire.\nChange any Experience into a Life or a Secret. Add a Skull to the Relationship."
   ]
  },
  "b": {
   "text": "The Vampire has unintentionally been causing problems in a Relationship’s life. Does it pace their roof top at night? Frighten away their customers? Is the Vampire financing the construction of an apartment building in a neighborhood zoned for single-family homes?",
   "options": [
    "You try to trick the Vampire into leaving your Relationship alone but you are not as clever as it.\nChange a Life into a Betrayal. Give that Relationship a Skull.",
    "You address the symptoms, not the cause, by acting against the Vampire’s interests.\nChange a Truth or a Secret into a Strength. Take a Skull."
   ]
  },
  "c": {
   "text": "You’ve begun to change into something fantastic, horrifying, or undeniably unhuman. Tell a Story about your past which might indicate why this is happening. Begin a New Arc with a Life or Strength in which the Vampire expresses a concern about this change which you hadn’t yet considered."
  }
 },
 "30": {
  "a": {
   "text": "You learn that the Vampire has been consulting experts in some specific field. Egyptologists? Structural Engineers? How is the Vampire keeping this secret? What Relationship has it confided in? What possession or resource of yours has it appropriated in relation to this?",
   "options": [
    "The Vampire Tells A Story about something esoteric, obscure, or highly technical which hints at its interests.\nChange any Experience to a Secret or Trust.",
    "The Vampire holds something of yours. You take it back and cause a cascade of other problems.\nChange a Trust or Strength to a Life."
   ]
  },
  "b": {
   "text": "The Vampire wants you to invest a significant amount of money, labor, or other resources into some scheme. Is the project of its own devising or is it helping to realize someone else’s vision?",
   "options": [
    "You give what is asked.\nChange a Strength or Life into a Trust",
    "You take pleasure in refusing.\nChange a Betrayal or Trust into a Strength."
   ]
  },
  "c": {
   "text": "A Relationship, new or old, has bound the Vampire into their service. Is magic, chemistry, or blackmail compelling the Vampire? Is it in love? Have ancient bonds or covenants been brought into play? Create any sort of Relationship, if appropriate. Begin a New Arc with a Betrayal in which you only barely keep the Vampire from forgetting you, murdering you, or otherwise discarding you."
  }
 },
 "31": {
  "a": {
   "text": "“Is it right of me or wrong of me to take what is forbidden if I pay for it?” The Vampire hurts people to survive but, in some way, seeks to balance the scales. Which Relationship has been hurt and then paid in the Vampire’s “coin”?",
   "options": [
    "The reciprocity the Vampire describes is nothing more than the shepherd caring for their sheep. Do you dare tell it so?\nChange an Experience to a Betrayal or Secret.",
    "The victims do not welcome the Vampire’s bizarre or perverse “repayment.” Tell it so. Change a Life or Strength into a Trust or Betrayal."
   ]
  },
  "b": {
   "text": "Someone from the Vampire’s past has arrived. They are deeply unsettling, to put it mildly, and herald trouble. Why does the Vampire feel responsible for them? Why can’t they be sent away? Create an Unusual Relationship.",
   "options": [
    "Help the Vampire help this person at great inconvenience or danger to yourself. What precious thing of yours do they take for themselves or callously ruin? Change a Life or a Secret to a Trust.",
    "Driven by jealousy, worry, or instinct, you try and fail to get this person to leave. They are going to make things very uncomfortable for you.\nChange a Trust or a Betrayal to a Life."
   ]
  },
  "c": {
   "text": "Your experience of life, time, or focus changes. Begin a New Arc with an Experience that addresses a noticeable gap in the story you’ve created thus far. Entries in this Arc are recitativos; these Experiences explain gaps in the story or summarize what is happening in order to speed you along to the next interesting moment."
  }
 },
 "32": {
  "a": {
   "text": "How does the Vampire take its rest? Does it sleep the day away in a coffin? Cocoon itself in sacred scrolls? Lay in a perfectly normal bed with the radio playing in an adjacent room?",
   "options": [
    "The Vampire doesn’t rest at all, you learn, as its eyes glisten in the darkness of its daylight refuge. What, if anything, occupies it during these empty hours?\nChange a Trust or a Life to a Secret. Take a Skull.",
    "A savvy Relationship uses something you’ve told them to take advantage of the Vampire’s vulnerability. Blackmail? A high noon robbery? Check the Coffin for that Relationship. Change any Experience to a Betrayal or Life."
   ]
  },
  "b": {
   "text": "The Vampire has access to a fantastic amount of wealth or other resources. How did you only now learn about the Vampire’s riches? Is it frittering away money on foolish things? Has it raised an army? Purchased a noble title? Commissioned a yacht?",
   "options": [
    "The Vampire Tells A Story about the risk of utilizing these resources.\nTake a Skull. Change a Trust or a Betrayal to a Strength.",
    "What did you beg, borrow, or steal from the Vampire?\nChange a Life or a Strength to a Secret or a Life."
   ]
  },
  "c": {
   "text": "Here are traces of the people who have known the Vampire before you... Written notes, old photographs, repairs to clothing which the Vampire would never wear. Use the Tell a Story mechanic to generate a long-gone Relationship who was once as you are to the Vampire. Take them through three random Prompts, including one third tier Prompt from the bottom of a page. Begin a New Arc with a Life in which you find a physical trace related to their story and, not realizing its significance, throw it away."
  }
 },
 "33": {
  "a": {
   "text": "Being around the Vampire has helped you better understand how to engage with the world. In what field of endeavor have you made your presence known? What flaw have you learned to correct?",
   "options": [
    "You overstep your competence. Things are quickly spinning out of control and thinking like the Vampire has made it worse.\nChange any Experience to a Life or Betrayal.",
    "Living alongside the fantastic, dangerous Vampire has changed you. Earthly problems are trifling. You feel like you are more “real.”\nChange a Strength or a Betrayal to a Life."
   ]
  },
  "b": {
   "text": "The Vampire teaches you a remarkable trick. Is it supernatural? Why did the Vampire do this?",
   "options": [
    "This is delightful!\nChange any Experience into a Life or Trust.",
    "I abused it and now we all suffer.\nChange a Strength into a Betrayal or Life."
   ]
  },
  "c": {
   "text": "Two of your Relationships have been experimenting with the occult and found success–perhaps more than they bargained for. What fundamentally changes about them? About your immediate world? About the world at large? Begin a New Arc with a Life showing how their experimenting causes you problems."
  }
 },
 "34": {
  "a": {
   "text": "The Vampire gives you a ghost in a jar, inveigles you into looting an occultist’s laboratory, requires you to steady the ladder while it sets a witch trap in the belfry, or ties you to a tree at a crossroads just before midnight. Create an Unusual or Supernatural Relationship.",
   "options": [
    "This is exhilarating! The world is full of magic and you are a force within it. Change any Experience to a Strength.",
    "Mistakes were made and now someone or something is angry at you. Change a Trust or Strength to a Life or a Betrayal."
   ]
  },
  "b": {
   "text": "You try to change the Vampire for the better.",
   "options": [
    "This was a mistake and you have inadvertently given it new tools with which to pursue its dark goals.\nChange a Strength or Life to a Betrayal or Trust. Remove a Skull",
    "The Vampire is set in its ways but is willing to try your suggestion, if only to please you. How have you reduced its ability to survive in the world? Change a Betrayal or a Strength to a Trust."
   ]
  },
  "c": {
   "text": "The Vampire Tells A Story that becomes real. You are, somehow, back in time and in some far away place. The Vampire is here too. Does it know you? Begin a New Arc with a Life in which you learn about your importance here. Will you be here forever or just until you’ve answered at least four Prompts?"
  }
 },
 "35": {
  "a": {
   "text": "A Relationship is not what they seem. They share a secret about the Vampire. What is it?",
   "options": [
    "Tell the Vampire about them.\nYou may choose to remove as many Skulls from yourself as you like. For every Skull you lose add two Skulls to that Relationship. Change any Experience to a Trust.",
    "You are taken into their confidence.\nChange a Life or Betrayal to a Secret. Take a Skull for yourself and add a Skull to the Relationship."
   ]
  },
  "b": {
   "text": "The Vampire or a Relationship Tells A Story that makes an unhappy Life or Betrayal Experience into something understandable and maybe even positive.",
   "options": [
    "You’re a better person for hearing this.\nChange a Betrayal into any Experience.",
    "You refuse to forgive.\nChange a Betrayal into a Life."
   ]
  },
  "c": {
   "text": "You died. Maybe because of actions taken by others, an accident, or an illness. Possibly the Vampire did it. Probably, in fact. You are now a restless spirit, observing but impotent. Can some Relationship be made aware of your presence? Can the Vampire see you? Begin a New Arc with an Experience in which your ghost-self witnesses the Vampire’s actions immediately after your death. You may Return to Normal by writing yourself out of the story and centering the Vampire. End the game at any time."
  }
 },
 "36": {
  "a": {
   "text": "You are recognized for what you are by another like yourself. “What do you think I am?” you ask. “A thrall to a vampire,” they answer, “like I once was. You are its tool, its toy, its weapon–but it’s not too late. Let me show you how to be free.” Create an Unusual Relationship and give them six Skulls.",
   "options": [
    "My Vampire is different, you insist. I can fix it.\nChange a Betrayal or a Trust into a Life or Secret.",
    "The veil has been lifted from your eyes. You and others have been wronged by the Vampire.\nChange any Experience into a realization of Betrayal. Take a Skull."
   ]
  },
  "b": {
   "text": "Another vampire or other unnatural creature comes seeking its lost servant. “Give me what’s mine.” Create a Supernatural Relationship.",
   "options": [
    "Deliver a recent Relationship to this newcomer. What happens when the thing regains its lost sheep? Will it return whence it came or stay and set up shop?\nChange a Trust or a Betrayal to a Strength.",
    "Ask your own Vampire to intercede. What does this look like? Violence? Bargaining? Bristling predators circling for advantage?\nChange any Experience to a Trust or Betrayal. Check the Coffin for the other Relationship involved, if that feels right."
   ]
  },
  "c": {
   "text": "The other vampire is better in so many ways. Your attention shifts to it. Make your original Vampire into a Supernatural Relationship and give it five Skulls. Set your own Skulls to three. Begin a New Arc with a Life Experience in which you demonstrate your interest in this new Vampire. Begin counting at Prompt Fifteen when you roll for your next Prompt."
  }
 },
 "37": {
  "a": {
   "text": "There is a place the Vampire cannot or will not go. Is it barred by force of the law, common etiquette, or supernatural entanglements? Is it barred by a psychological block or simple snobbery? Create a Mundane Relationship specific to this place, if appropriate.",
   "options": [
    "The Vampire needs you to go where it cannot. Are you to act as a courier? A spy? A thief? Is some commercial good or pharmakon available nowhere else?\nChange any Experience into a Trust or Strength.",
    "You often come here for time away from the Vampire. Do you finally learn why the Vampire stays away?\nChange a Betrayal or a Trust to a Secret or Life."
   ]
  },
  "b": {
   "text": "The Vampire trusts you with an important object that can be used to harm it.",
   "options": [
    "A beloved Relationship steals this item.\nChange a Trust into a Strength. If that Relationship ever has to Check the Coffin they will, instead, destroy the Vampire.",
    "Accidentally or not, you use the object to harm the Vampire.\nChange a Secret or a Betrayal into a Strength. Take a Skull."
   ]
  },
  "c": {
   "text": "The Vampire has a medical issue. This might be something unique to vampires; perhaps their disused organs can scarify into a single lump that makes bending from the torso difficult, or perhaps their tendons loosen from transforming into wolves. Perhaps it is more mundane–loose material floating in its vitreous humours impairs its vision, or its disused lungs need to be drained of fluid. Begin a New Arc with a Trust in which the Vampire shares its need. Spend the next three Prompts seeking an appropriate medical professional. Create a new Relationship when you find them."
  }
 },
 "38": {
  "a": {
   "text": "The Vampire is wise. It understands people and their childish wants, unspoken needs, and many foibles. The Vampire gives you, unbidden, a piece of advice regarding a Relationship.",
   "options": [
    "It was sound advice. Excellent advice. You and the Relationship are now on better terms than ever. An enemy becomes a friend, a loved one feels confident and whole.\nChange a Trust or a Strength to a Life.",
    "It’s a trick. It has to be. You hold back, unable to discern what trap lies within the Vampire’s counsel. A crucial moment slips by and you and the Relationship grow apart.\nChange any Experience to a Life."
   ]
  },
  "b": {
   "text": "The Vampire longs for some long-lost biological experience like the taste of wine, postcoital exhaustion, or the warmth of sunlight on skin. Does it simulate these experiences for itself? Does it substitute some other act in its place? Does it enjoy watching you eat?",
   "options": [
    "You stumble upon it engaging in a poor simulation of the lost sensation.\nChange any Experience into a Strength or Secret.",
    "The Vampire Tells A Story about the last time it had this sensation.\nChange a Betrayal or Life into a Trust."
   ]
  },
  "c": {
   "text": "You had no idea there are so many vampires and that they were this organized... Representatives of a coterie of unnatural beings visit your Vampire. They seek to keep society ignorant of their existence. Give your Vampire three Skulls; Check the Coffin for it should it ever reveal its unnatural nature in public. Begin a New Arc with a Secret or Trust in which the Vampire struggles to follow one of the rules imposed on it."
  }
 },
 "39": {
  "a": {
   "text": "You’ve become especially close with a Relationship and are seldom apart. Has this person become a lover? A tagalong? A protector? Create a Mundane Relationship if necessary.",
   "options": [
    "You worry that their proximity to you and the Vampire puts them in danger. What steps do you take to protect them from the Vampire? From other Relationships?\nChange a Betrayal or Secret to a Life.",
    "They are also developing a relationship with the Vampire and the two of them often do things without you. In what surprising situation do you encounter the pair?\nChange any Experience into a Life or a Betrayal."
   ]
  },
  "b": {
   "text": "A Relationship cares deeply about you. If you ever fail a Check the Coffin roll this Relationship will intervene and suffer the consequences in your place.",
   "options": [
    "The Relationship is kind; you love and support each other. You talk to them about your problems.\nChange a Betrayal or a Trust into a Life.",
    "You are setting them up to take a fall in your place, intentionally or not.\nChange a Life into a Secret or another Life."
   ]
  },
  "c": {
   "text": "For the rest of this game, use soliloquies to reveal the inner thoughts of Relationships when they appear in Prompts. To do so, speak aloud in the first person, saying what you think a Relationship is thinking–allow yourself to be surprised.Don’t write anything down, just speak. Use the collages if it helps. Never speak for the Vampire. Begin a New Arc with a Life in which you confess something to a perfect stranger."
  }
 },
 "40": {
  "a": {
   "text": "The Vampire observes an unusual social ritual, religious taboo, or holiday. Why does this seem to be out of character? Does the Vampire understand that this practice is peculiar?",
   "options": [
    "The Vampire Tells A Story explaining why it honors this tradition. What is revealed about the Vampire’s hopes for the future?\nChange a Life or Betrayal into a Trust.",
    "The Vampire uses its actions to blend in or otherwise confuse observers.\nChange any Experience into a Life or a Betrayal."
   ]
  },
  "b": {
   "text": "The Vampire makes a significant blunder.",
   "options": [
    "Did it create something surprising, useful, or beautiful through this mistake? Did the Vampire liven up a terrible party? Turn a stumble into a delightful pirouette?\nChange a Life or a Strength into a Trust or a Betrayal.",
    "The Vampire was only pretending to be incompetent. Who made the mistake of laughing at it? Who suffered while the Vampire manoeuvred for advantage?\nChange a Betrayal or a Trust into a Secret."
   ]
  },
  "c": {
   "text": "You can’t tame what’s meant to be wild, Doc. It ain’t natural. A Relationship reveals themself to be a supernatural consumer-of-men. This Relationship is a member of a small community who all share this secret nature. As a group, they shed their disguises and set out to sate their hunger. Check the Coffin for a different Relationship, if they PASS the test then they are consumed by the anthrophages. Begin a New Arc with a Betrayal about running and hiding and wondering why the Vampire isn’t there to protect you."
  }
 },
 "41": {
  "a": {
   "text": "You recognize another vampire or other such unnatural thing among the crowd. How did it catch your eye? Create a Supernatural Relationship.",
   "options": [
    "Observe it from afar. What is it doing? What do you learn about your own Vampire by watching this one?\nChange a Life to a Secret or a Strength.",
    "You make yourself known to it. What drove you to do so? Why won’t you tell the Vampire about it?\nChange a Strength to a Trust or a Betrayal."
   ]
  },
  "b": {
   "text": "A Supernatural Relationship is clearly here for a purpose. Is it interested in you? The Vampire? Another Relationship? What events are afoot?",
   "options": [
    "The thing distracts you, and you make a grievous error that causes problems for you, the Vampire, or the newcomer.\nChange a Life or a Trust to a Life.",
    "The Vampire is strangely ambivalent towards this other being. Who does this frustrate most?\nChange a Trust or a Strength to a Life."
   ]
  },
  "c": {
   "text": "The world is changing quickly and dramatically. Vampires are now legally recognized entities and make up a privileged class. New laws make it unsafe to be without their sponsorship and protection. At what scale does this change happen? Is it worldwide or just within your tight-knit community? Begin a New Arc with a Life describing your living situation four or more months after the new laws are passed."
  }
 },
 "42": {
  "a": {
   "text": "The Vampire begins confusing you with someone from their past. In its befuddled state, it will indirectly Tell a Story about this other person. Create a Relationship entry for the Vampire’s long-gone acquaintance, even though they are not present.",
   "options": [
    "Lean into the Vampire’s confusion. Take advantage of it.\nChange a Strength or Trust into a Secret.",
    "You keep reminding the Vampire that you are you. Are you gentle but insistent?\nChange any Experience into a Trust or a Life."
   ]
  },
  "b": {
   "text": "The Vampire joins you as an equal in a creative endeavor, but who is really in charge?",
   "options": [
    "There is a strange flourish to the way the Vampire works. Through its creative process, it indirectly Tells A Story about its past through stylistic choices and odd methodologies.\nChange a Life or a Betrayal to a Secret.",
    "The Vampire is humoring you. In dribs and drabs it reveals a depth of skill and insight far exceeding your own, always at moments that leave you feeling lacking or foolish.\nChange any Experience to a Betrayal. Take a Skull."
   ]
  },
  "c": {
   "text": "The Vampire begins digging. It shifts tremendous amounts of dirt as it expands a network of tunnels, chambers, pits, and adits. Has the Vampire dug its way into a preexisting cave system, transit line, or bottomless hell pit? Begin a New Arc with a Life about being lost in the tunnels. You will wander here for at least two Prompts."
  }
 },
 "43": {
  "a": {
   "text": "The Vampire has picked up some mannerism, habit, or interest from you.",
   "options": [
    "...and does it better. You are outdone at a thing that defines your self worth.\nChange a Life or a Strength into a Betrayal.",
    "This is awkward. The Vampire is aping you and doing it badly. People are noticing.\nChange a Life or a Betrayal to a Strength or a Trust."
   ]
  },
  "b": {
   "text": "A group of naifs or incompetents have taken an interest in the Vampire and, because of your proximity, you. Are they amateur vampire hunters? Romantics enchanted with the idea of being undead? Do they worship it as a saint or great musician? Create a Mundane Relationship with ambitions to become an Unusual Relationship",
   "options": [
    "You constantly intercede between them and the Vampire. How long can you keep these fools safe?\nChange a Life or a Trust into a Life or a Strength.",
    "You are cruel and mocking, sometimes even violent as you drive them away. A Relationship is disappointed in the way you treat these people.\nChange any Experience into a Life. Take a Skull."
   ]
  },
  "c": {
   "text": "The Vampire has settled its differences with an ancient enemy. The two of them discuss old times and are seldom apart. Were you a part of this reconciliation? Begin a New Arc with a Life that describes how the new friend comes between you and the Vampire."
  }
 },
 "44": {
  "a": {
   "text": "A lingering kiss, a comradely embrace, a stab wound–the physicality of your relationship with the Vampire intensifies.",
   "options": [
    "You firmly assert your will. You respond in kind, rebuff, escalate, or ignore as best suits your interests.\nChange a Strength or Secret to a Life.",
    "The Vampire’s body is inhuman and you are encouraged to treat it as such.\nChange any Experience into a Trust."
   ]
  },
  "b": {
   "text": "The Vampire demonstrates that its power over you is direct and real. Is this a thoughtless display of strength or intelligence? An implied threat against a Relationship? Has it collected material which could be used to blackmail you?",
   "options": [
    "How can you prove your worthiness to the Vampire?\nChange a Trust or Secret to a Betrayal or a Trust. Take a Skull for your Character and add a Skull to a Relationship.",
    "This is too much. You drive the Vampire away, destroy it, or flee.\nTake two Skulls and Check the Coffin. If you survive, get what you want–Return to Normal and end the game. Otherwise, continue playing in thralldom to the Vampire. Change any Experience to a Betrayal."
   ]
  },
  "c": {
   "text": "The Vampire seizes the highest position of power possible within the scope of your game setting. It becomes queen, mayor, the shift manager, or matriarch of the extended family. You were key to the overthrow of the old order, intentionally or not, and grudges are held against you. Begin a New Arc with a Life in which you describe one subtle but important change to your position within this hierarchy."
  }
 },
 "45": {
  "a": {
   "text": "The Vampire seems to be growing suspicious of you. What have you done? What might it imagine you did?",
   "options": [
    "How does the Vampire’s disquiet manifest? How do you make things worse?\nChange a Secret to a Betrayal. Take a Skull.",
    "You accidentally redirect the Vampire’s suspicions toward an innocent Relationship.\nChange a Betrayal to a Trust. Add four Skulls to that Relationship."
   ]
  },
  "b": {
   "text": "The Vampire has misread someone. It thinks a friend is an enemy or an enemy a friend. This will go poorly for everyone involved.",
   "options": [
    "You prove to the Vampire that it has grossly misjudged the Relationship, and it does not take that well. How does it unfairly take its feelings out on you?\nChange a Trust or a Strength into a Betrayal. Take a Skull yourself and add a Skull to every Relationship.",
    "You were wrong. Completely wrong, and the Vampire was right. How does your meddling cause problems for everyone involved?\nChange any Experience into a Secret or a Betrayal."
   ]
  },
  "c": {
   "text": "The Vampire’s soul is contained in a jar, which it wants back. The next five Prompts describe the effort, successful or not, in which the Vampire attempts to regain this precious thing. Does it beg your help? Are you tagging along even though you aren’t wanted? Begin a New Arc with a Life describing the first step of the journey. If you ever possess the soul container, you may attempt to destroy the Vampire by surviving a Check the Coffin test, then Return to Normal."
  }
 },
 "46": {
  "a": {
   "text": "You and the Vampire vie for the attention of a third party. Is this a love interest, a powerful ruler eager to grant favors, a poet seeking a muse to immortalize? Create a Mundane or Unusual Relationship, if appropriate.",
   "options": [
    "You don’t give two figs about this person, but seek their favor just to spite the Vampire.\nChange any Experience into a Strength. Take a Skull.",
    "The Vampire graciously concedes, praising you as the better fit. What trickery is this?\nChange a Life or a Trust into a Betrayal or Life."
   ]
  },
  "b": {
   "text": "You are initiated into a secret society or have your social standing transformed in some ritualistic way.",
   "options": [
    "You are drawn into a cabal, willingly or not, which does not have the Vampire’s best interests at heart. Who are they? Which Relationship brought you into the circle? What secret do you share about the Vampire?\nChange a Life or a Strength into a Trust.",
    "“Wheels within wheels,” you marvel. What pledge did you make in order to access these new mysteries? What indignity was enacted on your person?\nChange any Experience to a Secret."
   ]
  },
  "c": {
   "text": "The Vampire represents some larger abstract concept– regret, Great Britain at the height of empire, sexual inhibition... Let this concept inform the Vampire’s actions for the rest of the game. Does the Vampire literally embody this abstraction? Do the Vampire and the abstraction each change based on what is happening to the other? Begin a New Arc with a Life in which you wonder how you yourself fit into the Vampire’s theme."
  }
 },
 "47": {
  "a": {
   "text": "The Relationship with the most Skulls sickens. The Vampire takes interest in this. Too much interest. Why so interested, Vampire?",
   "options": [
    "What does the Vampire know that you don’t? Is it responsible for the illness? Do you need to protect the patient from the Vampire? Does the Vampire believe the illness indicates greater troubles?\nChange a Betrayal or Strength into a Secret or Life.",
    "The Relationship is sent to a hospital or leper colony, or moved to a magical or religious sanctuary. Someone there connects this unusual case with the Vampire.\nChange any Experience into a Life. Create a curious, problem-solving Unusual Relationship."
   ]
  },
  "b": {
   "text": "The Vampire is testing you, your love, your hate, your sense of self.",
   "options": [
    "Something is off. The Vampire’s test shows how it misunderstands you, society, or your mutual relationship. It just doesn’t get things.\nChange any Experience into a Secret or Strength.",
    "You fail the test intentionally. Why would you do this?\nChange any Experience into a Betrayal. Take a Skull. You will have some small advantage over the Vampire in a future Betrayal."
   ]
  },
  "c": {
   "text": "You are changed into a meat sack bloated with blood, used as a lightning rod to painfully ground the Vampire’s necrotizing energy, cursed to never sleep so you may ceaselessly admire the Vampire, or are remade to satisfy the Vampire’s desires in some other way. Begin a New Arc with the moment you could have avoided this treatment but chose to submit instead. Remove three Skulls."
  }
 },
 "48": {
  "a": {
   "text": "The Vampire has arranged a surprise for you, a Relationship, or group. Is it trying to please you? Frighten someone?",
   "options": [
    "For all that went right, there were still parts that felt wrong. You tell the Vampire how you feel and what you wish had happened differently.\nChange any Experience to a Trust or Betrayal.",
    "The Vampire affair becomes a proper fiasco and you have to straighten out the mess. Why can’t you just walk away from this disaster?\nChange a Trust or Secret to a Betrayal or Strength."
   ]
  },
  "b": {
   "text": "Out of the corner of your eye, you see the Vampire stalking you. Pupils wide, movements stealthy, it advances in small jerks like a cat stalking a fly. Is it play-hunting?",
   "options": [
    "Electricity shoots up and down your spine. You spin about and confront the Vampire. It shamefacedly claims innocence though you’re sure it is lying.\nChange any Experience into a Betrayal.",
    "You trust the Vampire to not carry its game too far and play along. Lose a Skull and Check the Coffin. If you survive, it was just playing.\nChange any Experience into a Trust."
   ]
  },
  "c": {
   "text": "A supernatural convocation has been assembled to judge the Vampire for its misdeeds, which are both significant and numerous. You are a key witness for the prosecution. Judgment, it is decided, will be deferred and the Vampire will be observed from afar. The Vampire is returned to our mundane world with no memory of what happened. Begin a New Arc with a Trust or Secret revealing why you think the Vampire must be saved. Create a Supernatural Relationship bent on leading the Vampire astray."
  }
 },
 "49": {
  "a": {
   "text": "A hair shirt, a crown of Palestinian buckthorn, hooks piercing muscle... The Vampire mortifies its earthly flesh. How was it keeping the practice concealed?",
   "options": [
    "This abuse has changed the Vampire’s body in a way that no regular human could bear. The Vampire will reveal the marks of the practice and Tell a Story about why it chooses to suffer.\nChange a Strength or a Betrayal to a Trust.",
    "You give into your curiosity and try it out. The practice is every bit as awful as it appears. Even more so. Through repetition, do you experience a form of initiatory death?\nChange any Experience to a Secret or Life. Remove a Skull."
   ]
  },
  "b": {
   "text": "You’ve been keeping a notebook, diary or dossier about the Vampire. Everything is in there. It has been stolen or read or lost. Do you tell the Vampire?",
   "options": [
    "The world now knows about the Vampire but does it believe?\nChange a Secret to a Betrayal or a Strength. Add two Skulls to a random Relationship.",
    "The lost diary will cause problems later.\nChange a Trust or Life to a Secret. The next Betrayal in the next four Prompt rolls you will confess all and take two Skulls."
   ]
  },
  "c": {
   "text": "Shift your viewpoint for the rest of the game. You are a researcher or treasure hunter hundreds of years in the future, studying ephemera related to your Character and the Vampire. Begin a New Arc with a Life explaining what drew you to your subject. The four existing Arcs are still used for your original Character but will now be written from the researcher’s viewpoint. The fifth Arc is the researcher’s current life–will they eventually meet the Vampire?"
  }
 },
 "50": {
  "a": {
   "text": "The Vampire declares you the ideal partner for some activity it wants to undertake. You are flattered. Does it want to go dancing? Construct an airplane? Range across the plains of night? Shoplift?",
   "options": [
    "The Vampire is a delight and life is full of wonder.\nChange a Strength to a Trust.",
    "Someone else has taken your place in the Vampire’s plans. Take a Skull.\nChange a Trust or Betrayal into a Betrayal."
   ]
  },
  "b": {
   "text": "The Vampire saved a person from a burning building, built a foundling’s home, or in some other way attracted media attention. This is bad.",
   "options": [
    "An enemy of the Vampire has come.\nCreate a dangerous Unusual, or Supernatural Relationship. Roll the ten-sided die and give them that many Skulls. The next time your roll equals zero, a Relationship either falls victim to this new arrival or joins forces with it. Change a Trust or Secret into a Life or a Strength.",
    "The Vampire is packing its bags.\nGet it to stay by Checking the Coffin and failing, then Change any Experience to a Trust. Or join it and adopt a new identity somewhere else and Change any Experience to a Secret. Or bid it goodbye and Return to Normal."
   ]
  },
  "c": {
   "text": "What is the Rapture to a faithless being? Almost everyone is gone, pulled into the sky or poofed out of existence. You and the Vampire remain, along with a couple Mundane Relationships and all the Unusual or Supernatural Relationships. There aren’t enough people left to keep the Vampire fed. Begin a New Arc with a Life describing a day among those left behind."
  }
 },
 "51": {
  "a": {
   "text": "You have a dream or vision that feels prophetic. Roll the ten- and six-sided dice and combine the results. Count forward that many Prompts and read the third entry on the page. This is a vision of the future that may or may not come to pass.",
   "options": [
    "Believe in your vision. Fight against it, for it, or just prepare for the inevitable.\nChange a Secret or a Strength to a Life.",
    "It’s just a dream. Ignore it. Life is weird enough. The Vampire is calling for you –go see what it wants.\nChange any Experience to a Life."
   ]
  },
  "b": {
   "text": "Reality is aligning with your dream and a Relationship seems to be the key to it all. If you land on the Prompt number determined in the entry above, skip directly to the bottom entry on the page.",
   "options": [
    "The seeming inevitability of this future consumes you. You change yourself to meet it.\nChange any Experience into a Life or a Strength.",
    "This must not come to pass. Fight. Do something dramatic that affects one of your Relationships.\nChange any Experience into a Life."
   ]
  },
  "c": {
   "text": "The border between waking reality and the multilayered dream worlds is thinning. You are no longer sure what is real. Erase a Relationship; they never existed. Begin a New Arc with an Experience written in nonsense characters. You will be haunted by this incomprehensible Arc for the rest of the game. After every third or fourth Prompt flip to a random collage, study it with squinted eyes, then add more nonsense to this Arc."
  }
 },
 "52": {
  "a": {
   "text": "You share a secret about the Vampire that no one should know. No one. A Mundane Relationship becomes Unusual. The Vampire will soon learn what you’ve done.",
   "options": [
    "Your character betrayed a secret about the Vampire which you, the player, do not know.\nChange a Life or a Trust into a Strength.",
    "You didn’t say much, but it was enough. This person will begin working to destroy the Vampire.\nChange a Strength into a Life."
   ]
  },
  "b": {
   "text": "You come upon a piece of evidence which confirms some suspicion you had about the Vampire. Is it TOO perfect and possibly planted by someone else?",
   "options": [
    "If you confront the Vampire...\nChange a Trust or Life into a Betrayal or a Strength.",
    "You choose not to trust the evidence. Hide it away.\nChange a Life into a Trust or a Secret."
   ]
  },
  "c": {
   "text": "A curtain or thin sheet of drywall separates you and the Vampire. If the Vampire sees you, it will go blood mad and devour you. It explains that it bears you no ill-will and still values your companionship, but these conditions will persist. Begin a New Arc with an Experience describing the muffled sound of the Vampire’s voice, beyond the wall. You can spend the rest of the game chatting through the divider, end the game like this, or Return to Normal. Otherwise, every time the Vampire sees you, from now til the end of the game, take a Skull and Check the Coffin."
  }
 },
 "53": {
  "a": {
   "text": "What payment does the Vampire demand in exchange for helping you solve a problem it caused?",
   "options": [
    "The Vampire solves your problem with supernatural powers, wealth, or privilege. You owe it something big.\nChange a Life or Strength to a Betrayal.",
    "It asks too much. You attempt and fail to extricate yourself from the situation by yourself. Things go more wrong than you’d thought possible.\nChange a Betrayal or Secret to a Life. Take a Skull."
   ]
  },
  "b": {
   "text": "The Vampire handled a delicate situation ineptly. Things spin out of control quickly, and the Vampire’s reactions are making things worse.",
   "options": [
    "Seize control of this mess. Undo the Vampire’s ham-handed fumbling; scold it as a fool.\nChange a Betrayal or Life to a Strength. Take one Skull.",
    "Let the Vampire suffer. What does it lose? Create a Relationship who intends to make you pay dearly for a deed you are innocent of.\nChange a Trust or Secret to a Strength or Betrayal."
   ]
  },
  "c": {
   "text": "Everything the Vampire has done so far was to bring it to this point: it has the advantage over one of your Relationships, now revealed as an ancient foe, friend, or divine tool in disguise. What does it demand from the Relationship? What punishment does it inflict? Begin a New Arc with a Strength in which you help the Relationship escape the Vampire’s clutches."
  }
 },
 "54": {
  "a": {
   "text": "The Vampire becomes particularly interested in a Relationship. Why now?",
   "options": [
    "The Vampire monopolizes the Relationship’s time and attention. Is it trying to control them? How does the Vampire’s personality change around the Relationship?\nChange a Life to a Secret. Add two Skulls to that Relationship.",
    "Protect that Relationship. Intercede directly or work silently behind the scenes.\nChange a Trust to a Strength or a Strength to a Life. Take a Skull for yourself and add a Skull to the Relationship. If you send that Relationship away to safety then Check the Coffin for yourself or them."
   ]
  },
  "b": {
   "text": "The Vampire wants you to make a pledge, promise, or pact with it or some other party. Is there a contract to be signed, a blood oath to be sworn, or does it only require a handshake? What penalty for breaking this oath?",
   "options": [
    "You did it. You don’t quite remember why you agreed, but you gave your word, and you will see this thing through.\nChange any Experience to a Betrayal or Trust.",
    "You tell yourself you were tricked, whether you were or not. You’ll weasel your way out of this, you hope.\nChange a Betrayal or Life to a Trust. Take a Skull."
   ]
  },
  "c": {
   "text": "The military, a convent, an asylum, a prison, a refugee processing facility, a lumber camp... You and the Vampire have entered or been placed into an institutional setting which curtails your freedom, dictates your schedule, and has its own unique hierarchies and systems of control. At least the next six Prompts will be spent here. Begin a New Arc with an Experience describing the day you arrive."
  }
 },
 "55": {
  "a": {
   "text": "The Vampire shows you something truly awful, fantastic, or bizarre. Does this help explain mysterious events and baffling actions taken by Relationships? By the Vampire?",
   "options": [
    "The Vampire is ashamed or horrified, its reaction echoing your own.\nChange a Betrayal or Secret to a Trust or Strength.",
    "The Vampire doesn’t seem to understand how disturbing this is, nor does it seem to perceive your upset.\nChange any Experience into a Betrayal or Secret. Take a Skull."
   ]
  },
  "b": {
   "text": "You are changing. Your body, your mind, your soul... You are becoming something not exactly human. Did the Vampire plan this? Are you becoming like the Vampire?",
   "options": [
    "The Vampire knows what is happening to you. It Tells A Story but it avoids speaking to your situation directly.\nChange a Strength or a Trust to a Life or a Secret.",
    "You try to conceal your condition from the Vampire, your Relationships, maybe even yourself. What do you have to give up?\nChange any Experience to a Life."
   ]
  },
  "c": {
   "text": "Through marriage, business, or some other binding ritual, be it legal, physical, or spiritual, the Vampire becomes inextricably tied to a Relationship. Through strife and hatred, richer and poorer, the Vampire will protect this person and do what is best for the pair of them. Begin a New Arc with a Betrayal or Secret in which you attempt to sabotage the binding ceremony and fail."
  }
 },
 "56": {
  "a": {
   "text": "You are offered a position or opportunity, are called away on family business, are compelled to leave for safety reasons, or in some other way encouraged to significantly shift your geographic position.",
   "options": [
    "You stay even if you want to go.\nChange a Betrayal to a Life or a Secret to a Betrayal.",
    "You leave.\nEnd the game and Return to Normal unless you have a Trust and choose to bring the Vampire with you. Bring or create Relationships as necessary. Change a Trust to a Strength. Take a Skull."
   ]
  },
  "b": {
   "text": "The Vampire confuses two Relationships, believing each to be the other or both of them to be the same person. These Relationships have dramatically different motives regarding the Vampire and exploit its confusion. Create any sort of Relationship, if necessary.",
   "options": [
    "You act with celerity and harshness, murdering one of the Relationships. But wait, have you also been confusing them one for the other?\nChange any Experience to a Life or Trust.",
    "This benefits you.\nChange a Trust or Life to a Secret."
   ]
  },
  "c": {
   "text": "The Vampire sustains a dying Relationship. Do infusions of necromantically charged vampire blood keep them alive? Does it pay their extortionate medical bills? Will that Relationship drop dead if they ever release the Vampire’s hand? Create an appropriate Relationship, if necessary. Begin a New Arc with a Life in which the Relationship, terrified of death, lets slip their plan to kill the golden goose."
  }
 },
 "57": {
  "a": {
   "text": "A Relationship tries to turn the Vampire against you. They whisper untruths that twist your words and actions.",
   "options": [
    "You have only the Vampire’s word on the Relationship’s actions and you just don’t believe it. You can’t.\nChange any Experience to a Life or Betrayal.",
    "Whatever the Relationship said about you is true. Lie your way out of this, confess, or silence the Relationship.\nChange a Trust or Secret to a Trust or Strength. Take a Skull."
   ]
  },
  "b": {
   "text": "The Vampire exhibits powerful moods in private and under certain conditions. Does it practice elaborate sword fighting styles on the moonlit moor with martial shouts and stamping? Does it become giddy during extreme weather and dance atop the bell tower? Does it sob and beg for forgiveness at crossroads?",
   "options": [
    "What happens when the Vampire catches you in its secret place, reading its poems or eavesdropping on the echoes winging through its crypt?\nChange a Trust or Strength to a Life or a Betrayal.",
    "You spy upon it again and again and are not caught. Not yet. What silent acknowledgment did you exchange with a Relationship who also spies on the Vampire’s dramatic flights?\nChange any Experience into a Secret."
   ]
  },
  "c": {
   "text": "The Vampire is determined to undertake a quixotic, world-spanning quest to atone for misdeeds, win back a lost love, or right some real or imagined wrong. You may join the Vampire on its grand quest, knowing you will probably never see your home again. During your adventure, you will only spend two Prompts in any one location. Begin a New Arc with an Experience in which you say your goodbyes to an enemy you may never see again."
  }
 },
 "58": {
  "a": {
   "text": "The Vampire disappears. Weeks or months pass. Life starts to make sense again.",
   "options": [
    "Seek out the Vampire, write it letters, lure it back.\nChange a Betrayal or Secret to a Trust. Or you can choose not to bring it back and Return to Normal.",
    "One night the Vampire explodes back into your life.\nChange a Life to a Trust or Betrayal."
   ]
  },
  "b": {
   "text": "What was the Vampire doing while it was gone? Use the Tell a Story mechanic to create a Mundane Relationship who knew the Vampire in its time away.",
   "options": [
    "Something isn’t right. This person’s story doesn’t hold up. Or are your suspicions rooted in jealousy?\nChange a Trust or Secret to a Life.",
    "Why has this person come looking for the Vampire? How can the Vampire they knew seem so different from yours?\nChange any Experience to a Secret or Life."
   ]
  },
  "c": {
   "text": "Some other consciousness–an ancient bog spirit, a deceased Relationship, an interstellar prophet, a parasite–has possessed the Vampire’s body. You suspect you know the cause, but are unsure what to do about it. Contain or destroy the Vampire’s body and Return to Normal or live with this new person until things somehow resolve–or is this better? Begin a New Arc with an Experience describing what you found the Vampire doing immediately after the change."
  }
 },
 "59": {
  "a": {
   "text": "You have the option to send a Relationship away to some safe place.",
   "options": [
    "You say your goodbyes Change a Trust to a Strength or a Betrayal. That Relationship will accrue no more Skulls and cannot be taken by the Vampire. You can still interact with them remotely.",
    "You try to send them away and the Vampire catches you. What does it do?\nChange a Secret to a Betrayal. Take a Skull, and add a Skull to your Relationship."
   ]
  },
  "b": {
   "text": "You frighten the Vampire badly and unintentionally. This force, this power, comes from within you and isn’t something so simple as your twitching back a curtain to reveal the daylight. What event led to your upsetting actions? Were you acting against the Vampire’s wishes? Were you protecting it?",
   "options": [
    "That slack face, those staring eyes, the Vampire immobile with fear... This is power. This feels good. Change any Experience into a Strength. Take or subtract a Skull.",
    "Profuse apologies, tears... You are truly sorry. You will control yourself in the future. Change a Strength or a Trust to a Secret. Take a Skull."
   ]
  },
  "c": {
   "text": "The Vampire’s heart beats just once. Bump. Will it ever do so again? Begin a New Arc with each Experience punctuated by a single heartbeat."
  }
 },
 "60": {
  "a": {
   "text": "Out of the blue, the Vampire gives you an expensive, unlikely, and problematic present. There’s no way you can pawn a fist-sized diamond; wearing a turban to cover the magical eye in the center of your forehead is conspicuous; your employment of a chaise and four here in suburban Denver would scandalize the neighbors.",
   "options": [
    "The Vampire is using this gift to influence or control you.\nChange a Life or Strength into a Betrayal.",
    "The Vampire is unhappy with your reaction to the gift.\nChange a Life or Secret into a Strength or Betrayal."
   ]
  },
  "b": {
   "text": "You spend a lazy day reading to the Vampire.",
   "options": [
    "This is nice.\nBegin a New Arc with a Life about how this book will always be special to you. This Arc will be dedicated to various relaxing pastimes with the Vampire.",
    "The Vampire is mouthing the words along with you until you realize it isn’t. It’s mouthing something else. Is it letting slip its thoughts? Is it translating the text into some other language? Change a Betrayal or a Trust to a Secret."
   ]
  },
  "c": {
   "text": "The Vampire answers one question with complete and total honesty. The answer will not be changed, colored, or revealed as untrue for the rest of the game. The question asked and the answer given are known only to your character and the Vampire–you, the player, remain ignorant. Begin a New Arc with any type of Experience showing your physical reaction to this revelation. If you choose not to ask the question, Begin a New Arc with a Betrayal in which the Vampire leans back and grins at your silence."
  }
 },
 "61": {
  "a": {
   "text": "The Vampire screens old films, inscribes mud bricks, keeps plastic boxes of dog-eared floppy disks, or in some other way engages with outmoded forms of media.",
   "options": [
    "You try to help the Vampire by updating its collection to a contemporary format. What is the unfortunate outcome?\nChange a Betrayal or a Trust to a Strength or a Life.",
    "You become absorbed in the use, study, or collection of this outdated media. What do you steal from the Vampire’s collection?\nChange a Life or a Strength to a Life or a Trust."
   ]
  },
  "b": {
   "text": "The Vampire Tells A Story to explain some debts it has incurred–real and immediate or ancient and mysterious. It wishes you to repay, expiate, or transfer the debts to yourself.",
   "options": [
    "You agree. This is a mistake.\nChange any Experience to a Strength or a Betrayal. Take a Skull.",
    "You refuse. This is also a mistake.\nChange any Experience to a Strength or a Betrayal. Take a Skull."
   ]
  },
  "c": {
   "text": "Some very powerful people know about vampires and find them eminently useful–not as sleek murder machines but as a resource to be exploited. Create a very persuasive Unusual Relationship who acquires and manages this resource for their corporate masters. Strike a deal with them. Begin a New Arc with an Experience in which you enjoy prestige purchased with literal blood-money. You may Return to Normal or continue play by working in a secret corporate lab as a paid companion for your confined Vampire. Calm it while it is drained of its essences. Help the Vampire escape, if you like, but not until at least four Prompts have passed."
  }
 },
 "62": {
  "a": {
   "text": "You explode. Levy an emotional tirade against the Vampire. What broke your reserve? What does the Vampire do in response?",
   "options": [
    "If you have two or more Trusts, the Vampire listens to you. Does it take your concerns to heart? Does it change its ways?\nChange a Trust to a Strength.",
    "You can see it has been through this many times before with people much like you. How does it react? Is it cold and alien? Does it ape your emotions?\nChange any Experience to a Betrayal."
   ]
  },
  "b": {
   "text": "You demand answers. Force the Vampire’s hand, threaten it, or take what it holds dear and blackmail the thing. What is it? What does it want?",
   "options": [
    "Check the Coffin. The Vampire answers you and you know that it is telling the truth. Is it anticlimactic? Are you surprised?\nChange any Experience to a Life as your worldview is permanently changed.",
    "Check the Coffin. The Vampire lashes out.\nChange a Strength to a Betrayal if you are still alive."
   ]
  },
  "c": {
   "text": "You cross paths with some other person experiencing a great adventure as dramatic and bizarre as your own. They have nothing to do with your situation, and you have nothing to do with theirs. You’ll never see each other again unless it is in the news or history books. Begin a New Arc with a Life in which you imagine what would have happened if you’d abandoned your own story to go with them. Do not create a new Relationship."
  }
 },
 "63": {
  "a": {
   "text": "The Vampire has been giving gifts to someone in need, championing the underdog, or has in some other way been generous and decent. Create a Relationship, if appropriate.",
   "options": [
    "Does the Vampire really gain nothing through the giving? This is inspiring!\nChange a Betrayal or Trust into a Life.",
    "The Vampire Tells a Story that seems to indirectly reveal an ulterior motive.\nChange any Experience to a Betrayal or a Secret."
   ]
  },
  "b": {
   "text": "A deathwatch beetle ticks, a window bangs shut of its own accord, you break the lime jug... Something happens that convinces the Vampire that someone will soon die.",
   "options": [
    "The superstitious Vampire grows uncomfortable as the expected doom fails to come. It was wrong but, then again, who is to say what knowledge is valid in a world like yours?\nChange a Trust into a Strength. Add a Skull to every Relationship.",
    "The Vampire aims to protect both of you by fulfilling the prediction itself.\nChange any Experience into a Life or a Betrayal. With each successive Prompt, Check the Coffin for a different Relationship. Continue until someone has died or the Vampire abandons its plan."
   ]
  },
  "c": {
   "text": "Your unconscious mind’s feelings about the Vampire are the opposite of your own. This disquiet suffuses your body while you sleep and daydream. It reveals itself through your slips and errors. Begin a New Arc with a Secret as you “coming to” just before performing some dramatic, decisive action regarding the Vampire. All Experiences added to this Arc will counter your conscious intentions and consist of your waking up right before completing some extreme act."
  }
 },
 "64": {
  "a": {
   "text": "The Vampire Tells a Story hinting that recent events seem to be echoes from the Vampire’s past.",
   "options": [
    "The Vampire cannot understand that the story contains parallels between its past and your present.\nChange a Trust or Secret to a Strength.",
    "The parallel is plain and you see what must be done to either avoid or embrace the story’s outcomes. Do so.\nChange any Experience to a Life."
   ]
  },
  "b": {
   "text": "A recent event, new information, or a Relationship’s observation gives you better context for a story the Vampire recently told.",
   "options": [
    "You realize that one of the less admirable characters in the Vampire’s narrative represents you. What character trait was lampooned? Which of your secret shames did the Vampire reveal?\nChange any Experience into a Betrayal.",
    "The story illuminates a challenging path to nobility and virtue. In doing what is most good, most true to yourself, will you be acting for or against the Vampire’s interests?\nChange a Secret or Trust to a Life or Strength."
   ]
  },
  "c": {
   "text": "Eschaton is upon you. People float into the clouds, the Antichrist reigns, and the dead walk the Earth. The Vampire’s risen victims cannot leave the earthly plain and come to seek revenge. Create a Supernatural Relationship who knows exactly where the Vampire is and spreads the word. Begin a New Arc with a Life or Strength in which a Relationship gloriously ascends to heaven."
  }
 },
 "65": {
  "a": {
   "text": "The Vampire requires your assistance in procuring food or some other necessity. You are being trained or are otherwise made to understand that this will now be a regular part of your life.",
   "options": [
    "The Vampire’s new system is better for you, less horrific, or more practical.\nChange a Betrayal into a Trust.",
    "Refuse to help.\nChange any Experience into a Strength or Betrayal. Take a Skull."
   ]
  },
  "b": {
   "text": "An enemy of the Vampire recruits you. You realize they are endangering the Vampire only after the scheme is in motion. Who is this? Why were you so easily persuaded to participate?",
   "options": [
    "You join them or opt to play along. The scheme will come to fruition five Prompts from now.\nBegin a New Arc with a Life in which you conceal your actions from the Vampire.",
    "Before you can disavow yourself, the Vampire learns of the scheme.\nChange any Experience to a Betrayal."
   ]
  },
  "c": {
   "text": "The Vampire has been transitioning all of its knowledge, its experience, and its sense of time and history to paper. Completed sections are sent to a relevant library, specialist, or research institution. Ask the Vampire a question about the one manuscript’s contents; it cannot give you an answer. It’s not that it doesn’t know the particular thing you want to know, it is that the Vampire no longer knows anything about the subject at all. This translation from mind to paper is one way and permanent. Begin a New Arc with a Life in which you realize that you have lost a manuscript."
  }
 },
 "66": {
  "a": {
   "text": "The Vampire has concocted a false emergency and requests your help. What chance event reveals the problem as fake? Is the Vampire testing you? Mocking you? Trying to enrich your environment?",
   "options": [
    "You play along and go through the motions of helping out. The Vampire remains straight-faced as your assistance compounds the fabricated problem.\nChange a Secret or Strength into a Trust or undramatic Betrayal.",
    "You refuse to become involved.\nIf the Vampire gives up on its weird game, then Change a Trust or Secret into a Strength. If disaster happens because the problem was actually real, then Change any Experience into a Life."
   ]
  },
  "b": {
   "text": "The Vampire has a new plan or ambition. Where did this new idea come from? Does the Vampire’s goal feel contrived or artificial? Which Relationship will it affect the most?",
   "options": [
    "Why do you suspect the Vampire is keeping part of its plans secret from you? What did the Vampire change about your life without consulting you?\nChange any Experience into a Betrayal or a Life. Take a Skull.",
    "The Vampire is reenacting some scheme from its past which does not align with present realities.\nCreate an Unusual Relationship. Change a Trust or Betrayal into a Secret or a Strength."
   ]
  },
  "c": {
   "text": "The old ways are the best ways. The Vampire had sublimated some fundamental aspect of its vampire nature; now, there are consequences. Begin a New Arc with an Experience in which the Vampire refuses to admit what it needs to do to survive. If the Vampire refuses to take up its bad old ways it will perish within three Prompts and your life [will return to normal — the app's guess; the source text breaks off here]."
  }
 },
 "67": {
  "a": {
   "text": "An important person has come back into your life. This might mean the return of a missing or dead Relationship or someone predating your involvement with the Vampire. Create a Relationship if necessary.",
   "options": [
    "They ask hard questions. They now know all about the Vampire and give harsh but sensible advice.\nTake a Skull. Change a Secret or Betrayal to a Life.",
    "The Vampire is...jealous? Push the returnee out of your life or Take two Skulls and Add two Skulls to the Relationship.\nChange a Life or a Trust to a Betrayal."
   ]
  },
  "b": {
   "text": "The Vampire is a survivor and has prepared for a number of calamities. Has it set up a second lair? A series of safe rooms? Secured weaponry? Something more unusual?",
   "options": [
    "You realize that its survival measures do not include you.\nTake a Skull. Change any Experience to a Betrayal.",
    "The Vampire’s plans constrict your freedom, possibly dramatically.\nChange a Life to a Secret or a Betrayal."
   ]
  },
  "c": {
   "text": "The Vampire has pursued a scheme on a scale that you struggle to comprehend. This elaborate ruse involves many people, including several Relationships–knowing or not. The Vampire carefully manipulated them to serve its needs. The Vampire’s preparations go back generations–is it possible that your ancestors were involved? Did the Vampire arrange your own birth? What could possibly be worth this level of effort? Begin a New Arc with a Life in which you almost ruin the Vampire’s grand but still mysterious plan."
  }
 },
 "68": {
  "a": {
   "text": "The Vampire sequesters itself away. Why will it see only you?",
   "options": [
    "The Vampire hides from itself, its deeds, and the morass it has made of both your lives.\nChange a Life or a Betrayal to a Trust.",
    "The Vampire has good reason to secret itself away. You’d better hide, too.\nChange a Betrayal to a Life or Secret."
   ]
  },
  "b": {
   "text": "The Vampire’s personality does an about-face. If it was kind, it is now cruel; if it was secretive, it now boasts of its exploits.",
   "options": [
    "This abrupt shift came at a moment when you depended on the Vampire to be its usual self.\nChange any Experience into a Betrayal.",
    "The Vampire has always been like this. You just somehow didn’t, or couldn’t, perceive the Vampire as it was. Now you can.\nChange a Trust or Life into a Betrayal or Strength."
   ]
  },
  "c": {
   "text": "“I am a spectacle to the world. By my example, see the state to which you shall inexorably be reduced.” The Vampire wishes to have its body made into a transi, a sculpture of and about death which incorporates the body of the willing dead. Its limbs shall be removed and threaded through its body, ribcage spread wide, and its braincase laid open so that all may witness the meager throne of consciousness. It needs you to assist it over the next four Prompts. Begin a New Arc with a Strength or Betrayal in which the Vampire names those Relationships who must be first to view the completed artwork. After the four Prompts Return to Normal if the Vampire has perished, otherwise continue play with the Vampire, who is cognizant and able to communicate, but otherwise helpless."
  }
 },
 "69": {
  "a": {
   "text": "The Vampire dramatically reacts to news that shouldn’t concern it in any way.",
   "options": [
    "Sneak and pry and spy. You tease out a clue hinting at the Vampire’s secret activities.\nChange a Trust or Strength into a Secret.",
    "Ask the Vampire directly. It Tells a Story, or not, and probably lies to you.\nChange any Experience into a Betrayal or a Trust. Take a Skull."
   ]
  },
  "b": {
   "text": "You realize the Vampire is setting a trap for some third party. Don’t resolve this Prompt immediately–let it linger.",
   "options": [
    "You know who the trap is for, and the Vampire is in the wrong. Warn them, set the trap off yourself, or otherwise sabotage the Vampire’s plans.\nChange a Life into a Strength.",
    "You think you know who this is for. Help the Vampire. Are you the bait?\nChange a Strength or Trust into a Betrayal or a Trust."
   ]
  },
  "c": {
   "text": "The trap was for you. You are now confined and in the Vampire’s power. Is the Vampire acting out some mad story of its own devising? Is it using you as a tool? As bait? Does it think it is helping you? Begin a New Arc with a Betrayal in which you groggily remember how you came to be here. Possibly play the rest of the game as a prisoner of the Vampire, sequestered away in isolation."
  }
 },
 "70": {
  "a": {
   "text": "The Vampire wants to ease your troubled mind. Stare into its eyes. That which most upset you is not forgotten but just... smoothed over.",
   "options": [
    "Strike through any earlier Strength and replace it with a Trust that ennobles the Vampire. Add two Skulls to any Relationship mentioned in the modified Experience. Do not write a new Experience for this Prompt.",
    "Strike through any earlier Betrayal and replace it with an ideal, false Life. The ill-will and hurt of the Betrayal are mostly forgotten. Do not write a new Experience for this Prompt."
   ]
  },
  "b": {
   "text": "The Vampire reveals vast ambitions, the realization of which depends on your assistance. In the presence of a Relationship, the Vampire describes your role in its scheme. Why are you unwilling to play your part?",
   "options": [
    "You do not push back, at least for now.\nChange a Betrayal or a Strength to a Trust. Take a Skull. A Relationship is appointed your superior in the scheme and begins to give you abusive orders.",
    "You refuse to participate in the scheme.\nChange any Experience to a Strength. Take a Skull. Check the Coffin. The Vampire will start spending more time with the least likely existing Relationship."
   ]
  },
  "c": {
   "text": "At some other time and place, a cult formed around the Vampire. Now they are here. Why did the Vampire abandon these people? Are they a menace, a nuisance, a boon, or all of the above? Create a Mundane Relationship who has persuaded a Relationship to join the cult. Begin a New Arc with a Life in which the cultists interrupt a tense situation, making things worse."
  }
 },
 "71": {
  "a": {
   "text": "The Vampire has wronged someone. Is it a Relationship? A stranger?",
   "options": [
    "You do your best to make the situation right without the Vampire’s help. What do you sacrifice?\nChange a Life or Trust to a Betrayal.",
    "Best to not get involved. Look away, cover your ears, or refuse to read about it in the newspaper.\nChange a Secret or Betrayal to a Life. Take a Skull."
   ]
  },
  "b": {
   "text": "The Vampire has an object that Tells a Story about a crime, a cruelty, a betrayal wrought on some person you do not know, who is alive and well. Open the Coffin, take note of the number showing on the Death Die, then close the Coffin. Do not reroll or otherwise change the facing of the Death Die.",
   "options": [
    "Demand the Vampire explain its actions.\nChange a Betrayal or Trust into a Strength. Take a Skull.",
    "Keep your knowledge a secret.\nChange a Betrayal or Trust into a Secret. Take a Skull."
   ]
  },
  "c": {
   "text": "The Vampire has given you a role which you must fill. Does it ritually hunt you, reenacting a symbolic killing night after night? Are you its liveried claviger? Its sin eater? Do you hold a boombox aloft as it strides the midnight streets? Must you repeatedly pretend to interview it about some imagined accomplishment? Begin a New Arc with the moment in which you realize that, maybe, the Vampire was absolutely correct to put you in this role."
  }
 },
 "72": {
  "a": {
   "text": "Someone begins serving the Vampire.\nWho is this person? Where did they come from? Are you jealous? Afraid?",
   "options": [
    "This new person starts to fill a role you’d occupied in the Vampire’s existence.\nChange a Trust or Strength to a Life or a Betrayal.",
    "Drive the newcomer away through guile or force.\nChange a Secret or Betrayal to a Secret or Trust. If you lie or use violence Take a Skull."
   ]
  },
  "b": {
   "text": "You suspect that a Relationship who the Vampire trusts does not have its best interests at heart.",
   "options": [
    "You confront them and demand to know their motivations. Are they justified in their bad intentions? Were you completely wrong?\nChange any Experience into a Secret.",
    "You make inquiries or discreetly observe them. What do you learn?\nCreate a new Relationship that caught you spying on your subject. Change a Trust into a Life."
   ]
  },
  "c": {
   "text": "Forces, known or unknown, have kidnapped, captured, or otherwise taken the Vampire. Do a Return to Normal for two Arcs, then Begin a New Arc with a Life in which you learn where the Vampire is and how to rescue it. You may choose to leave the Vampire where it is and end the game or rescue it in the next Prompt."
  }
 },
 "73": {
  "a": {
   "text": "You spend time deep in contemplation or research. Read a book, go for a ride, take a sabbatical.",
   "options": [
    "Some new interest, opportunity, or pattern emerges in your life that has nothing to do with the Vampire.\nChange a Secret or Strength to a Life.",
    "You expand upon knowledge or insight derived from your interactions with the Vampire.\nTake a Skull. Change a Betrayal or Trust to a Life."
   ]
  },
  "b": {
   "text": "Something materially shifts in your life. This is significant and life changing. Is this the Vampire’s doing?",
   "options": [
    "Long before meeting the Vampire, you dedicated time and resources to a personal interest. For better or worse, those efforts are bearing fruit.\nChange a Life into a Strength or vice versa.",
    "You have little control of your life, so roll with the punches and grab what you can. What chanced your way today?\nChange a Life or a Betrayal into a Strength or a Secret."
   ]
  },
  "c": {
   "text": "The Vampire possesses a terrible tool or weapon with a destructive scope that is difficult to comprehend. Is it a neutron bomb, a highly infectious necromantic virus, or the fist-sized seed of a black hole? Does the Vampire stroke this device, whispering to it of endings yet to be made? Is it hiding the thing from others who are eager to utilize it? Is the weapon sitting on a shelf, lost among the bric-a-brac? Does exposure to the quiescent weapon subtly change you or the Vampire? Begin a New Arc with an Experience that introduces an Unusual or Supernatural Relationship who has an interest in the device. The device itself has intelligence and goals, or some equivalent–create"
  }
 },
 "74": {
  "a": {
   "text": "The Vampire has begun buying land in far-off countries, collecting some sort of useless object, or practicing a skill that has little utility.",
   "options": [
    "You become absorbed in the project alongside the Vampire. It takes a toll on your free time and drains financial resources until, finally, you must turn to a Relationship for help.\nChange any Experience into a Life or a Betrayal.",
    "You are pressured into helping the Vampire. Does it lack resources, identity papers, or an understanding of commerce? Does it need you to act as a proxy?\nChange any Experience into a Life."
   ]
  },
  "b": {
   "text": "The Vampire makes you a tremendous gift that satisfies one of your greatest ambitions.",
   "options": [
    "You welcome the gift. This is wonderful.\nChange a Betrayal into a Strength.",
    "You have been robbed of your motivation.\nChange a Life or Strength into a Betrayal."
   ]
  },
  "c": {
   "text": "You have dreams of someone searching for the Vampire using strange channels and mysterious sendings. Begin a second game of So You’ve Met A Thousand Year Old Vampire as this person–you will be experiencing their earlier relationship with the Vampire. Play a Prompt from their earlier life every few Prompts in this game, or do five Prompts all at once, whichever feels more appropriate. Their story will eventually cross with yours and they will become a Relationship. Begin a New Arc with a Life in which you keep this correspondence secret from the Vampire."
  }
 },
 "75": {
  "a": {
   "text": "The Vampire needs or takes something from you. Is it claiming your time? Your money? Has it taken some possession of yours for its own? You find this inconvenient, expensive, or exhausting.",
   "options": [
    "Give willingly. The Vampire will take more and more until you can’t bear it.\nChange a Life to a Betrayal or Trust. Add a Skull to your most beloved Relationship.",
    "Refuse to allow the Vampire to continue taking advantage of you.\nChange a Life or a Trust to a Secret or Strength. Take a Skull."
   ]
  },
  "b": {
   "text": "The Vampire has been keeping up a correspondence. How long has the Vampire been communicating with this person? What information do they share and why? If you contact this person on your own, roll the six-sided die. They will arrive in person after that many Prompts–create an Unusual Relationship at that time.",
   "options": [
    "You glean much about the Vampire’s opinions of you by reading the correspondent’s letters.\nTake a Skull. Change a Life or a Trust to a Betrayal.",
    "Use the Tell a Story mechanic to describe the persona the Vampire uses in the correspondence.\nChange a Betrayal or Strength to any other Experience."
   ]
  },
  "c": {
   "text": "The Vampire is molting like a crustacean, literally or figuratively. Like a crustacean, it is now at its most vulnerable. What steps has the Vampire taken to prepare for this? What went wrong and how are you expected to help? What horrific thing seeks out ecdysial vampires and why? Begin a New Arc with a Trust in which the Vampire asks for your help."
  }
 },
 "76": {
  "a": {
   "text": "You are directly responsible for a major setback in the Vampire’s plans, or for it being injured or nearly destroyed. Was this intentional? Were you manipulated by enemies of the Vampire? Take two Skulls and create an Unusual Relationship.",
   "options": [
    "The Vampire seems to be curiously understanding, even sympathetic. In what way does it take its revenge when you are most vulnerable?\nChange a Trust or a Life to a Betrayal.",
    "It feels good to see the Vampire taken down a peg, whether or not you intended it to happen quite like this.\nChange a Betrayal or a Secret to a Strength."
   ]
  },
  "b": {
   "text": "The Vampire commands you to take a course of action that will negatively impact you and those you love.",
   "options": [
    "You haven’t the will to resist, even if you wanted to. After all, the Vampire knows best.\nChange any Experience into a Trust.",
    "You refuse. A Relationship agrees to do what the Vampire wants.\nChange a Strength into a Life or Betrayal."
   ]
  },
  "c": {
   "text": "It is revealed that the Vampire has a long-term interest in your family. It has spied on, meddled with, and worked for and against your ancestors’ interests for many generations. What the heck? Begin a New Arc with a Betrayal or Secret in which you imagine the Vampire and a grandparent doing the things that you and it do together now."
  }
 },
 "77": {
  "a": {
   "text": "A Relationship takes direct, physical action to protect you from the Vampire. Do they know what the Vampire is? Are they misunderstanding the situation? What do they know that you don’t?",
   "options": [
    "Intercede and prevent the confrontation, but just barely. You learn something about the Vampire from that Relationship that you didn’t know. Is it terrible? Is it heartbreaking?\nChange a Trust to a Secret.",
    "Fail to prevent the confrontation. The Vampire does not kill this person, but claims a terrible price from you or them.\nGive this Relationship three Skulls. Change a Trust or a Secret to a Betrayal."
   ]
  },
  "b": {
   "text": "The Vampire pledges to protect you, now and forever.",
   "options": [
    "The vow is powerful, a commingling of spirits.\nChange any Experience into a Trust.",
    "You weren’t already doing that? You ruin the moment with thoughtless words.\nChange a Betrayal or Strength into any Experience."
   ]
  },
  "c": {
   "text": "The Vampire doesn’t exist. It has never existed. Everything you’ve attributed to the Vampire was your own doing. Commit yourself to an asylum and Return to Normal, become the Vampire with your whole being, or bury this realization and go back to the way things were. Do not create an Arc or Experience for this Prompt."
  }
 },
 "78": {
  "a": {
   "text": "An authority or protective group has come to take away the Relationship with the most Skulls.",
   "options": [
    "You can fight this, hide them, or in some other way thwart the would-be helpers.\nChange a Strength or Life into a Life.",
    "It is for the best, probably.\nChange a Secret or Betrayal into a Life."
   ]
  },
  "b": {
   "text": "The Vampire forswears its repugnant practices. Will it be successful? Dedicate the next three Prompts to this.",
   "options": [
    "Help it.\nChange a Life or Betrayal into a Trust.",
    "Hinder it.\nChange any Experience into a Life."
   ]
  },
  "c": {
   "text": "The Vampire gives up on the struggle to remain in society–it is time to go. What event precipitated this decision? Will you join it in exile? Do you persuade the Vampire to remain with you by promising procedures and physical adjuncts which will offset the problems it experiences? Does the Vampire just disappear one day? Return to Normal or Begin a New Arc with a Life describing what happens next."
  }
 },
 "79": {
  "a": {
   "text": "The Vampire sets you to a menial, senseless task. What is it? Why would it have you do this? Is the Vampire being cruel? Does it not understand that this task is useless? Or are you the one who doesn’t understand?",
   "options": [
    "Ah, there was a reason after all. Why did you ever doubt the Vampire?\nChange a Betrayal or Trust to a Life.",
    "You shirk your duty and do something fun. How long has it been since you’ve laughed like this? You return to find the Vampire or a Relationship in dire straits and it is your fault.\nChange any Experience to a Secret or Life."
   ]
  },
  "b": {
   "text": "The Vampire is doing something that is artful, expressive, or otherwise creative.",
   "options": [
    "Help it.\nChange a Life or a Betrayal into a Trust",
    "Hinder it.\nChange and Experience into a Life"
   ]
  },
  "c": {
   "text": "The Vampire has modified its body for fantastic, utilitarian, or unfathomable reasons. Has it removed its innards and filled itself with gold coins? Attempted to pull sagging skin taut in a homebrew plastic surgery? Filled its mouth with cement so it will no longer draw blood from the living? Did this occur recently? Begin a New Arc with a Life showing how this affects the Vampire’s activities."
  }
 },
 "80": {
  "a": {
   "text": "At this late hour, you learn that you have something in common with the Vampire, something you could have bonded over if you’d known it earlier on.",
   "options": [
    "Change an Experience to a Life",
    "Change a Life into a Trust"
   ]
  },
  "b": {
   "text": "An enemy of the Vampire is revealed as a descendant, ancestor, secret protector, or wronged victim. In some way, they are due respect, love, or consideration. How long has the antagonist known this? Why is it coming out now? How does the Vampire make room for them? Create a Relationship if necessary.",
   "options": [
    "This person is still malicious, and you must take steps to protect yourself, the Vampire, and others.\nChange a Trust or a Betrayal to a Life.",
    "This is going to take work. You act as a mediator between the Vampire and the enemy, helping them settle their differences. This will take time and effort.\nChange any Experience to a Trust."
   ]
  },
  "c": {
   "text": "The Vampire finds a place within a historical reenactor’s group, craft preservation organization, Anabaptist religious society, back-to-the-land commune or similar situation where people live lives, in whole or in part, rooted in the old ways. This community subsumes it, and it finds peace. You may join it or not, but here it will stay. If you leave then Return to Normal. Otherwise, Create a Mundane Relationship. Begin a New Arc with a Trust that shows how the Vampire personality shifts when it is participating in community life."
  }
 },
 "81": {
  "a": {
   "text": "A Relationship seeks to save you from the Vampire through direct, physical action.",
   "options": [
    "You intercede and prevent the confrontation, but just barely. You learn something about the Vampire from that Relationship which you didn’t know. Is it terrible? Is it heartbreaking?\nChange a Trust to a Secret",
    "The Vampire claims a terrible price from you or them.\nAdd three Skulls to the Relationship. Change a Trust or a Secret to a Betrayal. Or, the Relationship does kill the Vampire and things can Return to Normal."
   ]
  },
  "b": {
   "text": "The Vampire asks you to lock it up. It will not explain why.",
   "options": [
    "In its confinement, the Vampire is totally helpless. You might force it to tell a truth you want to hear, feed it a Relationship, or fill the oubliette with cement and Return to Normal.\nTake an appropriate number of Skulls. Change any Experience into a Trust or a Strength.",
    "You are sure the Vampire won’t hurt you and use this opportunity to prove it. You throw open the secured door.\nTake three Skulls and Check the Coffin. If you survive, reduce your Skull total to 1. Change any Experience to a Trust or a Betrayal."
   ]
  },
  "c": {
   "text": "You talk the Vampire out of a grand and visionary scheme. Why were you acting selfishly? What lie did you tell the Vampire to discourage it? The Vampire will be dissatisfied for the rest of the game and manifest its resentment in small ways. Begin a New Arc with a Trust in which the Vampire gets rid of the accoutrement it had collected for its project."
  }
 },
 "82": {
  "a": {
   "text": "A Relationship is taken away in place of the Vampire. A ritual sacrifice? Were they framed for a crime? A misunderstanding?",
   "options": [
    "You arranged this. How does the Vampire react?\nChange any Experience into a Trust or Strength.",
    "The Vampire claims innocence but you just don’t trust it.\nChange a Trust or Life to a Betrayal."
   ]
  },
  "b": {
   "text": "The Vampire keeps a calendar or to-do list and appears to have done so for years and years. The next few weeks are planned out in meticulous detail and then nothing. The densely written notes just end. What lie does the Vampire give when you ask about the end date in the calendar? What significant past dates correlate with coded entries?",
   "options": [
    "You worry for the Vampire.\nChange a Trust or Secret into a Life.",
    "You worry about the Vampire.\nChange a Secret or Betrayal into a Life."
   ]
  },
  "c": {
   "text": "The Vampire gives a carefully prepared presentation demonstrating that it is an evil, despicable thing that must be destroyed. It requests your assistance. If it isn’t destroyed soon, it asserts, it will fall into its bad old ways and never recover. Is it your love that gave the Vampire strength to make this decision? Begin a New Arc with a Trust in which the Vampire explains that it can’t go willingly and that the survival drive in its brain will need to be tricked. Within five Prompts, Check the Coffin and, if you survive, destroy the Vampire. Return to Normal."
  }
 },
 "83": {
  "a": {
   "text": "A Relationship has become like the Vampire, whatever that means. Choose someone who has had to Check the Coffin, or was otherwise the subject of the Vampire’s attentions.",
   "options": [
    "The Relationship cannot control their hunger. Check the Coffin for yourself or another Relationship. After feeding they become their old selves.\nChange a Trust or a Secret into a Life.",
    "The Relationship dominates the Vampire. How much of the Relationship’s original self remains?\nChange any Experience into a Betrayal or a Secret. Take a Skull."
   ]
  },
  "b": {
   "text": "The Vampire has forgotten you. Though it no longer knows exactly who you are, it has pieced together that you are an integral part of its world and will try to fit you into its understanding of the situation. How can you tell that it has gone through this before? What’s it like to reacquaint yourself with someone who won’t admit to their memory loss? What outright, self-serving lies do you tell it? Roll the ten-sided die and set your Skull count to the result.\nRoll the six-sided die and, without looking at the result, place it in the Coffin alongside the d10 that is already there. Both dice results apply when you Check the Coffin; you will not otherwise use a six-sided die for the rest of the game. To determine your next Prompt, roll the single ten-sided die and begin counting from Prompt Fifty. Change any Experience to a Betrayal or a Trust."
  },
  "c": {
   "text": "You have it. A solution to the Vampire’s problems–a cure. Have you acquired the last true effigy of the ancient god that cursed the Vampire and can, with a smash, undo the divine retribution? Do you know the proper words that will placate the hungry ghost living in the Vampire’s heart? Are you certain that the kiss of true love will unravel the Devil’s work? Is the cure as simple and messy as repeatedly draining and replacing the Vampire’s blood? Begin a New Arc with a Trust in which you pause, unwilling to deliver the Vampire from its nightmare condition just quite yet... At any point you can end the game by ‘fixing’ the Vampire, returning it to mortality, or possibly killing it."
  }
 },
 "84": {
  "a": {
   "text": "The Vampire recreates situations from its earlier lives. Does it build a campfire at a crossroads then consign itself to the role of shining eyes and growls in the dark?",
   "options": [
    "Play along because you care about the Vampire.\nChange a Betrayal or Strength into a Trust.",
    "Spy and wonder.\nChange any Experience into a Secret."
   ]
  },
  "b": {
   "text": "On your own, you reenact the scenes, investigate the locations, and try to better understand the Vampire.",
   "options": [
    "You learn something the Vampire didn’t want you to know. Let your research Tell a Story.\nChange anything into a Secret.",
    "You experiment with the scenarios the Vampire created. Is this interesting? Fun? Satisfying?\nChange any Experience into a Life. Take a Skull."
   ]
  },
  "c": {
   "text": "The Vampire finds you in a place you should not be. It is not happy. What can you infer about the Vampire’s goals from the brief glimpse you had of it in this place? Why did you risk entering a forbidden place? Who was the Vampire with? Begin a New Arc with a Betrayal or Trust in which the Vampire changes your body so that you can never repeat this mistake."
  }
 },
 "85": {
  "a": {
   "text": "You have been totally wrong about a Relationship– a villain has actually been sacrificing for the greater good, a trusted loved one has been working against you, or an enemy has your best interests at heart.",
   "options": [
    "You admit you were wrong and accept the Relationship for who they are. What is the Relationship’s reaction?\nChange a Life or a Secret into a Life.",
    "The Vampire’s machinations are complex and never-ending. These revelations change nothing.\nChange any Experience to a Betrayal."
   ]
  },
  "b": {
   "text": "Something about the Vampire’s body marks it as distinctly inhuman. It sends you to the hardware store to buy cutting implements, files, and a hammer; to the pharmacy for gauze and tape. The Vampire wants the mark removed right now.",
   "options": [
    "Why this terrible act? Why now? Is the Vampire attempting to hide its nature? Is it changing its body out of revulsion or shame?\nChange any Experience to a Trust. Take a Skull.",
    "You tried to help, you really did, but it went badly. For everyone.\nCreate an Arc beginning with an Experience about how the Vampire adjusts to being permanently maimed. Take two Skulls."
   ]
  },
  "c": {
   "text": "The Vampire needs an honor guard, entourage, litter bearers, retinue of servants, or heroic band of equals to support it on the final journey into the unknown. You are to choose who will join you in accepting this honor. If you refuse and go to ground until the Vampire departs things will Return to Normal. Otherwise, Begin a New Arc with an Experience in which you, the Vampire, and at least two other Relationships ready yourselves to pierce the veil and transcend this mortal plain."
  }
 },
 "86": {
  "a": {
   "text": "The Vampire has been trapped, staked, or in some other way rendered helpless. It is in your power to free it from this state. Leave the Vampire be, finish it off, or free it.\nIf you free the Vampire, roll the ten-sided die three times, total the results, go back that many Prompts, and continue play. Otherwise, the game is over. You may, if you like, return to Prompt Ten and let things Return to Normal."
  },
  "b": {
   "text": "A peasant mob, the secret police, or public opinion finally catch up with the Vampire.\nIt blames you for its many crimes and everyone believes it. You are punished severely and the Vampire departs.\nEnd the game, or treat this like a Prompt and roll again."
  }
 },
 "87": {
  "a": {
   "text": "Check the Coffin. If you fail, the Vampire feeds on you, you die, and the game immediately ends. If you pass the check, you stave off or destroy the Vampire. Was it a grim battle? A doomed kiss that grew too passionate? An ultimate mercy? You may choose not to make the check and let it take your life.\nIf you survive by killing the Vampire, you may end the game, or treat this like a Prompt and roll again. You may, if you like, return to Prompt 10 and let things Return to Normal."
  },
  "b": {
   "text": "You have been cursed, blessed, or infected with whatever made the Vampire into a vampire. You and the Vampire shall dance your dance for the rest of eternity.\nEnd the game, or treat this like a Prompt and roll again."
  }
 },
 "88": {
  "a": {
   "text": "You and the Vampire drift apart.\nEnd the game, or treat this like a Prompt and roll again. You may, if you like, return to Prompt 10 and let things Return to Normal."
  },
  "b": {
   "text": "The Vampire is eternal and unchanging in a bad way. You have grown as a person, it has not.\nEnd the game, or treat this like a Prompt and roll again. You may, if you like, return to Prompt 10 and let things Return to Normal."
  }
 },
 "89": {
  "a": {
   "text": "You and the Vampire both leave this place. Do you start a new life together? Is one of you pursuing the other? Were you chained together and banished by a king annoyed at your endless nonsense? You will never return to your old life.\nYou may go back to Prompt 30 and continue play in a wholly new location, or you may end the game."
  },
  "b": {
   "text": "You have outgrown your usefulness to the Vampire and it tasks you with finding your own replacement. Choose a Relationship to take your place.\nEnd the game, or treat this like a Prompt and roll again. You may, if you like, return to Prompt 30 and let things Return to Normal."
  }
 },
 "90": {
  "a": {
   "text": "You and the Vampire part, never to meet again. Does it board a ship for faraway places, lest its dark hunger claim you? Was your pure love causing its cursed flesh to rot and fall away? Have your endless battles with the thing resulted in détente and you part in mutual respect?\nEnd the game, or treat this like a Prompt and roll again. You may, if you like, return to Prompt 10 and let things Return to Normal."
  },
  "b": {
   "text": "You age and wither while the Vampire resists both time and tempest. It waits beside your deathbed, makes appropriate arrangements for the handling of your remains, then moves on.\nThe game is over."
  }
 },
 "91": {
  "a": {
   "text": "In an act of self-sacrifice, the Vampire gives up its existence, its freedom, or its own sense of being to preserve you or a Relationship from some harm. If the Vampire survives, it has been reduced to a shadow of its former self.\nEnd the game, or treat this like a Prompt and roll again. You may, if you like, return to Prompt 30 and let things Return to Normal."
  },
  "b": {
   "text": "The Vampire realizes its greatest ambition at your expense. You lose everything and more. The Vampire moves on to great things and never looks back.\nEnd the game, or treat this like a Prompt and roll again. You may, if you like, return to Prompt 30 and let things Return to Normal."
  }
 },
 "92": {
  "a": {
   "text": "The Vampire leaves you for a Relationship. Does it love that person? Does it hate them so much it pursues them to some far off land? Was it compelled to go away with them? You will never see either of them again.\nEnd the game, or treat this like a Prompt and roll again. You may, if you like, return to Prompt 10 and let things Return to Normal."
  },
  "b": {
   "text": "A Relationship stands over the remains of the Vampire, instrument of destruction held in shaking hand. Is their smile one of triumph? Of pride in their saving you? Incredulity at the freak accident they caused?\nEnd the game, or treat this like a Prompt and roll again. You may, if you like, return to Prompt 10 and let things Return to Normal."
  }
 },
 "93": {
  "a": {
   "text": "The Vampire is someplace where you cannot reach it, or it cannot reach you, though you are both so, so close. Have you been imprisoned? Has the Vampire been interred under the high altar in St. Peter’s Basilica or in the cement foundations of a skyscraper? Have you both agreed to remain on opposite sides of a consecrated river? Has it become an incorporeal ghost?\nEnd the game, or treat this like a Prompt and roll again. If you are ending the game you may, if you like, return to Prompt 10 and let things Return to Normal."
  },
  "b": {
   "text": "The Vampire becomes mortal, or some approximation thereof. What wrought this marvelous change?\nEnd the game, or treat this like a Prompt and roll again. You may, if you like, return to Prompt 30 and let things Return to Normal."
  }
 },
 "94": {
  "a": {
   "text": "You live happily ever after, whatever that means.\nThe game is over. Or you may, if you like, treat this like a Prompt and roll again."
  }
 },
 "95": {
  "a": {
   "text": "The Vampire disappears. Gone. You never see it again, you never learn what happened to it.\nThe game is over."
  }
 }
};

const symaAlt = [
{
"n": 1,
"g": "sequence",
"t": "The Vampire possesses a very old object. Ancient, even. Is it a bejeweled treasure or a piece of age-hardened wood scratched with childish pictographs? Does the Vampire keep it in a steel safe, or honored in a shrine, or is the item casually tossed into the corner of a disused storage closet? Can you find out more about this thing in an art history book? Does the Vampire talk to it? The Vampire isn’t sure why it keeps that old thing around. The Vampire has disposed of something it once seemed to treasure by casually tossing it out a window, selling it dearly to a collector, or giving it to the rag and bone man. Does the Vampire exhibit poorly concealed remorse? Does it seem quietly relieved to be free of the thing? Create a Relationship who is much too excited to have gained possession of the discarded item."
},
{
"n": 2,
"g": "sequence",
"t": "A Relationship has exposed the Vampire to the world. What incontrovertible evidence do they have? What is their motivation for doing this? Some mysterious action by a Relationship is explained. Change a Life to a Secret as you learn about their motivations regarding the Vampire; or Change a Secret to a Life as they give context to something which you had failed to understand. You live differently now. How?"
},
{
"n": 3,
"g": "sequence",
"t": "The Relationship with the fewest Skulls is missing. You hunt for clues but only succeed at making yourself suspicious. What Relationship will soon turn you into the authorities? Change a Life or Strength into a Life. Or, though the Vampire swears powerful oaths, you resolutely believe it responsible for the disappearance. The Vampire is, in fact, innocent but you will never accept that. Change any Experience into a Strength. The missing Relationship tells you a different story, either directly or through a series of messages. The Vampire was somehow involved in their disappearance."
},
{
"n": 4,
"g": "sequence",
"t": "The Vampire frequently passes through, but never lingers in, a certain public area. The Vampire might buy a newspaper, but it never hunts or hurts anyone here. Is this a pedestrian plaza? A subway station? The lobby of a glitzy hotel? A tiny cafe? Why are the people here safe? Does the Vampire go out of its way to come here? The Vampire casually wanders the city, a seemingly detached observer. It might have a chat here and lounge a bit there, but it seemingly moves without any other purpose beyond wandering. Why does the Vampire seem so intent on being seen? How does the Vampire keep itself apart from the world it is observing? How does it blend into it? If appropriate, create a new Relationship who has also embraced the life of a flâneur."
},
{
"n": 5,
"g": "sequence",
"t": "The world is fantastic and frightening. You’ve met a vampire, after all, so anything is possible. You are the center of this story. Change a Life to a Strength. This can’t be real. Have you been hallucinating all of this? Is it an elaborate trick? You doubt your own senses. Change any Experience to a Life or a Betrayal."
},
{
"n": 6,
"g": "first",
"t": "The Vampire does things, knows things, moves in the world in a way that makes everything else seem unimportant. Turn a Trust into a Life as you use something you learned from the Vampire to improve your daily life or Turn a Life or Trust into a Betrayal as the Vampire makes you feel small and useless just by being what it is."
},
{
"n": 7,
"g": "first",
"t": "“May the cropped black sow seize the hindmost!” A building of tension and then an explosion of fear, excitement, and physical activity. Which Relationship gets injured worse than they let on?"
},
{
"n": 8,
"g": "first",
"t": "A cold raindrop down the back of your neck, your scandalous secrets exposed in the gossip columns, heartbreak. How does the Vampire react to your misfortune? It is cruel and sarcastic. Change any Experience to a Betrayal or Life. Or, It is sympathetic and solicitous. Possibly overmuch so. Change a Betrayal or Trust into a Strength."
},
{
"n": 9,
"g": "first",
"t": "A day of reckoning has come and you must perform some societal duty or face censure. Have you been drafted into the military? Are you to be married? Must you attend a dying parent? Have the temple priests come to tonsure you? Create a Mundane Relationship. Do what is expected and proper. How does it change your relationship with the Vampire? Change a Strength or Trust to a Life. Or defer and dodge—maybe using tricks you’ve learned from the Vampire. Change a Life or a Betrayal to a Life or a Trust."
},
{
"n": 10,
"g": "first",
"t": "You enjoy a fascinating conversation or other exchange with the Vampire. It illustrates a point by Telling a Story that might be a parable, a little-known historical fact, its own experience thinly concealed, or all three. You come to understand the Vampire and its needs better. Change a Life or a Betrayal to a Strength or Trust. Or you read between the lines and learn something to your advantage. Did it reveal a vulnerability? A forbidden desire? Some recent crime? Change a Betrayal or Trust to a Strength."
},
{
"n": 11,
"g": "first",
"t": "The Vampire sometimes adopts an alternate identity. How did you find out? Have you always known this other version of the Vampire? Which identity is more “real”? Do you meet the Vampire in a social setting and keep mum and play along with its deception? How does it treat you differently while in this person? Change a Life or a Betrayal to a Secret or a Strength. Or, what provoked you to blow the Vampire’s cover? Which Relationship witnessed this? Change a Betrayal or a Strength into a Betrayal or a Strength. Take a Skull."
},
{
"n": 12,
"g": "first",
"t": "The Vampire Tells a Story about another person in a faraway land in a time long ago. Does it seem to be reminiscing? The Vampire seems dissatisfied with your reaction to its story. Something else was expected. Change any Experience into a Strength. Or you are unsettled. What part of the story resonates within you? Change any Experience into a Life or a Secret."
},
{
"n": 13,
"g": "first",
"t": "The Vampire tells you why it enjoys or otherwise benefits from your company. If the Vampire is telling the truth, change a Trust or Betrayal to a Strength; if you think the Vampire seeks to manipulate you, change a Trust into a Betrayal and explain how you are correct in your suspicions."
},
{
"n": 14,
"g": "first",
"t": "The Vampire seems to be afraid of one of your Relationships."
},
{
"n": 15,
"g": "first",
"t": "You help the Vampire find someone they need. This may be mundane help or something more exotic. Add a Relationship."
},
{
"n": 16,
"g": "first",
"t": "Because of the Vampire, you miss an important opportunity. Explain to the Vampire in direct language that its actions have hurt you materially and emotionally. Change a Trust to a Strength. Or hurt the Vampire worse than it hurt you. Insult it, sabotage its work, ruin something it loves. After all, it would do the same to you. Change any Experience to a Betrayal or Strength."
},
{
"n": 17,
"g": "first",
"t": "The Vampire confesses to something it clearly didn’t do. It is lying, but why?"
},
{
"n": 18,
"g": "first",
"t": "A lost or dead Relationship returns. Create an Unusual Relationship if no existing relationships are missing or dead. How did this person come back? Was the assumption of their death a mistake or are supernatural forces at work?"
},
{
"n": 19,
"g": "first",
"t": "Something in the news illuminates some mysterious factor about the Vampire. Follow up the clue like a sleuth. Investigate, uncover, dig. Turn a Strength to a Secret. Or bring this news to the Vampire’s attention. Have a frank talk; ask questions. Does the Vampire seem to answer honestly? Turn a Trust or Betrayal to a Strength."
},
{
"n": 20,
"g": "first",
"t": "The Vampire’s flattery makes you feel good."
},
{
"n": 21,
"g": "first",
"t": "The Vampire is hungry and your acquaintances are not wary."
},
{
"n": 22,
"g": "first",
"t": "You see the vampire hurt, or frightened, or recoiling from something."
},
{
"n": 23,
"g": "first",
"t": "The Vampire is constantly challenging you to small physical contests. It shoves you, it speeds ahead, it grabs something out of your hand."
},
{
"n": 24,
"g": "first",
"t": "The Vampire doesn’t show up."
},
{
"n": 25,
"g": "first",
"t": "A Relationship has evidence of crimes committed by the Vampire, real or fabricated. They are taking this information to the authorities and nothing can dissuade them."
},
{
"n": 26,
"g": "first",
"t": "A physical trace of the Vampire; glove, graffiti, etc. Where did you find it?"
},
{
"n": 27,
"g": "first",
"t": "The Vampire accepts or rejects a social invitation out of keeping with its social standing. You are surprised or scandalized."
},
{
"n": 28,
"g": "first",
"t": "The Vampire has been methodically modifying or destroying some specific sort of historical document. Has it been painting itself into the crowd in a crucifixion painting? Enacting a damnatio memoriae centuries too late?"
},
{
"n": 29,
"g": "first",
"t": "The Vampire abruptly changes its style or appearance."
},
{
"n": 30,
"g": "first",
"t": "You are totally alone with the Vampire for the first time."
},
{
"n": 31,
"g": "first",
"t": "The Vampire has the capability to bring someone joy or peace or to ease their woes, yet it chooses not to do so."
},
{
"n": 32,
"g": "first",
"t": "Share something personal with the Vampire. They are sympathetic and helpful."
},
{
"n": 33,
"g": "first",
"t": "The Vampire is victimizing a Relationship. This person will suffer and die, or worse, if this continues."
},
{
"n": 34,
"g": "first",
"t": "The Vampire answers to, desires the approval of, or is in some way managed by another person. Does it meekly submit to the scoldings of the old Polish woman who lives in the apartment above? Does a local magician draw power from the Vampire’s spirit, depleting it and forcing it to feed more often and with less control? Has it taken a respectable job in order to impress the man it loves?"
},
{
"n": 35,
"g": "first",
"t": "The Vampire is depressed. There’s no other way to describe it. Whatever it did before–seduce, gossip, toy with its enemies both real and perceived, make color field paintings, murder–it continues to do, but without the panache of before."
},
{
"n": 36,
"g": "first",
"t": "The Vampire has moved into your home. Is it more like a roommate or a ghastly shadow nestled in the corner of the sitting room? Does it live under the porch or has it claimed the grand bedroom in the north tower? Does it use Vampire tricks so you forget it is there? Does it pay its portion of the rent with a treasure beyond value but which cannot be exchanged for money? What do your Relationships think of this arrangement?"
},
{
"n": 37,
"g": "first",
"t": "In what way is the Vampire out of step with the majority?"
},
{
"n": 38,
"g": "first",
"t": "When does the Vampire seem old-fashioned and prudish, or vulgar and scandalous?"
},
{
"n": 39,
"g": "first",
"t": "The Vampire keeps you awake for days or otherwise exhausts you."
},
{
"n": 40,
"g": "first",
"t": "The Vampire creates a seemingly deadly challenge or leap of faith for you. Do you push through?"
},
{
"n": 41,
"g": "first",
"t": "The Vampire Tells a Story that explains some inconsistent or baffling action it took some time ago."
},
{
"n": 42,
"g": "first",
"t": "You misrepresent yourself to the Vampire. Are you trying to impress it? Intimidate it? It believes you. How long can you keep this charade up?"
},
{
"n": 43,
"g": "first",
"t": "The Vampire forgets something. You?"
},
{
"n": 44,
"g": "first",
"t": "There is an escalation in your relationship with the Vampire– more trust, more hate, more risk, more of whatever holds the pair of you together. Gentle touches become an embrace, playful shoves become kicks and punches, rival bootleggers hire armed thugs, a heartfelt poem is shared."
},
{
"n": 45,
"g": "first",
"t": "The Vampire experiences problems because of a possession or cultural affectation which, to it, seems perfectly natural but which transgresses the boundaries set by an authority. Did it try to carry its derringer onto an airplane? Has it spoken a prayer declared heretical by the local religious sect? Did it attempt to administer the sultan’s justice to a surly headwaiter?"
},
{
"n": 46,
"g": "first",
"t": "You find evidence that the Vampire is far older, or better traveled, or more historied than it thinks it is. It forgot things and now you know them."
},
{
"n": 47,
"g": "first",
"t": "The Vampire consistently inverts some power dynamic."
},
{
"n": 48,
"g": "first",
"t": "The Vampire shouts and rages, thinking you are someone else. They are lost in their past. Change any Experience to a Weakness, or gain a Skull and change a Secret to a Strength."
},
{
"n": 49,
"g": "first",
"t": "The Vampire expresses a regret. What did it do, or not do? Was this for recent acts or from just before it met you?"
},
{
"n": 50,
"g": "first",
"t": "The Vampire’s movements are constrained by its strange relationship to geography. It cannot move out of earshot of the bells at Foquan Temple, or tread upon asphalt or ashes or ground that has ever been dampened by saltwater, or cross over train tracks."
},
{
"n": 51,
"g": "first",
"t": "The Vampire does not participate in a community activity. Is this by choice? Can it not take Communion? Does it shun the drive-in theater? Is it not allowed to work on the carnival midway? Who notices this?"
},
{
"n": 52,
"g": "first",
"t": "You’ve always wanted something and now you are going to get it. In some way, the Vampire has indirectly inspired you to chase this lifelong goal."
},
{
"n": 53,
"g": "first",
"t": "What interrupts you when you approach the Vampire? Do you feel the phantasmic hands of angels guiding you gently away from this awful thing? Does a family member or pet interject itself between you and it? Does some deep part of your unconscious rebel, recognizing the Vampire as unnatural and awful, and cause you to stumble? What causes this effect to grow and diminish over time? Does this force act out of your best interest, or the Vampire’s, or its own?"
},
{
"n": 54,
"g": "first",
"t": "There is some situation in which the Vampire is bashful, or ashamed, or otherwise pudique. Is this a transference of embarrassment that it once felt regarding biological functions? Is it a cultural hold-over? Is it shying away from the eye of God?"
},
{
"n": 55,
"g": "first",
"t": "People come to associate the Vampire with some unique location or architectural feature. It haunts a fountain, or walks the railing of a high bridge, or nightly bathes in a pond."
},
{
"n": 56,
"g": "first",
"t": "The Vampire has a calling card. Have you been given a literal calling card when it comes to visit you at your club? If so, why is the card remarkable? Why does the servant seem unsettled as he presents the card on a silver salver? Or does the Vampire leave a token, like an ace of spaces playing card, to show it has been in a particular place? Are its victims corpses found with contented smiles, their last elegiac words written on the floor in their own blood?"
},
{
"n": 57,
"g": "first",
"t": "The Vampire becomes mixed up with a local legend. The hook-handed murderer of Make Out Point, the draugr who stalks the shingle beach from sundown until cock crow, the ghost-lights in the dower house. Is the Vampire exploiting the legend to play on community superstitions? Does it have congress with the thing that sparked the belief? Does the Vampire restage the events of the legend? Was it the original subject of the legend long ago?"
},
{
"n": 58,
"g": "first",
"t": "The Vampire bears a cultural signifier that indicates a previous job, social class, or cultural background. Does it wear pants tailored for a ballroom dance instructor? Does it have ritual tattoos? Does it wear the tattered hat of a Union cavalry officer? Do your contemporaries think this a charming affectation? A bad fashion choice? Which Relationship is scandalized or angered by the Vampire’s display of personality?"
},
{
"n": 59,
"g": "first",
"t": "The Vampire has transposed its fear of an environmental or mystical danger onto a related but separate phenomena. It flinches at the sound of a crowing rooster but has grown careless about the dawn; it avoids the stoop-shoulders oldsters who populate the church pews all day through but gets paralyzed by the gaze of the wooden Christ overlooking the square."
},
{
"n": 60,
"g": "first",
"t": "The Vampire has stolen something old but not unique or precious. An unwieldy tulwar from the scrap pile in the bey’s armory, a battered yellow Schwalbe motorcycle, a Sam Browne belt adorning a wax dummy in a Great War diorama... The Vampire makes no secret of possessing it, which makes the situation more awkward for the people who were robbed. Create a Relationship who is annoyed that they have to deal with this nonsense."
},
{
"n": 61,
"g": "first",
"t": "You have enemies in common with the Vampire, though it may be for different reasons. Did one of you drag the other into the conflict? Are you both persecuted by a vast secret society, the descendants of some person you both wronged, or the crafty corner butcher who always cheats a few extra pennies out of his customers?"
},
{
"n": 62,
"g": "first",
"t": "Someone becomes a mediator between you and the Vampire, intentionally or not. Because of them, you and it find common ground and new ways to express yourselves to each other. Is this a trained therapist? A mutual foe? A wise elder? A prophecy-spouting magic jar?"
},
{
"n": 63,
"g": "first",
"t": "The Vampire uses a piece of slang incorrectly and often. You and others find the Vampire’s overuse of the term to be “cringe”. Why is it necessary that you correct the Vampire and bring it up to date?"
},
{
"n": 64,
"g": "first",
"t": "The Vampire slips into theatrical or stylized modes of communication, seemingly unintentionally. Is it giving declamatory speeches in ancient Greek? Illustrating its points with obscure lines from Elizabethan drama? Does it strike poses from bunraku theater, sometimes that of the puppet and other times as the puppeteer? Does it affect contemporary slang in a manner unsettling in its accuracy?"
},
{
"n": 65,
"g": "first",
"t": "The Vampire always gets its way, whether you know it or not. What does free will even mean around a creature so adept at manipulating people to its whims?"
},
{
"n": 66,
"g": "first",
"t": "The Vampire begins helping you in your everyday life. It joins you in your workshop, or does the grocery shopping when you are busy. It checks in on your old people and helps with home repairs. If you watch television, it watches television. Is it slowly becoming a member of your family? Is it taping you in order to refine and update its social camouflage? Why can’t you stop being suspicious for once?"
},
{
"n": 67,
"g": "first",
"t": "A strange servitor whispers in the Vampire’s ear, worms spell out memories in the dirt, or long mnemonic chains are recited constantly under the Vampire’s breath. How does the Vampire know things?"
},
{
"n": 68,
"g": "first",
"t": "You see the Vampire with a Relationship in an unlikely place. They do not see you."
},
{
"n": 69,
"g": "first",
"t": "The Vampire makes extreme and easily disproven claims about its many virtues. Is this a constant stream of empty boasts peppered throughout every conversation? If this behavior began only recently, can you determine what event triggered it? Does the Vampire believe what it says? Will it come to believe these lies if it repeats them enough? What happens when you suggest that the Vampire change its actions to better match its words?"
},
{
"n": 70,
"g": "first",
"t": "Does the Vampire discriminate against people of a certain class, racial background, or who are on the wrong side of some other arbitrary social divide? If so, how does it prove to be inconsistent in its bias? If not, what category of person seems to dislike or disrespect the Vampire?"
},
{
"n": 71,
"g": "first",
"t": "The Vampire often barters instead of using currency. What cash-only institution has been trading with the Vampire? How did it come to this arrangement? What does it commonly offer for trade? Do the participants often show regret after these swaps?"
},
{
"n": 72,
"g": "first",
"t": "Someone is acting badly on behalf of the Vampire."
},
{
"n": 73,
"g": "first",
"t": "You have a dream about the Vampire full of mysterious symbology"
},
{
"n": 74,
"g": "first",
"t": "You messed up. The rag and bone man or junk dealer or whoever he was... “He seemed so nice. I thought that the Vampire didn’t care about the old piece of trash I gave him. How could I know it was so important?”"
},
{
"n": 75,
"g": "first",
"t": "A Relationship is trying to turn the Vampire against you. They whisper untruths to it, twisting your words and actions into the worst light."
},
{
"n": 76,
"g": "first",
"t": "The Vampire is a part of, or adopts the ways of, some counterculture movement. Does the Vampire share the group’s values? Does it seek to exploit people it sees as vulnerable? Is the Vampire faddishly adopting cultural signifiers it will soon discard? Create a Mundane Relationship."
},
{
"n": 77,
"g": "first",
"t": "When you speak with the Vampire, it sometimes gives answers that feel canned and thoughtless or somewhat random. Like it is reading a script but is sometimes on the wrong page. When you notice this happening, it ceases almost immediately, as if the Vampire noticed you noticing. Is its mind wandering? Did it lose track of what noises it was supposed to be making in response to specific social cues? Is its ancient brain deteriorating? Is it testing you? Are you just hearing it incorrectly? Are you the problem?"
},
{
"n": 78,
"g": "first",
"t": "The Vampire has hurt someone and is remorseful. Does it seek forgiveness from the wrong person? Does it actually regret the wrong hurt, not understanding what it has done? Has the Vampire created danger for itself in its attempt at atonement? Create a Relationship, if appropriate."
},
{
"n": 79,
"g": "first",
"t": "Some ridiculous conspiracy theory or piece of Hollywood-style supernatural nonsense is true. The Vampire is incredulous at your ignorance. You really didn’t know? Change a Secret or Life into a Life."
},
{
"n": 80,
"g": "first",
"t": "The Vampire has a habit or affectation reminiscent of some historical figure. Could it be...?"
},
{
"n": 81,
"g": "first",
"t": "The Vampire keeps numerous small animals for obscure reasons. They’re not exactly pets, they aren’t food, and the animals aren’t being sold. Does it keep one sort of animal or a variety? Are the animals kept in neat stacks of cages or do they run wild?"
},
{
"n": 82,
"g": "first",
"t": "The Vampire admires someone or something. It might be a contemporary or historical personage, a Relationship, you, or a certain type of person within society; or it might have adopted a style or customs that are not in keeping with the norm. Change a Life or a Betrayal into a Trust or a Strength."
},
{
"n": 83,
"g": "first",
"t": "The Vampire reforges the social tie between you and a Relationship. This person is now your protector, overseer, or servant–like it or not. How does the Vampire ensure the Relationship maintains this role? Was the change enacted through threats, promises, or mind tricks? Was this an enemy of yours? Are they still themself or has their very being been changed? Subtract one Skull from the Relationship."
},
{
"n": 84,
"g": "first",
"t": "The Vampire is writing a book described as fiction but parts, at least, are clearly about your or a Relationship. How could the Vampire know all that it knows about the subject? How much of the seeming fiction is actually true? At any time for the rest of the game, you may create a chapter of the book with the Tell A Story mechanic. Change a Life into a Betrayal or a Secret."
},
{
"n": 85,
"g": "first",
"t": "The Vampire saves a Relationship from death, financial failure, or something far worse. Why do you feel indebted to the Vampire? Does the Relationship know that you and the Vampire were involved?"
},
{
"n": 86,
"g": "first",
"t": "The Vampire can, through means supernatural and strenuous, cause an effect that is now easily achieved through common technology. Can it construct a mental framework with which it can solve difficult mathematical problems? Can it whisper to a scrap of paper and have it drift into the palm of the named recipient, no matter how far away? Can it point at someone just beyond bowshot and have them fall down dead? Once this gave the Vampire freedom and power; now it is a party trick."
},
{
"n": 87,
"g": "first",
"t": "The Vampire is peculiar in its ways. It has some small possession it keeps near that is incongruous with its person. Is this item exceedingly old or new, or very expensive or cheaply made? Does the Vampire use the thing for its proper function or in some way improper yet objectively sensible?"
},
{
"n": 88,
"g": "first",
"t": "The Relationship with the most Skulls is taken away by an authority. Have they been imprisoned? Institutionalized? Banished from the kingdom? Disappeared into a gulag? Are they clearly innocent of their alleged crimes? Why do you think the Vampire arranged this? What does the Vampire want in exchange for intervening on behalf of the Relationship?"
},
{
"n": 89,
"g": "first",
"t": "The Vampire keeps an animal. Is it a pet? A guardian? Is it strange and unnatural? Must it be contained in a cage or with chains? When does the Vampire appear with the animal and when is it conspicuously absent? Are you allowed to pet it? Can it talk? If appropriate, create an Unusual or Supernatural Relationship."
},
{
"n": 90,
"g": "first",
"t": "The Vampire intentionally places itself in harm’s way. It strikes a police officer, dances through cars speeding along the highway, dangles refracting crystals in a sunbeam. Does it insist that you watch or do this only when it thinks it is alone? Is this new behavior? In an attempt to help, how do you cause it to falter and injure itself?"
},
{
"n": 91,
"g": "first",
"t": "The Vampire never sleeps in the same location twice. Is this new behavior? Is it pursued? Bored? Confused? Driven by some unnameable longing? What aspect of this constant moving does it find most inconvenient? How do you stay in contact with it during its peripatetic wanderings? Where does it receive mail?"
},
{
"n": 92,
"g": "first",
"t": "The Vampire makes itself emotionally vulnerable before a group of people. Are they Relationships or strangers or enemies? What prompted this outburst? Has the memory of some ancient loss been uncovered by chance association and the Vampire cannot help but caterwaul and cry? Is it reading hateful poems at an open mic night? Does it confess its sins before the entire congregation?"
},
{
"n": 93,
"g": "first",
"t": "The Vampire begins paying you a set amount of money on a regular basis. It is unclear if it considers you an employee, a kept spouse, the recipient of a bribe, or if it is just being kind. Where does the money come from? Who actually signs the check or hands you the bag of coins?"
},
{
"n": 94,
"g": "first",
"t": "The Vampire is building a device. The thing is complicated; the work is slow and difficult. The Vampire has built a prototype and is constantly testing, tinkering, and reconfiguring it. Is this a mechanical device? Magical? Some sort of social or organizational system? Is it programming a computer, or programming some other sort of thing? What excuses does the Vampire offer when you complain about the hammering and electrical outages?"
},
{
"n": 95,
"g": "first",
"t": "The Vampire’s body, healthy and unchanging, is becoming out of date. Outmoded. Humans are evolving and changing around the Vampire, and its ancient body now looks strange to modern eyes. How does the Vampire conceal or enhance these differences? In what ways is its body more or less effective than the average? Does it seek to mitigate these variations from the norm through surgery?"
},
{
"n": 96,
"g": "first",
"t": "The Vampire has established a deep emotional tie with someone that is based on a falsehood. Does it visit an old man every weekend, pretending to be a lost son? Is it catfishing someone on the internet? Does it maintain a second, secret family in a neighboring district? Is it using mesmeric powers to comfort the dying who have no family? What does the Vampire seem to get out of this connection? Create a new Relationship."
},
{
"n": 97,
"g": "first",
"t": "How does the Vampire lure its victims? Does it have good looks and charming manners? Does it manage a hotel in which certain rooms are traps? Can it secrete pheromones that addle the human brain? How has the Vampire adapted its hunting to the modern moment?"
},
{
"n": 98,
"g": "first",
"t": "You observe the Vampire performing some pedestrian task. Laundry, or paying a bill, or taking out the trash. Is this some banal yet necessary activity? Or does the Vampire perform some echo of its lost humanness? Does it often have soup simmering on the stove even though it can never again be nourished by something so banal?"
},
{
"n": 99,
"g": "first",
"t": "The Vampire gives you one rule to follow. Just one. Is the rule sensible, given circumstances such as they are? Does the rule feel like arbitrary nonsense? Is it related to your interactions with the Vampire, or a Relationship, or the outside world? Break this rule, accidentally or not, within the next five Prompts."
},
{
"n": 100,
"g": "first",
"t": "The Vampire ingratiates itself to people with a stream of gifts, small and large, given to friends and strangers alike. Do these gifts show good taste? Are they often inappropriate, either too strange or too lavish? Do the gold coins turn to leaves when the sun rises? Are the recipients unwittingly agreeing to some bargain by accepting the presents?"
},
{
"n": 101,
"g": "first",
"t": "The Vampire has a “type”. What physical characteristics attract the Vampire’s attention? What personalities draw it in? Does the Vampire seem fascinated by a certain style of dress or manner of speech? Does the Vampire wish to feed on people with these characteristics? Is it more of a social thing? In what ways do you match or diverge from the type of person the Vampire seeks out? How do you feel about that? Create a Relationship who exemplifies the Vampire’s ideal."
},
{
"n": 102,
"g": "first",
"t": "The Vampire is ancient and has more properties, possessions, and legal entitlements than it can easily keep track of. All of this is kept in use working for the Vampire’s benefit–properties are rented, machines are manned, interest collected. How did you learn about the capital controlled by the Vampire? Who manages it on the Vampire’s behalf? How does the Vampire’s rentier attitudes change when some small piece of its capital becomes unproductive?"
},
{
"n": 103,
"g": "first",
"t": "The Vampire wears a mask some or all of the time. Is it a stylish domino, a stained burlap sack, or a cheap plastic monster mask held in place with elastic string? If the Vampire wears this all the time, why does it not elicit comment from polite society? What does the mask conceal?"
},
{
"n": 104,
"g": "first",
"t": "The Vampire imposes itself on you while you labor. It is not interested in you as much as what your workplace offers–is it making photocopies at your office, or using the welder at the repair shop, or digging through customer records to which it shouldn’t have access? Does the Vampire make things worse by bringing a friend? Your boss won’t like this, or the Vampire is abusing your tools, or custom is being frightened away, or all three. Create a Relationship with authority in this place."
},
{
"n": 105,
"g": "first",
"t": "The Vampire leaves onlookers with an impression of unreality. Does it always feel as if the Vampire is giving a soliloquy upon a stage, all lights upon it and everything else a cheaply-made prop? Does the Vampire’s form linger in your vision, even with your eyes closed? Does it have the face of a wolf when glimpsed with peripheral vision? Create a Relationship who loudly draws attention to this unsettling effect. Give that Relationship five Skulls."
},
{
"n": 106,
"g": "first",
"t": "The Vampire is denied something. It sulks. Who denied it what? Did some greater force to which the Vampire is beholden forbid whatever it was the Vampire wanted? Did the Vampire really care about whatever it was before they were told no?"
},
{
"n": 107,
"g": "first",
"t": "The Vampire lives with, or in some way takes care of, a dead body. Does the corpse occupy a place of honor? Is it carefully preserved? Does any of this concern you? Though it is dead, add the corpse as a Relationship who can accrue Skulls. Change a Life or a Strength to a Secret or a Life."
},
{
"n": 108,
"g": "first",
"t": "You’ve been looking forward to meeting someone—business or pleasure, an old or new connection, important or not. The Vampire, you learn, has been keeping that person away from you. Why does the Vampire want this person to itself? Or is it protecting you? Or them? Or somehow is defending its own interests? Create a Relationship you haven’t yet properly met. If you ever get in contact with them and compare notes, both of you add two Skulls."
},
{
"n": 109,
"g": "first",
"t": "A toy or technological device alternately delights and alarms the Vampire. It has trouble remembering that the thing isn’t alive or that it isn’t being directly controlled by some conscious agency. Is the Vampire affected by one specific doll, or traffic lights, or robotic carpet cleaners? Are there occasional hints that the Vampire might be correct in its suspicions that these things are exerting agency?"
},
{
"n": 110,
"g": "first",
"t": "You must perform ritual gestures or speak certain words in a peculiar way in order for the Vampire to fully recognize you. Can the Vampire perceive you at all if you don’t? Are these identifiers needed to differentiate yourself from food? Does some other part of the Vampire’s brain activate when these signs are made and its pleasantly bland mask slips away as it brings full awareness to bear? Are these signals uniquely yours? If so, what happens when a Relationship recreates them while in the presence of the Vampire? Does the Vampire suffer from other forms of agnosia or aphasia?"
},
{
"n": 111,
"g": "first",
"t": "The Vampire has a stalker. They were a victim of the Vampire’s bite and have... feelings. They are in love with the Vampire, or are experiencing an intense physical need to be bitten again, or they are experiencing both of these things and want to destroy the Vampire. Create an Unusual Relationship. Were they bitten recently or have they been tracking the Vampire for years?"
},
{
"n": 112,
"g": "first",
"t": "A mysterious or remarkable animal began appearing after the arrival of the Vampire. A great black dog, an eavesdropping crow, the Queen’s magnificent horse, a tremendous crocodile with lambent green eyes flickering in the night. You never see the Vampire and the animal at the same time. Is this animal the Vampire in magical guise, or vice versa? Is it some other aspect of the Vampire, existing in a strange parallel with the human form that you know? Has a local guardian spirit awakened and taken offense at the Vampire’s unwholesome nature? Is it just an animal and your keyed-up nerves are finding patterns where none exist? Create a mysterious animal Relationship."
},
{
"n": 113,
"g": "first",
"t": "The Vampire’s touch has an unusual effect. Skin numbs or scabs weep. Warts fall away, scrofula lumps subside. Do scratches left by the Vampire resolve themselves into arrangements of cuneiform scripts and stain blue like old tattoos? Do people become faint, or sexually aroused, or experience a flicker of the Vampire’s past experience as if they were living it? Do precious metals turn to lead? Must the Vampire wear gloves when it goes to the shops? Which Relationship first experiences this effect? What steps do you and the Vampire take so you can safely touch each other for comfort and pleasure?"
},
{
"n": 114,
"g": "first",
"t": "The Vampire regularly immerses itself in salt, or milk, or honey, or it drinks embalming fluid mixed with brandy, or it engages in some other practice, part-ritual, part-practical. Are the ingredients symbolic? Is the process related to traditions from the Vampire’s past or has it appropriated a rite from another culture? Is this science or magic or pure fantasy or is the Vampire emulating the royal excesses of the first Queen Elizabeth? What does the Vampire do when the needed materials are unavailable? Do you attend the Vampire at its ritual, or spy upon it, or spit in the milk while filling the tub?"
},
{
"n": 115,
"g": "first",
"t": "The Vampire suffers pain: physical, emotional, mental, or something impossible to understand. What triggers these episodes? How does the Vampire react and why doesn’t this help at all? Has it been getting worse? How does the Vampire show distress? Are you able to detect the onset of these episodes when the Vampire can’t? Or are you able to sooth it or help it in a way that it can’t do for itself?"
},
{
"n": 116,
"g": "first",
"t": "The Vampire’s bloodlust grows more specific over time. Can it only drink a certain blood type, or from people who have never been cut with a ferrous blade, or only from the descendants of a certain historical figure? Or all of the above? Do you match these requirements? Does a Relationship? What finally causes the Vampire to describe its dietary restrictions to you?"
},
{
"n": 117,
"g": "first",
"t": "The Vampire has an employee. They have no idea about anything the Vampire is up to. Not even its legal shenanigans. Are they a shipping clerk in the Vampire’s antiques warehouse? A gardener? A remote personal assistant who lives in another country? Is this a new hire or are you just learning about them? Create a Mundane Relationship."
},
{
"n": 118,
"g": "first",
"t": "Dark places for dark deeds. Describe a public place where the Vampire frequents in its search for victims. Is it a cinema? A dance club? A park? A speakeasy? What other needs does it satisfy in this place? Does the Vampire lurk in the background or does it have a role in this place? Does the Vampire own the property? What do you do here while the Vampire makes its rounds? Create a Relationship who is a regular denizen of this place and has gotten to know the Vampire."
},
{
"n": 119,
"g": "first",
"t": "The Vampire repurposes a space at night, always returning it to its original configuration before dawn. Does the Vampire hold midnight court in the atrium of a grand museum? Does it meditate in a butcher shop while the owner sleeps in an apartment above? Does it peddle drugs from the back door of an auto repair shop? Does the Vampire do this with the collusion of the people who manage the building? Does the Vampire spend hours rearranging things for just ten minutes of play, or can it change the function of a place with a snap of its fingers?"
},
{
"n": 120,
"g": "first",
"t": "The Vampire can be petty and grasping. It palters and lies about you to at least two Relationships who choose to believe. The Vampire gains little from this, but your Relationships now laugh behind your back and look down on you."
},
{
"n": 121,
"g": "first",
"t": "Someone is consistently solicitous of the Vampire and is doing nice things for it. This earnest kindness is foreign to the Vampire, and it suspects this person is up to no good. The more agitated the Vampire gets around this person, the more they try to make it feel welcome. This may be a new or existing Relationship. Give this kind person two Skulls. If appropriate, reverse the roles: the Relationship is receiving unwanted attention from the Vampire."
},
{
"n": 122,
"g": "first",
"t": "The Vampire perceives the world differently than you. The components of its sensorium are heightened in some aspects, deadened in others, and it perceives in ways that are completely unknowable to you. When does the Vampire’s unique comprehension of the world become apparent? Does it make slips in casual conversation? Does it stare at the things that only cats can see? Does it arrange words in a manner that is poetry to you but a statement of facts to it?"
},
{
"n": 123,
"g": "first",
"t": "How does the Vampire relate to the natural world? Does a butterfly landing on the Vampire’s finger fall to pieces? Do birds fall out of the sky at its glance? Do night-bound cicadas harmonize funeral dirges as the Vampire stalks abroad? Or does the Vampire sleep on a carpet of living moss while spiders weave it garments of silk? Do dogs snarl but cats purr? Have you been getting stomach aches because proximity to the Vampire inhibits cell division in microscopic organisms?"
},
{
"n": 124,
"g": "first",
"t": "The Vampire Tells A Story about being rendered immobile for a long period of time. When it first died, was it buried in a coffin and only escaped after making a bargain with those digging up from below? Did it astonish the masses and achieve sainthood as a Stylite? Was it trapped in the wreckage of a collapsed mosque when the Italians bombed Haifa and only freed by archaeologists decades later? Did it mellify itself in a steel drum in hope of curing itself of vampirism? How does this experience still resonate with the Vampire today? Does it cross itself when it enters a skyscraper? Does it wear a tiny shovel on its charm bracelet?"
},
{
"n": 125,
"g": "first",
"t": "The Vampire is protecting someone. Did it interfere directly with the police attempting to apprehend a criminal? Is it concealing the subject of a manhunt? Is this person dangerous to you or the Vampire? Does this reflect the Vampire’s morals, or ignorance of contemporary norms, or admiration of this particular ne’er-do-well? Create an appropriate Relationship."
},
{
"n": 126,
"g": "first",
"t": "Out of the blue, the Vampire gives you some tremendous piece of gossip that is 100% true. A distinguishing characteristic of a Relationship is concealed by cosmetics or modified by surgery; someone lost their family fortune and is maintaining their lifestyle by incurring debts they cannot repay; the newly arrived angel Heeoa has taken the sergeant major for a lover... Is it strange that the Vampire knew this information? Does the Vampire deliver the secret with the relish of a backyard fence gossip or does it simply state an obvious truth in a matter-of-fact manner? Who else had the Vampire told? You must immediately tell another Relationship."
},
{
"n": 127,
"g": "first",
"t": "The Vampire interacts with the world differently. Is it always investigating and playfully interacting with the things around it? Does it give a timeless sense of knowing all and reacts to things without so much as a glance? Must it frequently pause, standing perfectly still until reality itself forgets the abomination of its existence and settles back to normal?"
},
{
"n": 128,
"g": "first",
"t": "The Vampire scolds you for some small infraction of its arbitrary and cryptic code of conduct. Is the Vampire simply reminding you of its dominance? If you don’t comply, you’ll be made to look foolish."
},
{
"n": 129,
"g": "first",
"t": "The Vampire is planning a trip. It has, in fact, been planning this trip for as long as you’ve known it and, you suspect, long before. Tell A Story to generate the gist of the Vampire’s travel plans. You and the Vampire both know that this trip will never happen and neither of you understand why the Vampire continues complicating and modifying its plans. This will be an ongoing theme throughout the rest of the game. If you ever actually travel to any of the locations that the Vampire dreams of, take two Skulls."
},
{
"n": 130,
"g": "first",
"t": "The Vampire has, as a casual acquaintance or even a close friend, someone who is incredibly important. Who is this person? Does someone this important drift in and out of the Vampire’s existence, always passing through on important business, or can they only spare the time for letters and phone calls? Does this hint at some vampire-adjacent cabal among the rich and powerful or does the Vampire fascinate others as it does you? Create an appropriate Relationship."
},
{
"n": 131,
"g": "first",
"t": "Some environmental change affects the Vampire. Does it become lethargic when it is cold? Energetic? Hungry? Does it begin to rot when the humidity is high, or when Arcturus is in the sky? Does it mold during allergy season? Does it think beautiful thoughts when the moon is full? Does the Vampire schedule its activities around this regular effect, or are things wild and unpredictable? Is the Vampire’s reaction new? What steps does the Vampire take to mitigate or maximize the impact of the environmental shift?"
},
{
"n": 132,
"g": "first",
"t": "Some manner of speaking bothers the Vampire. A specific accent, an affectation, a lisping whisper—the Vampire can’t stand it. How does the Vampire react when a Relationship’s voice upsets it? Do you tease the Vampire in a friendly manner? Do you only operate your shortwave radio while wearing headphones with the volume turned low for fear that a snippet of oscillating static will set the Vampire raging? Some clue to the origin of this bias will show up the next time the Vampire Tells A Story."
},
{
"n": 133,
"g": "first",
"t": "Some part of the Vampire is continuously growing. Its teeth, its tongue, its ears; this part of the Vampire needs to be trimmed back every few months. Or, some parts of the Vampire are wearing away. Its joints are grinding, the skin of its palms does not regenerate, fallen hairs do not regrow. What steps does the Vampire take to offset this slow erosion of being?"
},
{
"n": 134,
"g": "first",
"t": "Hands permanently stained with dye, mercury lesions, the tattooed finger stub marking a criminal... The Vampire bears the mark of archaic labors."
},
{
"n": 135,
"g": "first",
"t": "What mark does the Vampire leave on its victims? What are the short- and long-term effects of the Vampire’s bite? What about multiple bites? When is the Vampire’s bite fatal? What are the effects of having been fed on multiple times? How did you learn this information? Did you carefully observe it over time or, do you believe what the Vampire told you?"
},
{
"n": 136,
"g": "first",
"t": "Some aspect of the Vampire’s nature causes complications with modern technology. If it has no reflection in a mirror, does it also not show up on film or video? Will automatic doors not open for it? Does its writhing, grasping shadow draw the attention of facial recognition cameras? Is its bat form distracted by streetlights?"
},
{
"n": 137,
"g": "first",
"t": "The Vampire tells a joke. The delivery is slow and methodical, the Vampire struggling with the tug-of-war between double meanings and clarity. The joke is pretty good, especially since the Vampire made it up on the spot. You laugh and the Vampire is pleased. If the Vampire already tells jokes, then it essays some other form of layered communication. Remove one Skull."
},
{
"n": 138,
"g": "first",
"t": "The Vampire is consistently caught off guard by the same sort of thing. A barking dog, a trolley, church bells, television commercials interrupting a narrative. It’s like the Vampire can’t remember,or learn to expect or even perceive this thing until it happens. Weird."
},
{
"n": 139,
"g": "first",
"t": "The Vampire is addicted to something. It could be a drug, or blood from people with a particular bone marrow disorder, or something more abstract. When the Vampire is sated, it is more tractable. Relaxed. Easier to get along with. Do you take steps to keep the Vampire supplied? Is this ethical? Is it evil? Does the Vampire wish to break the habit?"
},
{
"n": 140,
"g": "first",
"t": "The Vampire requests your help in arranging an introduction to a particular person who seems to be avoiding them. You follow up every line of inquiry offered by the Vampire and find nothing and no one—this person doesn’t seem to exist. The Vampire disagrees. Does it think you incompetent, malicious, or jealous? Create this Relationship who doesn’t exist. Add one Skull."
},
{
"n": 141,
"g": "first",
"t": "The Vampire carries a hidden weapon and has occasion to use it, if only to intimidate. Is the weapon something traditional and tied to status or cultural practice, like a sword cane or witch’s athame? Is the weapon an ancient improvisation like a Middle Kingdom scarab halfground down to razor sharpness? Is the weapon something you recognize as your own, stolen by the Vampire?"
},
{
"n": 142,
"g": "first",
"t": "The Vampire simply cannot remember how to utilize some small piece of modern technology. It can’t use a doorknocker, or double-click a computer mouse, or post a letter. Or perhaps it forgets certain things exist, like CCTV cameras or electrified fences."
},
{
"n": 143,
"g": "first",
"t": "The Vampire seems earnestly happy to be with you today. Enjoy it while it lasts."
},
{
"n": 144,
"g": "first",
"t": "Someone is plotting against the Vampire, or so it claims. You don’t believe it, or at least you see no reason to think that anyone is plotting against the Vampire any more than normal. The Vampire will sketch out what it suspects is happening–use the Tell A Story mechanic to find vague elements of the imaginary plot and tie them to what is happening in the game. What steps does the Vampire take to protect itself from this unknown schemer? Add two Skulls to a shifty-looking Relationship."
},
{
"n": 145,
"g": "first",
"t": "The Vampire is attracted to some small, unimportant thing—a piece of jewelry, a notebook, a tacky ceramic statuette. The Vampire steals the thing instead of buying or borrowing it. Was this your possession? Did the Vampire just take the thing and walk away, ignoring a shopkeeper’s outraged cries? Is there some justification for the Vampire’s acquisition of the item? Does it grow disinterested in the thing and discard it while still in sight of the previous owner?"
},
{
"n": 146,
"g": "first",
"t": "The Vampire has been using clothing and similar adjuncts to modify its appearance the whole time you’ve known it. Does it cover a bloodless grave pallor with cosmetics? Do straps and braces underneath its clothing force it to walk with its characteristic limp? How did you learn about this? Were you digging through the Vampire’s closet? Did you see it naked?"
},
{
"n": 147,
"g": "first",
"t": "The Vampire takes up a stance that is arbitrary and not based on facts or logic. It will build up a set of arguments and thought-terminating cliches that it uses to attack you for not falling in line with its thinking. What made the Vampire dedicate itself to this demonstrably incorrect concept? Did the Vampire once make a small mistake and is now attempting to rewrite the world to prove itself right? Was it convinced by political demagoguery? Did some childhood bias suddenly rise to the surface?"
},
{
"n": 148,
"g": "first",
"t": "The Vampire is working on a gravestone or tomb or other way to mark its final resting place. Is it producing precise technical drawings using techniques a century old? Is it hammering away at stone it quarried from a nearby wilderness? Does it repurpose existing monuments, removing the epitaphs and replacing them with paeans to its own greatness? Does the Vampire expect to soon go to its eternal rest?"
},
{
"n": 149,
"g": "first",
"t": "The Vampire misunderstands some word or concept. Does it subscribe to an outdated usage of the language? Can its mind not grasp a concept that has become foreign to it? Does it reverse the usage of the word in a way that causes problems?"
},
{
"n": 150,
"g": "first",
"t": "The Vampire accidentally displays unsavory knowledge. Does a slip of the tongue reveal it has a knowledge of torture practices? Does it make an aside about the differing tastes of human organs? Did it know a truly evil historical figure?"
},
{
"n": 151,
"g": "first",
"t": "The Vampire Tells a Story about a dream it had. Does it give you deep insight into the Vampire’s psyche? Is it embarrassing and overlong, as shared dreams often are?"
},
{
"n": 152,
"g": "first",
"t": "The Vampire finds a regular, everyday skill incomprehensible, but it avoids the need of the skill so deftly that you never-before noticed."
},
{
"n": 153,
"g": "first",
"t": "You find a photo or other record related to an early Life Experience from long before you met the Vampire. The Vampire (or a Relationship who had no business being there) is present in it, looking identical to how they look today."
},
{
"n": 154,
"g": "first",
"t": "The Vampire scratches graffiti into brickwork, or paints abstract signs onto clean white walls, or in some other way communicates a repeating set of images or words in public places using transgressive means. What is it trying to say? What motifs develop? Does it realize it is doing this or do its hands crawl and gouge when its attention is distracted?"
},
{
"n": 155,
"g": "first",
"t": "The Vampire whispers something to a person strange to you. They hurry home, pack their bags, and leave for parts unknown. If you dig deeper, Create a Relationship you might never see again."
},
{
"n": 156,
"g": "first",
"t": "You have problems facing you. The Vampire Tells a Story that seems to be its attempt to offer insight or advice. Does the Vampire reveal secret knowledge about your situation? Or does it reveal ignorance? Can you see yourself in the story?"
},
{
"n": 157,
"g": "first",
"t": "The Vampire has a job. It shows up at a specific place, engages in some sort of labor, then leaves. This repeats on a reasonably regular basis. Does the Vampire get some benefit from this beyond financial remuneration? Does it seem to enjoy the work? Does it answer to a superior? Create a Relationship if necessary."
},
{
"n": 158,
"g": "first",
"t": "The Vampire is disguised as a Relationship. What on earth is this about? Who is the Vampire trying to fool? You? Another Relationship? No one at all? Does the Vampire know you are watching it? Does it know you have pierced its disguise? What did the Vampire get so wrong about the disguise that it makes you doubt its understanding of humanity? What does the Vampire get eerily right?"
},
{
"n": 159,
"g": "first",
"t": "You are absolutely sure of something about which the Vampire insists you are wrong. It will not budge an inch and the introduction of evidence makes it worse. Does the Vampire really care about this or is it exerting dominance over you? Add two Skulls if you don’t give in."
},
{
"n": 160,
"g": "first",
"t": "A Relationship has learned too much. They know what you, the Vampire, or the pair of you are up to. They know what you’ve done. Do they regard you with wide-eyed horror? Disappointment? Are you confronted? Blackmailed? Give that Relationship eight Skulls. You may, if appropriate, Check the Coffin for that Relationship as you try to murder them yourself."
},
{
"n": 161,
"g": "first",
"t": "You were with the Vampire and suddenly you’re not. Hours have passed for which you have no memory. Do you find yourself in a dangerous situation? At home, safe at your kitchen table? Over the next few Prompts, learn what you did in those lost hours."
},
{
"n": 162,
"g": "first",
"t": "The Vampire has multiple homes, lairs, boltholes, and similar properties which you are not supposed to know about. What do they all have in common? Which location has a function that sets it apart from the others?"
},
{
"n": 163,
"g": "first",
"t": "The Vampire has the quality of parfum de jeunesse, the “perfume of youth.” What causes this vitality to ebb and flow?"
},
{
"n": 164,
"g": "first",
"t": "The Vampire is expert in some field of study or practice. It keeps this knowledge secret from you and, possibly, from itself. How do you learn of the Vampire’s expertise? How does the Vampire sabotage itself through the application of this knowledge?"
},
{
"n": 165,
"g": "first",
"t": "The Vampire has an odd way of marking or experiencing time. Does it spend the daylight hours counting dried peas, moving them from one pot to another one pea at a time? Is it unable to comprehend time as numbers on a clock? Does it pause mid-sentence, some chance combination of phonemes recalling to it the tremendous burden of centuries?"
},
{
"n": 166,
"g": "first",
"t": "The Vampire says it is taking you to a specific place for an interesting reason, then takes you to some other place entirely."
},
{
"n": 167,
"g": "first",
"t": "The Vampire has set up a trap, hidden cameras, or some other such thing in a communal or public space. Is it obvious and poorly realized? Are things so well concealed that you become suspicious about the Vampire doing this in the places you frequent? What innocent is caught?"
},
{
"n": 168,
"g": "first",
"t": "You make a new friend! They are from outside your usual social circles and seem very normal and nice. What do the two of you do together when you meet up? What interest do you share? Create a Relationship. Give the Relationship three Skulls if the Vampire is the jealous type."
},
{
"n": 169,
"g": "first",
"t": "In the Vampire you can see a trace of a beloved Relationship– some noble characteristic, habit, or set of values. Will a small part of the Relationship live on forever through the Vampire? Is this an affectation consciously adopted by the Vampire to endear you to it?"
},
{
"n": 170,
"g": "first",
"t": "The Vampire has arranged or refined a system that keeps it fed with little risk."
},
{
"n": 171,
"g": "first",
"t": "The Vampire apologizes or demands an apology for an imagined insult."
},
{
"n": 172,
"g": "first",
"t": "You and the Vampire exchange tokens. These are, or will become, meaningful. Do the two of each lose an eye in an alley knife fight? Do you gift each other charms from your charm bracelets? Do you drink each other’s blood?"
},
{
"n": 173,
"g": "second",
"t": "You are badly hurt. This will affect you for the rest of the game."
},
{
"n": 174,
"g": "second",
"t": "Blood-whispered wisdom changes how you experience the world. You are growing more intuitive, less concerned about knowledge; your body is more at ease in the world. You suspect this new way of being is related to the Vampire’s bite; if the Vampire has not yet bitten you, then you come to suspect it actually has."
},
{
"n": 175,
"g": "second",
"t": "You have caught a disease or developed a condition from exposure to the Vampire."
},
{
"n": 176,
"g": "second",
"t": "Echo an earlier event in the narrative. It plays out again with different actors at a much smaller or larger scale. Seek to repeat it one more time before the end of the game."
},
{
"n": 177,
"g": "second",
"t": "The Vampire receives mysterious gifts, regular amounts of money, or some other benefit from an anonymous source. The Vampire does not know who is sending things, but this has been going on for as long as it can remember."
},
{
"n": 178,
"g": "second",
"t": "You remark to the Vampire that all the nature you can see has been changed by work or presence of humankind, intentionally or not. The Vampire nods and says that humans themselves have been changed by a thousand generations as fodder for vampires. In fact, the only truly natural creatures are the most ancient vampires. Would you care to meet one?"
},
{
"n": 179,
"g": "second",
"t": "The Vampire removes part of its face or body. It was wearing a wig, prosthetic, etc. You had no idea."
},
{
"n": 180,
"g": "second",
"t": "The Vampire has made a puppet or life-sized likeness of you, a Relation, or some person unknown. Is it kept secret? Paraded around in public? Is it treated like a loved one?"
},
{
"n": 181,
"g": "second",
"t": "An old foe of the Vampire has come to surrender. Their existence has not been easy–their body is scarred and maimed, their spirit broken. They are battle-weary and ready for the end."
},
{
"n": 182,
"g": "second",
"t": "There is a slow accumulation of people with an interest in the Vampire or its crimes. Plainclothesmen peer over newspapers, gangsters lean on street corners, a masked figure in a basement strops a razor. Are they working together against the Vampire? What is going to bring this to a head?"
},
{
"n": 183,
"g": "second",
"t": "The Vampire seems to see and react to an invisible world. Occasionally, it takes a detour around some unseen barrier, tips its hat to an unseen person, or tracks unseen things with its eyes while otherwise occupied in conversation. The Vampire has devised a language of its own. What values are implicit in the structure of the language? What things or concepts lack words?"
},
{
"n": 184,
"g": "second",
"t": "The Vampire pledges to protect you, now and forever."
},
{
"n": 185,
"g": "second",
"t": "The Vampire is involved in a conflict which leaves it with an unhealing wound. Is it maimed and needs assistance? Does it boldly soldier on, refusing aid?"
},
{
"n": 186,
"g": "second",
"t": "You pretend to be the Vampire. Are you doing so for personal gratification? Are you signing documents as it or appearing for it in court?"
},
{
"n": 187,
"g": "second",
"t": "The Vampire is using your credit card or otherwise incurring debts and causing problems in your name."
},
{
"n": 188,
"g": "second",
"t": "Something is making the Vampire ill."
},
{
"n": 189,
"g": "second",
"t": "The Vampire releases a statement to the press, places a newspaper ad, or otherwise intentionally reveals in public that it is a vampire."
},
{
"n": 190,
"g": "second",
"t": "A dynamic with the Vampire reverses. If you were lovers, you are now enemies; if you were rivals, you now cooperate."
},
{
"n": 191,
"g": "second",
"t": "The Vampire puts a mask, or one of a selection of masks, over its victims’ faces before feeding. Do these masks represent specific people or ideas? Does the Vampire have one-sided conversations with its masked victim before feeding?"
},
{
"n": 192,
"g": "second",
"t": "The Vampire is no longer able to acquire its own sustenance. Without you, it will perish. Bring it a victim every two Prompts or Check the Coffin to survive feeding it your own blood."
},
{
"n": 193,
"g": "second",
"t": "The Vampire can traverse the roads of the dead. Where does it go? Why does it bring you?"
},
{
"n": 194,
"g": "second",
"t": "The Vampire has been practicing some sort of commercialized spiritual or social practice that clearly lacks efficaciousness. The Vampire knows it doesn’t work. Is it too embarrassed to quit? Does it pressure you to join in?"
},
{
"n": 195,
"g": "second",
"t": "You and the Vampire come to a lonely crossroads. It seems reluctant to leave."
},
{
"n": 196,
"g": "second",
"t": "You or the Vampire or a Relationship have the capabilities of the body impaired in some way. Has a degenerative nerve disease confined someone to a wheelchair? Did the Vampire commit a crime so wicked it lost its vision? This condition is considered permanent and will draw significant attention if it is cured through supernatural means."
},
{
"n": 197,
"g": "second",
"t": "Some habit or eccentricity of the Vampire has a grim origin. How did you learn it?"
},
{
"n": 198,
"g": "second",
"t": "The Vampire’s voice comes not from its mouth, but from the cheap tin brooch pinned to its wimple; or it clicks a prayer bead for every word it speaks; or it can only use words that it has written in the tattered notebook it keeps in its breast pocket."
},
{
"n": 199,
"g": "second",
"t": "It is revealed that a Relationship has been replaced with a clockwork double, a shapeshifting alien, or other duplicate."
},
{
"n": 200,
"g": "second",
"t": "The Vampire can become a bat or rat or other small thing. It rides within your clothing, concealed from the daylight."
},
{
"n": 201,
"g": "second",
"t": "A vampire refugee arrives, chased from a nearby region. Create a Supernatural Relationship."
},
{
"n": 202,
"g": "second",
"t": "The Vampire has a direct interest in its descendants and relations, working for or against their interests."
},
{
"n": 203,
"g": "second",
"t": "In some way, the Vampire exists in two places at one. While its body hunts and feeds, does the gentle part of its mind detach and wander the galleries of a museum, attempting to lose itself in canvas and color? Or do two minds exist in contention within the Vampire? Do you know both?"
},
{
"n": 204,
"g": "second",
"t": "You learn of another vampire, and it is in dire straits. Who is holding it prisoner? How is it being exploited? Is the heresiarch of a rogue Catholic sect using it for experiments in transubstantiation? Is an ambitious daimyo trying to create a path to godhood? Why is your Vampire so uninterested in the suffering of its kith? Does this give you ideas about how to profit from your relationship with your own Vampire?"
},
{
"n": 205,
"g": "second",
"t": "The Vampire or a Relationship exhibits the gift of prophecy. Why do they stammer and look upset when they speak with you? Are their predictions so eerily accurate that they’ve attracted the attention of profiteers or the local media?"
},
{
"n": 206,
"g": "second",
"t": "The Vampire sets itself up as a medium, channeling the spirits of the dead so it can profit from the gullibility of the living. It has a dedicated room tricked out with spirit horns, concealed panels, and phosphorescent masks. Are these paraphernalia used to cover up that it really can communicate with spirits from beyond? Create a very wealthy Relationship who has recently lost a loved one."
},
{
"n": 207,
"g": "second",
"t": "Not one vampire shows up but a whole gang, or a kabukimono, or company of freebooters. Are they bent on wanton destruction and blood drinking? Are they organizing a mutual aid society for others like themselves? Are they recruiting? Hunting down vampires that victimize humans? Are they here to stay, or will they move on when the time is right?"
},
{
"n": 208,
"g": "second",
"t": "The Vampire is hunted by the authorities. Is there an arrest warrant out for it? Is it on the most-wanted posters hung up at the post office? Is a secret government agency closing in on it?"
},
{
"n": 209,
"g": "second",
"t": "The Vampire can give testimony that will exonerate you or a Relationship. It refuses."
},
{
"n": 210,
"g": "second",
"t": "The Vampire has been rendered helpless. Is it filmy-eyed and stunned, bloated with blood? Has someone trapped it, tied it up, or placed a heavy rock atop it? Is the Vampire trapped in the tiny patch of shade underneath a parked autobus? Is this a common occurrence? What makes it difficult for you to either help with or take advantage of the Vampire’s situation?"
},
{
"n": 211,
"g": "second",
"t": "The Vampire holds salons, participates in public debate at the Areopagus, or in some other way participates in the intellectual or social fabric of your community. How is this public face of the Vampire different from the Vampire you know?"
},
{
"n": 212,
"g": "second",
"t": "The Vampire buds or creates or manifests a homunculi or doppelganger or unbound shadow or other lesser version of itself. Is this thing a pest? An advisor? A pet? Is it bent on the Vampire’s destruction, even while the Vampire pampers it?"
},
{
"n": 213,
"g": "second",
"t": "The Vampire knows something very important. Without a doubt, the Vampire is right about this and, if the truth were made known, the historical record would be reordered and the world would make more sense. What does the Vampire know? What great person can it exonerate or damn? What great wrong or mystery can it shed light upon? Why won’t it allow you to share the proof it has shown you? Or, is this so important that you must ensure the Vampire’s silence?"
},
{
"n": 214,
"g": "second",
"t": "You run through the dark forest on four powerful limbs, hungry for the moon; you and your pack howl and hunt. You fly through the clouds, the Vampire beside you, spiraling in the night. You release your grip and drop into the mist-filled valley, laughing. The Vampire gives you primal, thrilling experiences that pull you out of yourself."
},
{
"n": 215,
"g": "second",
"t": "The Vampire tells you how it came to be what it is. Was it infected by the bite of another? Did it commit a peccatum originale and draw down the wrath of God?"
},
{
"n": 216,
"g": "second",
"t": "The Vampire’s lair is special. Is it a decaying whiskey baron mansion built over a mostly forgotten cave network? Was it the site of some historical event or grisly murders? Did the Vampire buy a decommissioned missile command bunker, museum, or out-of-date research complex? Is every interior surface coated in aluminum paint?"
},
{
"n": 217,
"g": "second",
"t": "The Vampire has one place where it is completely in control. Is this a dismal basement full of books, so infused with the Vampire’s aura that visitors are overwhelmed? Does the Vampire hold the ear of the queen and, through her, determine the fate of all who are presented at the royal court?"
},
{
"n": 218,
"g": "second",
"t": "The Vampire’s erudition is, in some way, false or forced or faked. Does it simply make the right sounds, simulating its knowledge on any particular subject? Does it tap some inner well of memory that it can share but which isn’t internalized into its cognitive processes? Can it open its mouth and let the soul of a captive ghost speak for it?"
},
{
"n": 219,
"g": "second",
"t": "The Vampire is attempting to change social norms in your community through educational means, social pressure, or methods more sinister. What does the Vampire want changed and how will it benefit? Create a Mundane Relationship who is a community leader; they have either been suborned by the Vampire or are outraged at what it is trying to accomplish."
},
{
"n": 220,
"g": "second",
"t": "An undying part of the Vampire is kept as a relic by a church, maintained as a specimen in a research facility, is eternally fed upon by necrophages, or is held as collateral by some supernatural usurer. The Vampire wants it back. Why now? What steps have the holders taken to protect their treasure? Who is indirectly dependent on the Vampire part being kept safe by these people, and how will they suffer if it is taken away?"
},
{
"n": 221,
"g": "second",
"t": "The Vampire bears a tattered logbook, a photo album, or some other record that will Tell A Story to the reader. The Vampire doesn’t seem to be present in the document as either creator or subject, but it thinks it was there and fits an imagined version of itself into the gaps in the record."
},
{
"n": 222,
"g": "second",
"t": "The Vampire’s life is mobile in some way. Does it push a costermonger’s wagon through all parts of the city? Does it live in a camper van or stay in a different hotel each day? Does it keep three different passports on its person at all times?"
},
{
"n": 223,
"g": "second",
"t": "The Vampire has a personal language or code or notation system that it uses to record information. Do the elaborate abstract embroideries decorating its vest make up a litany of the Vampire’s grievances against emperors long dead? Does it hum nonsense tunes, each unique to a different sort of task? Do you recognize the Vampire’s doodle language in the exposed diamond broaching covering the walls of a Roman ruin? Is the fringe of the Vampire’s shawl densely knotted like Incan khipu?"
},
{
"n": 224,
"g": "second",
"t": "The Vampire signals unknown persons through subtle means. A varying arrangement of cuff links and stud buttons, or handkerchiefs varying in color and position, or an orange on each window ledge today but not yesterday or tomorrow. Who might the Vampire be signaling? Are you reading too much into this?"
},
{
"n": 225,
"g": "second",
"t": "The bite of the Vampire changes people in a peculiar, almost practical way. Do the puncture holes the Vampire leaves in its victims turn into moles, making for easy identification later? Do the bitten now desire to wander in dark places, alone and unarmed? Do their blood types change to O negative?"
},
{
"n": 226,
"g": "second",
"t": "The Vampire is susceptible to modern forms of manipulative communication. It always believes the claims made by advertisers, or is easily tricked by the emotional arguments of political pundits. Is it naive? Ignorant? Have changes to its brain chemistry addled it? Why is it vulnerable to speech delivered in this particular way?"
},
{
"n": 227,
"g": "second",
"t": "The Vampire said a word and you acted. You didn’t choose to act, you didn’t necessarily want to act, but you did. Did the Vampire give you a subliminal command? What did it make you do? Could it have implanted other hypnotic triggers in you? Looking back, are there previous choices you’ve made that make more sense if the Vampire forced your unconscious to make them?"
},
{
"n": 228,
"g": "second",
"t": "The Vampire is excellent at drawing in and holding people’s attention in a new communication format or social space. Has it been writing and printing a periodical series about the secret nightlife of Victorian London? Does it speak for hours to anonymous people watching it through the internet? Does it preach doom on a street corner or dance stiffly in a New Wave music club? Create a Relationship who admires the Vampire’s performances and will do anything to get its attention."
},
{
"n": 229,
"g": "second",
"t": "The Vampire requests you perform a task for it. It emphasizes that you may refuse. The task is not difficult, and you can perform it any way you like. Afterwards, the Vampire will compliment you on a job well done."
},
{
"n": 230,
"g": "second",
"t": "The Vampire has a code it follows but never attempts to explain. You can infer the code, however, by the choices the Vampire makes. Begin a New Arc that doesn’t contain Experiences, but which collects clues about the tenets that guide the Vampire. Add to it whenever appropriate."
},
{
"n": 231,
"g": "second",
"t": "The Vampire extracts a secret from you: a password, a confession you’d pledged to never divulge, a secret process. Were you tricked? Threatened? Wheedled into submission?"
},
{
"n": 232,
"g": "second",
"t": "The Vampire wonders how you know the real from the imaginary. How can you trust your senses? Do you ever doubt your powers of ratiocination? What do you do when you are presented with concepts for which you have no mental model, no language?"
},
{
"n": 233,
"g": "second",
"t": "The Vampire reveals that a Relationship has been doing loathsome things in secret. It stirs up outrage–everyone knows, and everyone acts against the Relationship. In three Prompts, you will find out that the Vampire was intentionally lying."
},
{
"n": 234,
"g": "second",
"t": "The stars are right. Right in the sense that Venus is retrograde in the ninth house. The Vampire seems to be letting astronomy or some other thoroughly debunked pseudoscience guide it in making a very important decision. If appropriate, Create a Mundane Relationship who is turning the Vampire’s superstition to their own profit and has no idea how close they are to death incarnate. Begin a New Arc with the Vampire confidently committing to a very bad plan of action at the behest of a small-time con man."
},
{
"n": 235,
"g": "second",
"t": "The Vampire was tasked with arranging a marriage between you or a Relationship and some far-off third party. It found itself unwilling to properly represent its principal–perhaps because it fell in love with the unknowing fiancé, or because its patron was too horrible to bring into the world. Soon the farce will come to a head, as the patron of the Vampire has announced its arrival."
},
{
"n": 236,
"g": "second",
"t": "The Vampire murders a Relationship. It does so in a calculated manner. It came prepared with all the tools it needed for the killing, the cleaning up, and the disposal of the body. You watched it all happen. Were you an assistant to the deed? Were you hiding in a closet, afraid to reveal yourself? Were you watching through binoculars, unwilling to interfere?"
},
{
"n": 237,
"g": "second",
"t": "You or a loved one, perhaps even the Vampire itself, are intentionally placed in peril or misery by the Vampire. It blinds someone with a spell, it sets a devilish hound chasing you in the woods, you are bleeding to death in a damp basement. This is a test. The Vampire has taught you things, directly or indirectly—or at least it thought it has. Apply your knowledge and be saved, or if the Vampire is amiss in its judgment of you, Check the Coffin— if you “survive” the roll, the Vampire lets things play out and you perish or are badly hurt. If you “die” during the Check the Coffin roll, the Vampire steps in and saves you; it understands that you just weren’t ready."
},
{
"n": 238,
"g": "second",
"t": "The Vampire is apparently killed and then examined by a medical professional. You know the Vampire is still alive in its way, and that you must recover it from a hospital or morgue."
},
{
"n": 239,
"g": "second",
"t": "What did the Vampire abandon to be here with you? A responsibility? A search? How did you learn about it? Create a relevant Relationship."
},
{
"n": 240,
"g": "second",
"t": "You realize an earlier Experience was a dream and didn’t happen the way you thought."
},
{
"n": 241,
"g": "second",
"t": "The Vampire entrusts you with a message that it wants delivered. Who is the recipient? Is the message to be delivered immediately or at some future date? What unusual instructions are you given? Are you given a sealed envelope, told to commit something to memory, or is the message inscribed on your body? Why do you break the Vampire’s trust and read the message? Create a Relationship who receives this message, if appropriate."
},
{
"n": 242,
"g": "second",
"t": "The Vampire’s values around truth, beauty, and justice are changing. Is it being influenced by you, your Relationships, and the experiences it has had since it met you? Is it becoming more human? More trusting? What negative thing has it learned from you?"
},
{
"n": 243,
"g": "second",
"t": "The Vampire’s mind and its body are not in perfect unison. The Vampire can see and touch contemporary materials and devices, but unless the Vampire is paying close attention, it is almost as if those things become invisible to it. A cell phone is swept off the table by a dramatic gesture, the Vampire wanders in front of a speeding car, it cannot stand upright in the swaying Pullman. It’s as if the Vampire’s sense of proprioception can only take into account things from when it was still a living being."
},
{
"n": 244,
"g": "second",
"t": "The Vampire’s body bears the marks of execution. Do its eyes show traces of the terrible experience?"
},
{
"n": 245,
"g": "second",
"t": "The Vampire wants you to make a pledge, promise, or pact. Who is on the other side of this arrangement? The Vampire? A Relationship? Some unknown party? Is there a contract to be signed, a blood oath to be sworn, or does it only take a handshake? Do you even know what it is you’ve agreed to?"
},
{
"n": 246,
"g": "second",
"t": "The Vampire has joined a club or social circle from which you are excluded. Which Relationship invited it in? Does the Vampire seem to enjoy the association for what it is, or is there an ulterior motive? When does the Vampire snub you in public as it follows the precepts of the in-group? Does it apologize after? Create a Relationship related to this new circle of associates."
},
{
"n": 247,
"g": "second",
"t": "The Vampire should not be in this particular place, yet here it is. Has it come to feed on you? To save you from unperceived danger? Does it slide through shadows or burst through a window? What repercussions will befall you or the Vampire for its trespass in this special place?"
},
{
"n": 248,
"g": "second",
"t": "The Vampire has a job or responsibilities beyond the ken of mortal man. Does it shepherd the dead from our world to the next? Does it sing to Polaris each night, ensuring the dread star stays sleeping? Is it the patient herald of a god not yet born? Is it a biological machine built by Atlanteans to prey on alien doppelgangers? How does the Vampire involve you in its work? What happens when the Vampire slacks off? Create a Relationship if appropriate."
},
{
"n": 249,
"g": "second",
"t": "The Vampire often tries to play-act with you or a Relationship or seemingly random people at random times. Is it taking on traditional theater roles, like a Commedia dell’arte pantalone? Does it speak like a child or hop about like an energetic crone? Is it adopting the persona of a famous film character? Is this really uncomfortable for everyone who witnesses it? Which Relationship “gets it” and plays along?"
},
{
"n": 250,
"g": "second",
"t": "You must intercede between the Vampire and some authority figure. Do you feel more like an interpreter or a boxing referee? Do you need to pretend to be the Vampire to sign documents or be present in a legal hearing? Are you protecting the Vampire from authority or vice versa? How does the Vampire show its gratitude for your help? How are you harassed by the authority figure for interfering?"
},
{
"n": 251,
"g": "second",
"t": "Some dramatic change has happened to the Vampire’s main residence. Did arsonists burn down part of the abandoned shopping mall? Was the entrance to its underground hideaway bulldozed by unknowing bureaucrats? Was the old mansion carried away by a flood? The Vampire will keep using the space even though the structure and conditions of its use have changed significantly."
},
{
"n": 252,
"g": "second",
"t": "A project of the Vampire’s is progressing quickly. Is it a project, unknown to you, of which you can only see the surface elements? Has some previous event evolved into some bigger scheme? Is a Relationship an unknowing pawn or an active participant in the scheming? Give that Relationship two Skulls."
},
{
"n": 253,
"g": "second",
"t": "The Vampire makes you popular. What Herculean labors did the Vampire perform to accomplish this? Who did it hurt? Did it put you at the top of the wrong social hierarchy? What was your first blunder in this new social strata? What benefit do you most appreciate?"
},
{
"n": 254,
"g": "second",
"t": "A person visiting the Vampire fails to maintain their incognito. Is it an astronaut? A famous musician? The Pope? Are they consulting with the Vampire? Begging favors? Paying obeisance? Have they come to threaten it? What trouble develops when a Relationship recognizes the visitor? Create an Unusual Relationship who has more important things to do than hang around with you."
},
{
"n": 255,
"g": "second",
"t": "The Vampire is being blackmailed over some perfectly mundane transgression of law or social mores. What are the extortionist’s demands? Why does the Vampire allow this to continue? Is the blackmailer a Relationship? Is it you? If necessary, create a Relationship entry for the blackmailer."
},
{
"n": 256,
"g": "second",
"t": "The Vampire has organized a cell of people to work toward a mysterious purpose. Are you part of it? Is it a Relationship? Is the Vampire part of another cell higher up the ladder?"
},
{
"n": 257,
"g": "second",
"t": "There are many ways to break a promise, and the Vampire excels at all of them. This time, however, the Vampire is not at fault. Why was a promise made? How do you learn the promise is broken? Does its vampire nature cause it to suffer for breaking its word?"
},
{
"n": 258,
"g": "second",
"t": "The Vampire embraces then dethrones a social mover within local society, making itself the biggest fish in a tiny pond. It now sits at the center of a web of sycophants and somewhat useful hangers-on who are eager to please it but also undependable. Why did the Vampire involve itself with this group? What does it seek to gain? If appropriate, Create a revenge-driven Mundane Relationship who had built a social in-group through malicious gossip and then lost control to someone even more cruel and manipulative."
},
{
"n": 259,
"g": "second",
"t": "The Vampire has been stealing your identity. Has it been copying paperwork and preparing to trick the authorities? Is it masquerading as you in public by wearing your clothes, adopting your posture, and visiting your haunts?"
},
{
"n": 260,
"g": "second",
"t": "Under certain conditions, the Vampire becomes a channel for something else–some other intelligence or manifestation of being. When the full moon is at its zenith, does the Vampire vomit worms whose bodies writhe into Sanskrit prophecies of hope and redemption? Has the Vampire’s reflection been replaced by a vision of a Christian saint who mouths promises of torment? When the Vampire attempts to write, can it only produce what seem to be the diary entries of a Victorian-era ingénue?"
},
{
"n": 261,
"g": "second",
"t": "The Vampire’s body is permanently changed while you watch. This mark is something that will identify it as unhuman, as supernatural, as different. Is this the result of an act of violence or suffering or transgression? Will the Vampire bleed eternally from the dagger wound through its heart? Is one arm charred down to bone by the sun, yet still functional? Has the Vampire’s bloated with corpse gas after speaking the true name of God in a failed attempt at redemption? Has some peculiar blood caused it to grow a comic-opera devil’s tail? Is the Vampire ashamed? Exultant? Completely unaware of the change?"
},
{
"n": 262,
"g": "second",
"t": "You pretend to be the Vampire. What does this mean? Are you framing it for a crime? Frightening some enemy? Committing fraud? Do you take pleasure in donning the robes of your better, basking in the illusion of confidence and power?"
},
{
"n": 263,
"g": "second",
"t": "A Relationship is dead, and you suspect the Vampire. Did the Vampire feed on this person? Has it removed a threat to itself? A threat to you? What makes you doubt the Vampire’s guilt?"
},
{
"n": 264,
"g": "second",
"t": "The Vampire has some formal certification or license that bespeaks a former life. Did it once practice medicine? Can it pilot a plane? Why did it get certified as an undersea welder? Is the paperwork out of date? Whose name appears on the card? What caused the Vampire to reveal these vestigial skills?"
},
{
"n": 265,
"g": "second",
"t": "What records does the Vampire preserve? You can’t make any connection between the Vampire and these records, no matter how tenuous, so why does it keep them? Why does the Vampire refuse to transfer the old paperwork into a more contemporary and easy to access format? Where are these records stored?"
},
{
"n": 266,
"g": "second",
"t": "The Vampire changes identities every few decades, arranging things so that property and titles flow from its old identity to the new one. What does the Vampire tell you about this system it has arranged? How does it want to involve you in the process? You have an opportunity to appropriate a great deal of the Vampire’s wealth—will you do so? Are you aware of recent bureaucratic safeguards in place that will upset the Vampire’s next identity swap?"
},
{
"n": 267,
"g": "second",
"t": "The Vampire’s position in an increasingly monitored and bureaucratic society is tenuous, and something has gone wrong. It has lost control of its financial resources, is sought by police for fraud, or something worse. Create an Unusual Relationship who represents the hand of authority."
},
{
"n": 268,
"g": "second",
"t": "The Vampire is accompanied by an insistent and possibly sinister interlocutor who presses it with difficult questions and persuasive argumentation regarding wicked deeds of the past, present, and future. Has this being always been there, and you are only now becoming aware of their presence? Do they manifest whenever the Vampire has a moment for reflection– joining the Vampire on the streetcar or appearing in a shop window reflection? Does it change forms as needed? Is it a person? Is it a mythological figure like Balaam’s ass? Begin a New Arc describing the first time this being addressed you directly."
},
{
"n": 269,
"g": "second",
"t": "The Vampire seeks to reclaim something it lost control of long ago–vast estates, a wedding ring, a royal title, a scepter that once belonged to a pharaoh. This thing was not truly lost, but bequeathed to another when the Vampire’s mortal self was declared dead; now it is in the hands of one of the Vampire’s direct descendants. Create a Mundane Relationship."
},
{
"n": 270,
"g": "second",
"t": "The Vampire has taken a teaching job at a local university. Is its knowledge of the subject authentic and deep, or merely a surface veneer? What facilities, records, or other resources does it gain access to through the school? How did you help it get this job? Is it teaching at a formal institution or in a nontraditional space like a union hall, church, or skillshare cooperative?"
},
{
"n": 271,
"g": "second",
"t": "The Vampire has been communicating with someone about you. Do you know who? How did you learn the Vampire was doing this? Do you have some idea of what is being said? Has this been going on for a long time? If so, does this realization help you understand the import of some mysterious earlier event?"
},
{
"n": 272,
"g": "second",
"t": "The Vampire proposes something that will be unpleasant for you in the short term and probably just as bad in the long run. It thoughtfully lays out a series of steps it will take to mitigate the negative impacts of this commitment. The Vampire is thorough in its presentation of the proposal, and it is clear that it has considered every possible aspect. It assures you that it will bear you no ill will if you opt to not participate. Is this a social, spiritual, or physical change? Would you become something other than human? Which Relationship will volunteer in your place, should you refuse?"
},
{
"n": 273,
"g": "second",
"t": "The Vampire is the center of a web of informants, reporters, spies, and criminals. Very little escapes its notice. How does it retain control of this network? What does it gain? What Relationship gets pulled in?"
},
{
"n": 274,
"g": "second",
"t": "The Vampire is using local police, criminals, government bureaucrats, or similar agents to harass a small social group. Their meetings are broken up and individuals are injured or even disappeared. The Vampire doesn’t seem to gain any direct benefit, so why is it doing this? Create a Relationship who hates these people as much as the Vampire seems to."
},
{
"n": 275,
"g": "second",
"t": "You, the Vampire, or the pair of you are experiencing stress. Do you bicker and fight, or try to help one another? Does the Vampire teach you a trick to steady the mind? Are you forced to retreat from the Vampire, fearing it will harm you?"
},
{
"n": 276,
"g": "second",
"t": "The Vampire has plagiarized something. The offense is obvious, yet the Vampire seems utterly confident in the presentation of the work as its own. Does it even know that it has copied the work of another? Has its personality changed to better fit the thing it claims to have made? Why won’t you confront the Vampire about this? What happens when the plagiarized material is presented publicly?"
},
{
"n": 277,
"g": "second",
"t": "The Vampire has hundreds of rolls of undeveloped camera film, hard drives full of images, or piles of sketchbooks heaped up around its quarters. What mundane thing does the Vampire record again and again? What subject occasionally interrupts this stream of similar images? If the Vampire photographs subjects outdoors at night, does it have an elaborate camera and lighting set up or does it stand still as a statue, holding the camera during long exposures."
},
{
"n": 278,
"g": "second",
"t": "You resist the Vampire attempting to hold you to a seemingly arbitrary moral standard. Are you forbidden music, or gambling, or sex? Does it insist that you attend church, walk nude in nature, or contemplate certain texts? How is the Vampire being hypocritical? Why is the Vampire so confident about all of this? Will some terrible event prove that the Vampire was entirely correct in insisting on these strictures?"
},
{
"n": 279,
"g": "second",
"t": "The Vampire seems lazy. Is it bloated with blood and lacking the motivation to leave your couch? Has it traded a mischievous liveliness for an addiction to contemporary media? Is it lazy? How does this begin to affect your own life?"
},
{
"n": 280,
"g": "second",
"t": "Where did you get that? You probably shouldn’t have it... Hand it over. No? Okay, then... This will go badly. The Vampire shows up with something overpowered and outsized for the problem at hand. An M60 machine gun, a small army of bandits, a hungry band of corporate lawyers who should not be seeing any of this. The Vampire has no way to control or compel the loyalty of its tool."
},
{
"n": 281,
"g": "second",
"t": "The Vampire is studying some academic subject. It might be attending an educational institution to formally pursue a degree, bringing books home from various libraries, or taking copious notes while conversing with experts in the field. Why won’t the Vampire share its motivation? Does it press you into service as an assistant? Has it been associating with other students and enthusiasts in the field? Create a relevant Relationship."
},
{
"n": 282,
"g": "second",
"t": "The Vampire is nostalgic for a problematic historical period. Does the Vampire practice the outmoded ideals of this time? Does it affect the dress of the period or wear old uniforms? Was it a participant in whatever dark deeds were done so long ago?"
},
{
"n": 283,
"g": "second",
"t": "You receive a visit by someone dead and gone. What message do they bring you? A warning? A promise? Do they shame you for letting them die? Why are you keeping this visitation a secret?"
},
{
"n": 284,
"g": "second",
"t": "You’ve been up to all sorts of things and a Relationship knows. What did they witness? What do they know, what can they prove, and what is mere surmise? What do they want from you in exchange for their silence?"
},
{
"n": 285,
"g": "second",
"t": "The Vampire regularly meets with an eclectic group of characters to pursue some specific goal. What are they up to? Are they playing musical instruments? Concocting elaborate stage plays? Plotting? Does the Vampire adopt a different persona around them? What offbeat place have they claimed for their get-togethers?"
},
{
"n": 286,
"g": "second",
"t": "The Vampire has kept a record of the people it has known, doing so in a way that is eccentric and inefficient, yet coldly logical. Does it keep a satchel of tiny ceramic likenesses, the hollow of each stuffed with crumpled-up notes and observations? Does it record its social interactions on its skin with tattoos that slowly disappear as the Vampire’s peculiar body rejects the ink particles? Does the Vampire carry a Polaroid camera everywhere it goes, collecting snapshots of everyone it speaks with? How does the Vampire change a record when a person disappears, dies, or falls into or out of favor? How is your entry different from all the others? Why does one particular Relationship not have a record at all?"
},
{
"n": 287,
"g": "second",
"t": "The Vampire must do something it has only ever observed from afar. Is it something simple and human, like setting a table for a meal or drawing a picture? Or is it a task in which the difficulty is belied by its banality, like driving a car or playing a musical instrument? Is it attempting this thing to please you? To bond with you? Do you correct it or let the errors pass by unremarked?"
},
{
"n": 288,
"g": "second",
"t": "The Vampire has spent time in some sort of restrictive, bureaucratic institution. A prison, an asylum, the military, a convent. How did you get access to records kept on the Vampire during its stay? Did the institution understand the nature of the Vampire? Has the Vampire changed identities since it was there? Did it leave the institution in good standing or did it escape? Create a Relationship when a representative of the institution comes looking for their old charge."
},
{
"n": 289,
"g": "second",
"t": "Who or what does the Vampire confide in? How do you gain access to the secrets that the Vampire shares? Who blackmails you after they caught you spying? How does your prying spoil this conduit for the Vampire’s thoughts? Do you drop the tiny living statue so it breaks into a thousand pieces? Are you caught playing the Vampire’s therapist with alcohol? Does your hand scab over where it touched the forbidden book?"
},
{
"n": 290,
"g": "second",
"t": "The Vampire needs help disposing of a body or covering up a violent crime. Did the Vampire kill this person to feed? As a crime of passion? To silence them? Is it a Relationship? If so, how does the Vampire try to conceal the corpse’s identity from you? Is this going to be a regular thing?"
},
{
"n": 291,
"g": "second",
"t": "The Vampire is asked to settle a disagreement between two parties. Does it set up a mock court with officers, evidence, and argumentation? Does the Vampire immediately give a judgment, profoundly wise and respected by all? Does the Vampire spin things so only it benefits? Which Relationship is now angry with the Vampire?"
},
{
"n": 292,
"g": "second",
"t": "Through the Vampire, you learn of a magical place—a fountain of youth, a cemetery that brings the buried back to life, a pit full of ghosts ever hungry for bones. Why is the timing of this discovery fortuitous? What pledge does the Vampire extract from you regarding this place, and how do you break it? What Relationship now wants to visit this location?"
},
{
"n": 293,
"g": "second",
"t": "You tell a small lie to the Vampire. Then you tell a bigger lie to support the first lie. And then a clever lie to cover for the lie about the first lie. And so on. The Vampire believes it all. Worse yet, it becomes more and more involved as your constructed narrative grows ever more complex and unwieldy. Create a fictitious Relationship who you made up to support these escalating falsehoods. The Vampire thinks this Relationship is real and wants to meet them. Tell A Story to generate the subject of your lie. Revisit the lie throughout the game. Take a Skull."
},
{
"n": 294,
"g": "second",
"t": "The Vampire is doing dirty, illegal jobs for someone or some group. Sabotage, thuggery and intimidation, impossible diamond heists, neighborhood pranks, occult nefariousness, intelligence gathering... It may be working for a statelevel actor, or criminals, or maybe the cranky old man who lives at the end of the lane. This doesn’t feel right. Is the Vampire being compelled against its will? Is it doing this out of boredom? Does the employer know what they’ve hired? What possible coin could buy the Vampire? Create a Relationship who gives the Vampire its orders."
},
{
"n": 295,
"g": "second",
"t": "The Vampire easily moves between the highest and lowest strata of society. When does it move or introduce people across social groups? What problem of yours is the Vampire able to solve through its diverse social connections? Who causes problems for the Vampire, resentful of its social ubiquity?"
},
{
"n": 296,
"g": "second",
"t": "The Vampire has caches seemingly everywhere. What sort of thing is it hiding away? Which emergency items leave you confused? What do you buy with the money you make by robbing the caches of valuable items? What goes horribly wrong for the Vampire due to your thievery?"
},
{
"n": 297,
"g": "second",
"t": "The Vampire seeks out and befriends the leader of a religious group. It undoubtedly has some long-term plan in mind, but right here and right now the Vampire is asking that you conform outwardly to the tenets of its new friend’s faith. Just for a while, it says, just until everything is in order. What will be particularly inconvenient or demeaning if you play along? Why doesn’t the Vampire adopt these same religious strictures? Do you start to find comfort in performing the role of a faithful adherent and edge toward becoming a true believer? Create a Mundane Relationship who is judging you."
},
{
"n": 298,
"g": "second",
"t": "The Vampire is fascinated with creating stylized vignettes using living people. Choose a scene from history, famous artworks, or great novels and arrange participants to match—now everyone hold still, hold it... Good. What next? Everyone agrees that it is fun, except when the Vampire makes things awkward. What subjects or themes does the Vampire absolutely insist on recreating? What Relation turns out to have a knack for this? Are the Vampire’s arrangements more “Victorian parlor game” or “turn of the 20th century carnival attraction posing as high culture in order to get around the local blue laws”?"
},
{
"n": 299,
"g": "second",
"t": "The Vampire has some superhuman capabilities. You’ve seen them. It can be strong and fast or turn into a cloud of gas or a wolf or dissolve into oil. Now you are miserable, bereft, or even maimed because the Vampire chose not to use these odd powers to save you from some harm. Was the Vampire unwilling to expose its unnatural abilities to some onlooker? Does it claim it chose not to interfere, but you know it was helpless at the moment it was needed?"
},
{
"n": 300,
"g": "second",
"t": "The Vampire offers advice on how to change your appearance, your social class, or something else in order to better align with what it wants you to be. Does this mean the Vampire is embarrassed to be seen with you? Does it offer advice that would affect real change or is it simply adjusting surface signifiers? Does it want you to be more aristocratic and genteel, or more like a servant?"
},
{
"n": 301,
"g": "second",
"t": "Someone has made a psychological profile for the Vampire. Was it faked by a television criminologist speculating about the psychotic killer terrorizing the city? Do you find it tucked into a binder of the Vampire’s press clippings? Did you make it yourself? What does the profile seem to get entirely wrong? What aspects of the Vampire does it help you recontextualize? What does it say about the Vampire’s relations with its close friends?"
},
{
"n": 302,
"g": "second",
"t": "The Vampire is having nightmares or the appropriate equivalent. You know you shouldn’t listen to its mumblings, but... Tell A Story and tie the collage aspects together in the most indirect, dream-logic way possible. What naughty thing were you doing near the sleeping Vampire when you first heard it dreaming? You may listen in on the Vampire’s dreams and add them to any future Prompt answer. Each time you do so, take a Skull."
},
{
"n": 303,
"g": "second",
"t": "The Vampire confuses power and privilege with competency, either in itself or another. How is the Vampire proven wrong? Did it go off the playbook it’s been following for hundreds of years, and disaster followed? Did a demagogue exhibiting an empty veneer of success sucker it into foolishness? Did the Vampire decide that, since it does a couple of things very well, it could do anything with equal success? If the Vampire enjoys power and privilege, who will suffer for its stupidity in its stead?"
},
{
"n": 304,
"g": "second",
"t": "The Vampire will speak of many things, but not this. What subject does the Vampire avoid? Use the collages to pick two or three topics and find where they overlap—this is what the Vampire avoids. It speaks around the hole with such thoroughness that the forbidden topic is sharp and obvious. Why won’t you ask the Vampire about this directly? Or, if you do, what happens? Does some Relationship share some secret knowledge that can fill in the gap? Why will you not allow the Vampire this bit of privacy?"
},
{
"n": 305,
"g": "second",
"t": "The Vampire is fascinated with representing itself in some medium. Does it hold a cellphone at arm’s length and simper for social media videos? Does it trace the outline of its hand onto the page of a diary once a day, building up a tremendous library over uncounted years? Has it been revising one self-portrait for the past century, reworking the oil painting again and again? If so, what workaround does the Vampire use if it has no reflection to ponder?"
},
{
"n": 306,
"g": "second",
"t": "The Vampire fantasizes about what it would be doing if it were a regular person again. It pictures itself in a simple life of labor, love, and rest in a society built around its needs. Does it imagine children and the things it would teach them? What does the Vampire get wrong just enough to remind you that it hasn’t been a person for a long time? What upsetting baggage does it carry from the days before it was a Vampire?"
},
{
"n": 307,
"g": "second",
"t": "A newspaper clipping leads you to believe the Vampire was involved in a significant crime or other newsworthy event. This is a contemporary crime, meaning it happened within your lifetime. You occasionally add new clippings to the collection. Do you believe the Vampire is the perpetrator? The investigator? Was it a murder victim? Start putting two and two together."
},
{
"n": 308,
"g": "second",
"t": "This isn’t going to just grow back, is it? The Vampire has been permanently injured, suffered the onset of a debilitating condition, or simply worn out in part. It needs assistance, or a mobility device, or some other social, mechanical, or magical adjunct to pursue its goals. How does the Vampire’s nature offer unusual opportunities or limitations for assisting devices? Does the Vampire coldly change its body further as it seeks to turn this to its advantage?"
},
{
"n": 309,
"g": "second",
"t": "A medical professional examines the Vampire and is shocked, to put it mildly. Did you allow this person access to the Vampire while it slept? Did a handy doctor pull the stunned Vampire free of a wrecked carriage to attend its wounds? Does this person see a miracle, an abomination, or a condition they can cure? Is the Vampire something to be studied? Vivisected?"
},
{
"n": 310,
"g": "second",
"t": "The Vampire Tells A Story about how it was once used by others as a weapon, tool, or resource."
},
{
"n": 311,
"g": "second",
"t": "The Vampire resents you. Why? Does it hate that it needs your help? Does it envy your human connections? Are you kind and gentle in a way that makes it aware of its own horrid nature? Take a Skull."
},
{
"n": 312,
"g": "second",
"t": "Enemies of the Vampire bring legal proceedings against it. This complicates and threatens its illicit activities, legal fictions, and bureaucratic workarounds."
},
{
"n": 313,
"g": "second",
"t": "The Vampire keeps a portrait of a mysterious person, or sketches them again and again, or in some other way works to keep a face safe in their memory. What did the Vampire do when you asked about them? What makes you think this person might be imaginary?"
},
{
"n": 314,
"g": "second",
"t": "What preparations has the Vampire made for its final death?"
},
{
"n": 315,
"g": "second",
"t": "The Vampire is a container for something–a concept, a force, a physical thing. The Vampire is, in turn, contained by something else. How is it bigger than its container?"
},
{
"n": 316,
"g": "second",
"t": "Some piece of the Vampire is locked away or concealed in its psyche."
},
{
"n": 317,
"g": "second",
"t": "What, or who, does the Vampire consider disposable? That which was so casually thrown away has returned. Create a Relationship or other problem."
},
{
"n": 318,
"g": "second",
"t": "The Vampire replaces all the doorknobs, or paints every window frame, or enacts some other domestic change for mysterious reasons."
},
{
"n": 319,
"g": "second",
"t": "Something important to the Vampire is destroyed by the processes of civil society. Was a lair destroyed by eminent domain? An ancient object confiscated by airport security? Its hellhound taken to the pound for not having tags?"
},
{
"n": 320,
"g": "third",
"t": "Some new technology or social practice dramatically changes the way you and the Vampire interact with each other and the world. Text messaging? Synthetic blood? An evangelical Christian theocracy? Begin a New Arc with a Betrayal in which the Vampire adapts to this change faster and better than you."
},
{
"n": 321,
"g": "third",
"t": "The world changes...mostly. You are somehow shifted into a fantasy land, ghostscape, or other strange parallel version of your world. There are counterparts for each of your Relationships and they know you, or knew a version of you that you seem to have replaced. Has the Vampire changed as well? If not, then which other Relationship is unchanged? Begin a new Arc with a Life in which you realize there is one big change about your living arrangements."
},
{
"n": 322,
"g": "third",
"t": "The Vampire wants your body. Literally. It wants to take its mind and put it in your skull. Your mind will move into its body, or so the Vampire says. Has the Vampire been discreetly preparing you for this moment? Is this a sudden and desperate fix for some disaster that has befallen the Vampire? Are you agreeable to the procedure? If not, then how does the Vampire compel you to participate? The Vampire stands poised, ready to throw the switch. Return to Normal, but from the viewpoint of the Vampire’s mind in your body, or continue play in the Vampire’s new body."
},
{
"n": 323,
"g": "third",
"t": "The Vampire created humanity in its image but has since forgotten. Did it do so that it might stalk among its prey unremarked? Was it the sole thinking being on the ancient Earth and in need of companionship? Was it cursed to feed on its children by some higher power? Begin a New Arc with a Secret showing how you learn the provenience of mankind."
},
{
"n": 324,
"g": "third",
"t": "A vampire or other character from your previous play of this or similar games arrives on the scene. Create a Relationship entry for this person. They are here because they want something. Begin a New Arc with an Experience of déjà vu upon meeting them."
},
{
"n": 325,
"g": "third",
"t": "This is it? This is what the Vampire has been working toward? A final piece clicks into place and the Vampire’s long-sought goal is revealed and... you just don’t get it. Is it an anticlimax? Did the Vampire go about some simple task in a fantastically impractical manner? Are you convinced the Vampire is mad or, worse yet, a fool? Begin a New Arc with a Strength in which your criticisms destroy the Vampire’s pride in its accomplishment. Add three Skulls."
},
{
"n": 326,
"g": "third",
"t": "The Vampire has fallen into a hole, been pinned under shifting rubble, or otherwise been trapped by fate. It cannot free itself and you avail yourself of the opportunity to get your questions answered or to otherwise press your interests. The Vampire will remain trapped here until you choose to free it or you create a Betrayal and learn that the Vampire was able to free itself at any time."
},
{
"n": 327,
"g": "third",
"t": "The Vampire has gone into hiding. It doesn’t trust you or anyone else. How do you communicate with it?"
},
{
"n": 328,
"g": "third",
"t": "The Vampire must be kept in a continuously regenerating state or it will become or do something awful."
},
{
"n": 329,
"g": "third",
"t": "Sudden explosions of violence occur around the vampire. They will be a timer used to determine when it moves on. Create a New Arc beginning with the first violent act. When two more violent events are added to this Arc, the Vampire leaves and you will Return to Normal."
},
{
"n": 330,
"g": "third",
"t": "You’ve been sleepwalking. And sleep writing. And carrying on a whole second life while in an unconscious state. Relationships and the Vampire all provide you with incontrovertible evidence of your somnambulism. Begin a New Arc in which you meet someone who only knows you as your unconscious self. Create a New Relationship. When it feels appropriate, have your unconscious self experience a Prompt and your conscious self learn it only through evidence and hearsay."
},
{
"n": 331,
"g": "third",
"t": "The Vampire wants to sleep forever. Or maybe just until something interesting happens. Return to Normal while the Vampire sleeps and decades pass. When appropriate, reawaken the Vampire or end the game."
},
{
"n": 332,
"g": "third",
"t": "A guardian angel, a fairy godmother, a contract-waving demon who holds the rights to your soul; a supernatural busybody appears who has, to some degree, your best interests at heart. They are probably not a fan of the Vampire."
},
{
"n": 333,
"g": "third",
"t": "Everything is wrong. Your home, your support structure, something or everything falls apart. Why? Begin a New Arc with a Life in which you blame a Relationship for things that aren’t their fault."
},
{
"n": 334,
"g": "third",
"t": "The Vampire has an opportunity to become a mortal again through high science, religious atonement, or whatever fits the narrative. What will it have to sacrifice to achieve this end? To stop this change, Check the Coffin. If you survive, the Vampire will not become mortal—Begin a New Arc with a Secret describing how the Vampire will always be filled with its bitterness toward you. If you support it, Check the Coffin. If you fail, you don’t die; rather the Vampire becomes mortal. Let your life Return to Normal with the Vampire as a part of it."
},
{
"n": 335,
"g": "third",
"t": "Things are beginning to feel mythic. The Rule of Threes will apply for the rest of the game, meaning that characters and events will appear in groups of three."
},
{
"n": 336,
"g": "third",
"t": "The Vampire keeps a portrait, wax dummy, or other representation of itself secreted away. Like the portrait of Dorian Grey, this item ages and twists, taking into itself the effects of the Vampire’s wickedness. What will the Vampire do if it knows you’ve seen this terrible thing? What dark histories did you see written on the body in the portrait? What innocence was lost? Begin a New Arc describing your revulsion at how you saw yourself in that terrible rendering."
},
{
"n": 337,
"g": "third",
"t": "The Vampire Tells a Story in which it confesses to a terrible crime. It was never able to atone for this deed and has been haunted by the choices it made. Begin an Arc with a Trust in which you help the Vampire find peace, or seek to prevent the Vampire victimizing you in the same way, or both."
},
{
"n": 338,
"g": "third",
"t": "The Vampire wants a child. It is incapable of this due to its vampire physiology, an undead nature, or some other problem mundane or fantastic. Does it want to have this child with you? Is there a solution rooted in science or magic? Is it as simple as the Vampire appointing a surrogate?"
},
{
"n": 339,
"g": "third",
"t": "Content Warning for Addiction Because of the Vampire, you become addicted to something. Is this a cruel, controlling strategy of the Vampire? Was it an accident? Did the Vampire feed you delicious, magical blood to keep you alive after a stabbing, and now you want more? Does having your memory tampered with release an unbeatable endorphin rush? Does the Vampire measure your life out in eyedroppers of morphine solution? Begin a New Arc with the Vampire refusing your need. For the rest of the game, at least every third Prompt needs to address this addiction. Some Relationship is in too deep. Set them free, whatever that means. Check the Coffin, then Add two Skulls. Begin a New Arc with a Life in which you feel that gap that person left in your life."
},
{
"n": 340,
"g": "third",
"t": "You and the Vampire compare notes and realize you had almost the exact same dream last night. Generate the contents of your dream by Telling A Story. Incorporate one more collage aspect to create the Vampire’s version of the same dream. This will be important."
},
{
"n": 341,
"g": "third",
"t": "The Vampire adopts a stance, makes artwork, or engages in an idealistic activity that gets it outlawed or exiled. Will you follow?"
}
];

if (typeof module !== 'undefined' && module.exports) module.exports = { symaPrompts: symaPrompts, symaAlt: symaAlt };
