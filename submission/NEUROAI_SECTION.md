## The memory science behind it

Helping someone remember their own life is a retrieval problem, and the app's rules line up with findings from memory research.

- **Which years to ask about.** Middle-aged and older adults recall more personal memories from roughly ages 10 to 30 than from other parts of life, an effect called the reminiscence bump (Munawar, Kuhn & Haque 2018, a systematic review of 68 studies). The app estimates how old the person was at each world event in its list, then offers the events closest to age 20 first.
- **Why follow-ups name a person or place.** Autobiographical memory mixes *episodic* details (what happened, where, what it felt like) with general facts. In one study, older adults gave more of the general facts than younger adults did, even when researchers probed for more (Levine et al. 2002). So the follow-up engine asks about one specific person, place or year the speaker just mentioned, to invite an episode instead of a summary.
- **Why one story touches many themes.** Recalling one's own life uses a wide brain network, including medial prefrontal, medial temporal and posterior cingulate regions, and draws on emotion, imagery and self-reflection as well as memory (Svoboda, McKinnon & Levine 2006, a meta-analysis of 24 imaging studies). That fits how the app listens: it scores every sentence against 12 life themes instead of filing each story under one.

**Where the AI comes in.** Whisper turns speech into text. Entity rules and a sentence-embedding model (all-MiniLM-L6-v2) then turn that text into the next memory cue, on the user's own device.

**What this is not.** It is not a memory test, a diagnosis or a dementia therapy, and I have not measured whether these cues bring back more detail. A fair test would record interviews with and without the suggestions, then count episodic details using the Autobiographical Interview scoring from Levine et al. 2002.

**References**

- Munawar K, Kuhn SK, Haque S (2018). Understanding the reminiscence bump: A systematic review. *PLoS One* 13(12):e0208595. https://doi.org/10.1371/journal.pone.0208595
- Levine B, Svoboda E, Hay JF, Winocur G, Moscovitch M (2002). Aging and autobiographical memory: dissociating episodic from semantic retrieval. *Psychology and Aging* 17(4):677-89. PMID 12507363
- Svoboda E, McKinnon MC, Levine B (2006). The functional neuroanatomy of autobiographical memory: a meta-analysis. *Neuropsychologia* 44(12):2189-208. https://doi.org/10.1016/j.neuropsychologia.2006.05.023
