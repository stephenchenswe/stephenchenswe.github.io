export const personal = [
  {
    project: 'Interests and plans',
    title: 'What are your strengths?',
    body: 'I like turning a broad question into a small, testable example. If two people disagree about what a system guarantees, I’ll trace one request with them and ask where our predictions first differ. That gives us something concrete to test.',
    variants: [
      'What is your biggest strength?',
      'What are you good at?',
      'What sets you apart?',
      'What is your greatest strength?',
      'How would you describe your strengths?',
      'What do you do particularly well?',
      'What makes you a good fit for a systems team?',
      'Why should we hire you?',
      'What is a strength you bring to a team?'
    ],
    urls: [],
    topic: 'strength'
  },
  {
    project: 'Interests and plans',
    title: 'How do you approach a problem?',
    body: 'I start by writing down what I expect to happen. Then I pick the smallest example that might prove me wrong. For a storage system, that might mean one key, two requests, and a crash between them. I can add complexity once I understand that case.',
    variants: [
      'How do you approach a difficult problem?',
      'How do you tackle a new challenge?',
      'What is your problem solving process?',
      'What do you do when you get stuck?',
      'How do you deal with a challenge?',
      'How do you approach an unfamiliar problem?',
      'How do you solve problems?',
      'How do you think through a problem?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'Do you prefer working alone or in a team?',
    body: 'I like having time to sketch an idea on my own, then putting it in front of someone who sees the problem differently. A teammate can often spot a missing case in a few minutes. I’d want to return that favor by trying their examples and reviewing their reasoning.',
    variants: [
      'Do you work better alone or with others?',
      'Do you prefer independent or collaborative research?',
      'How do you balance independent work and teamwork?',
      'Do you like to work independently?',
      'Are you a team player?',
      'Do you prefer teamwork or individual work?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What do you want to learn from a research group?',
    body: 'I’d like to learn how other researchers decide which questions deserve a full experiment. I’d especially enjoy comparing a proof with a system trace and hearing how someone else explains the first place they disagree.',
    variants: [
      'What do you hope to learn in a lab?',
      'What do you hope to get out of joining a lab?',
      'What do you hope to gain from working in a lab?',
      'What would you hope to learn from us?',
      'What do you want to learn from your peers?',
      'What do you hope to get out of research?',
      'What would you like to learn from our group?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What would you do with a free afternoon?',
    body: 'I’d go for a swim, then take my camera out as the light starts to change. I like finding two views of the same place, one straight on and one reflected in a window or a puddle.',
    variants: [
      'What does your ideal weekend look like?',
      'How would you spend a day off?',
      'What would you do on a free day?',
      'Describe your perfect day.',
      'What would an ideal day look like for you?',
      'How would you spend a free weekend?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What is something you would love to learn outside computer science?',
    body: 'I’d like to learn more about photographing a familiar place as the light changes. I’d keep the camera in one position and make a series of exposures over an afternoon. I’m curious how little light has to change before the same scene feels different.',
    variants: [
      'What is a skill you would like to learn for fun?',
      'What do you want to learn outside your field?',
      'What is a personal project you would enjoy?',
      'What is something new you would like to try?',
      'What would you like to learn outside of research?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What would you bring to a research group?',
    body: 'I’d like to build tools the whole group can reuse. For instance, I’d make it easy to replay the precise sequence of crashes and retries that exposed a problem, so a teammate could test a different design under the same conditions.',
    variants: [
      'How would you contribute to our lab?',
      'What can you contribute?',
      'What would you contribute to a lab?',
      'How would you support other researchers?',
      'Why should we invite you to join our lab?',
      'What would you bring to the team?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'How would you test your research idea?',
    body: 'I’d start with a small model of a replicated service. I’d separate what the replicas agreed on, what they applied, and what a client saw. Then I’d check the model for counterexamples and replay the same failures in a prototype, measuring recovery time and how long the slowest requests take.',
    variants: [
      'How would you evaluate your proposed research?',
      'How would you approach this research?',
      'What research methods would you use?',
      'What would your first experiment look like?',
      'How would you test your hypothesis?'
    ],
    urls: [],
    topic: 'proposed'
  },
  {
    project: 'Interests and plans',
    title: 'What would you like to learn in the long run?',
    body: 'I’d like to explore how a design changes when we can put a bound on message delays, or when a replica can give conflicting answers. Which guarantees can we still keep, and how much extra coordination do they require?',
    variants: [
      'What would you study longer term?',
      'What is your long-term research vision?',
      'What is your long-term research agenda?',
      'How might your research evolve?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What would you like to study next?',
    body: 'I’d like to study recovery in replicated services. Imagine a client asks a service to increment a counter. The update commits, the reply is lost, and the server fails. When the client retries, how can the next server return the original result without incrementing the counter again?',
    variants: [
      'What would your first research project be?',
      'What is your next research question?',
      'What do you hope to study next?',
      'What would you work on in our lab?',
      'What would you like to investigate?',
      'What system would you like to build?',
      'What problem do you want to solve?',
      'What would you like to build next?',
      'What would you like to do in grad school?',
      'What do you hope to work on?',
      'What are you curious about?',
      'What do you want to work on next?',
      'What would you like to research in graduate school?',
      'What is a question you would like to answer?',
      'What are you hoping to study?'
    ],
    urls: [],
    keywords: ['study', 'next', 'learn', 'research', 'goals', 'graduate'],
    topic: 'next'
  },
  {
    project: 'Interests and plans',
    title: 'What do you look for in a mentor?',
    body: 'I’d value a mentor who asks me to name the assumption a design depends on, then helps me find a way to challenge it. I’d like to bring a concrete example or a small experiment to each discussion.',
    variants: [
      'What do you expect from an advisor?',
      'What kind of advisor would you like?',
      'What makes a good adviser?',
      'What guidance do you hope for?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What kind of lab would you like to join?',
    body: 'I’d love to join a systems lab where people question familiar designs, work through proofs together, and build prototypes. My ideal lab meeting would start with a puzzling failure and end with an experiment we could run that afternoon.',
    variants: [
      'What is your ideal lab?',
      'What kind of research group are you looking for?',
      'What lab do you want to join?',
      'What do you look for in a lab?',
      'Describe your ideal research environment.',
      'Which lab would you like to join?',
      'What kind of team would you like to join?',
      'What sort of lab are you looking for?',
      'What kind of laboratory do you prefer?',
      'What kind of group would you thrive in?',
      'What would your ideal lab be like?',
      'What is your ideal team?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'How do you like to collaborate?',
    body: 'I like to put a small example on the table. If we disagree about what should happen after a crash, we can each write down the reply we expect, then trace the same sequence of events together. That usually makes the assumption we disagree about easier to see.',
    variants: [
      'How do you work with others?',
      'How would you work on a team?',
      'How would you handle a disagreement?',
      'What is your collaboration style?',
      'What is your working style?',
      'How do you approach teamwork?',
      'How do you handle disagreements with a teammate?',
      'How do you approach collaboration?',
      'How do you resolve differences of opinion?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What do you enjoy about swimming?',
    body: 'I like the rhythm of counting strokes and the moment of quiet before I push off the wall. A few laps give me time to let a question settle without looking at a screen.',
    variants: [
      'Do you like swimming?',
      'Why do you swim?',
      'Do you play any sports?',
      'What is your favorite sport?',
      'Swimming'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What do you like to photograph?',
    body: 'Reflections and changing light catch my eye. I’d love to photograph the same window in all four seasons, from exactly the same spot, and see how much the pictures change.',
    variants: [
      'What kind of photography do you enjoy?',
      'Photography',
      'Do you take pictures?',
      'Do you have a photography project in mind?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What do you do for fun?',
    body: 'I enjoy swimming and photography. I like the quiet just below the surface of the water. With a camera, I often find myself looking for reflections and watching how the light changes a familiar place.',
    variants: [
      'What are your hobbies?',
      'Hobbies',
      'What are your personal interests?',
      'What do you like to do in your free time?',
      'What do you enjoy outside of computer science?',
      'What are your interests outside research?',
      'What are your interests?',
      'What do you do outside work?',
      'What do you like to do?',
      'How do you relax?',
      'What do you enjoy doing outside the lab?',
      'What do you do outside of school?',
      'How do you spend your time away from the computer?',
      'What are you interested in outside your field?',
      'How do you recharge?',
      'What are your nonacademic interests?',
      'What do you do on weekends?'
    ],
    urls: [],
    keywords: ['hobbies', 'fun', 'free', 'time', 'interests', 'outside', 'work'],
    topic: 'interests'
  },
  {
    project: 'Interests and plans',
    title: 'Tell me about yourself.',
    body: 'I’m Stephen Chen. I build software systems and study what happens when an operation is interrupted. One question I keep coming back to is what a service owes you once it says “saved.” Away from the keyboard, I enjoy swimming and photography.',
    variants: [
      'Can you introduce yourself?',
      'Who is Stephen Chen?',
      'How would you describe yourself?',
      'Tell me a little about yourself',
      'What should I know about you?',
      'Tell us about yourself.',
      'Could you tell me a bit about yourself?',
      'How would you introduce yourself?',
      'What can you tell me about yourself?',
      'Tell me something about yourself.'
    ],
    urls: [],
    keywords: ['about', 'yourself', 'introduce', 'yourself', 'who', 'Stephen', 'background'],
    topic: 'about'
  },
  {
    project: 'Interests and plans',
    title: 'What is your dream?',
    body: 'I’d love to discover a principle that changes how people design reliable systems. The part I’d find most rewarding is seeing another team use that idea to build something I hadn’t imagined.',
    variants: [
      'What are your dreams?',
      'What is your biggest dream?',
      'What do you aspire to?',
      'What do you hope to achieve someday?',
      'What would you love to accomplish?',
      'What is your dream job?',
      'What do you dream of doing?',
      'What do you hope to achieve in life?',
      'What is your biggest aspiration?',
      'What would you love to be known for?',
      'What are your personal aspirations?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What would a successful research project look like to you?',
    body: 'I’d like to identify exactly when a service can postpone writing something to storage and still recover correctly. A useful result would explain where that idea works, give a counterexample where it fails, and include code others can test.',
    variants: [
      'How do you define success?',
      'What impact would you like your work to have?',
      'What do you hope to contribute to systems research?',
      'What would success mean to you?',
      'What would you like your research to accomplish?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What motivates you to study systems?',
    body: 'A tiny message like “saved” can carry a lot of trust. I want to understand exactly what has to happen for those five letters to be true, even when a machine fails a moment later.',
    variants: [
      'What motivates you?',
      'Why computer systems?',
      'Why do you like systems research?',
      'What are you passionate about?',
      'Why do you care about reliability?',
      'Why research?',
      'What inspires you?',
      'Why storage systems?',
      'What inspired you to do research?',
      'Why are you interested in computer science?',
      'Why do you want to do research?',
      'Why are you interested in systems?',
      'What drives you?',
      'Why did you choose computer science?',
      'What excites you about systems research?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What research directions excite you?',
    body: 'I’m drawn to distributed systems, storage, operating systems, and systems security. The question connecting them for me is how the failures we plan for change the guarantees we can offer and the cost of providing them.',
    variants: [
      'What are your research interests?',
      'What are you interested in researching?',
      'Which areas of computer science interest you?',
      'What fields are you interested in?',
      'What do you want to research?',
      'What is your research focus?',
      'What are your future research interests?',
      'What type of research would you like to do?',
      'What kind of research do you want to do?',
      'What is your area of interest?',
      'What interests you academically?',
      'What topics would you like to research?',
      'What areas of research interest you?',
      'Which research topics excite you?'
    ],
    urls: [],
    keywords: ['research', 'direction', 'interests', 'areas'],
    topic: 'direction'
  },
  {
    project: 'Interests and plans',
    title: 'Why do you want to pursue a PhD?',
    body: 'I want time to follow a systems question from a precise claim to a working prototype. I’d like to test the claim against failures, learn from people who see different possibilities, and share a result they can reproduce.',
    variants: [
      'Do you want a PhD?',
      'Why graduate school?',
      'Why doctoral research?',
      'Do you plan to pursue doctoral studies?',
      'Why do you want to go to graduate school?',
      'Why a Ph.D.?',
      'Why grad school?',
      'Why are you interested in graduate studies?',
      'What do you hope to gain from a PhD?',
      'Why do you want to pursue research?',
      'Do you plan to get a doctorate?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What do you want to do in the future?',
    body: 'I hope to pursue a PhD in computer systems and build dependable storage. I’d like to find ways for a service to recover faster while keeping every promise it made to its users before a crash.',
    variants: [
      'What are your future plans?',
      'What are your career goals?',
      'Where do you see yourself in five years?',
      'What do you want to do next?',
      'What is your ambition?',
      'Future plans',
      'What do you want to be?',
      'What do you hope to do after graduation?',
      'What are your goals?',
      'What would you like to do in the future?',
      'What do you want to do?',
      'What are your plans?',
      'What is your goal in life?',
      'What are your plans after you graduate?',
      'What would you like to do after you graduate?',
      'What will you do after graduation?',
      'What is your ultimate goal?',
      'What would you like to do with your life?',
      'Where do you see yourself in ten years?',
      'What do you hope to accomplish in the next five years?',
      'What are your short and long term goals?',
      'What kind of career do you want?',
      'What are your long-term plans?'
    ],
    urls: [],
    keywords: ['future', 'career', 'goal', 'plans'],
    topic: 'career'
  }
];
