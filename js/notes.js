// Generated from presentation_script.py
window.NOTES = [
 {
  "id": "cover",
  "title": "Title",
  "name": "N.M. Ariyathilake",
  "color": "#2F5FB3",
  "time": "0:15",
  "say": [
   "Good morning, everyone. We are group KND_CDAP_IT_9.",
   "Our project is about one simple idea: helping vegetable farmers know the price at harvest time, before they plant."
  ],
  "ask": null
 },
 {
  "id": "team",
  "title": "The team",
  "name": "N.M. Ariyathilake",
  "color": "#2F5FB3",
  "time": "0:30",
  "say": [
   "Here is our team. I am N.M. Ariyathilake, the group leader. I work on price forecasting.",
   "Madawela reads supply news in Sinhala and English. Diwyanjalee works on glut warnings and crop advice. And Karunathilaka builds the advisory agent that checks every number.",
   "Four people, four research problems, and they all join into one system."
  ],
  "ask": null
 },
 {
  "id": "problem",
  "title": "The problem",
  "name": "N.M. Ariyathilake",
  "color": "#2F5FB3",
  "time": "0:40",
  "say": [
   "Let me start with the problem. This is real data from the World Food Programme.",
   "Look at carrot. In January 2024, it was about 1,300 rupees a kilo. By October, the same carrot was about 200 rupees.",
   "Now think about the farmer. They plant two to four months before harvest. They have no idea which of these prices they will get. One bad guess can cost them a whole season."
  ],
  "ask": [
   "Is this your data?",
   "No, it is public WFP data. We use it to show the problem, and also as a backup price source."
  ]
 },
 {
  "id": "cobweb",
  "title": "Why it repeats",
  "name": "N.M. Ariyathilake",
  "color": "#2F5FB3",
  "time": "0:40",
  "say": [
   "So why does this keep happening? It is a simple cycle.",
   "One season, carrot sells high. So everyone plants carrot. Then everyone harvests at the same time, and the price crashes. Up to 40 percent of the crop can go to waste. Next season, nobody plants carrot, and the price goes up again.",
   "Economists call this the cobweb cycle. Our goal is to break it."
  ],
  "ask": null
 },
 {
  "id": "gap",
  "title": "Research question and gap",
  "name": "N.M. Ariyathilake",
  "color": "#2F5FB3",
  "time": "0:50",
  "say": [
   "So our big question is: how can AI give farmers harvest-time guidance they can trust?",
   "Now, we know “there is no app for this” is not a research gap. Our gap is different. We show where existing methods fail in this situation, and we fix them.",
   "That gives us four problems, one for each of us. Price ranges that react too late. News that has only been studied in English. Advice that forgets other farmers. And numbers in answers that nobody checks."
  ],
  "ask": null
 },
 {
  "id": "system",
  "title": "The system",
  "name": "N.M. Ariyathilake",
  "color": "#2F5FB3",
  "time": "0:40",
  "say": [
   "Here is how it all fits together, from left to right.",
   "Component 2 reads the news and gives each crop a daily shock score. Component 1 uses that to forecast a price range. Component 3 turns the range into a glut warning and planting advice. And Component 4 answers the farmer, after checking every number.",
   "So a farmer can simply ask, “Should I plant carrot this Maha?”, and get a clear, checked answer."
  ],
  "ask": null
 },
 {
  "id": "data",
  "title": "Data and backups",
  "name": "N.M. Ariyathilake",
  "color": "#2F5FB3",
  "time": "0:35",
  "say": [
   "All our data is public. Prices from HARTI, weather from Open-Meteo, fuel and the rupee from the Central Bank, crop data from the Department of Agriculture, and Sinhala and English news.",
   "And every source has a backup. If everything fails, the system keeps the last value and tells the farmer it is not up to date."
  ],
  "ask": [
   "Do you have permission to use this data?",
   "Yes. They are public sources and open APIs. We collect no personal data."
  ]
 },
 {
  "id": "c1-intro",
  "title": "Component 1: question and novelty",
  "name": "N.M. Ariyathilake",
  "color": "#2F5FB3",
  "time": "1:10",
  "say": [
   "Now my own component: shock-aware price forecasting.",
   "My question is simple. When a flood or a fuel crisis hits, can a news signal keep our price range honest, without making it too wide?",
   "Today’s methods, like ACI, only learn from their own mistakes. So when a shock starts, the range is too narrow, right when the farmer needs a warning.",
   "I will measure three things. Mainly, does the range still cover the real price during shocks? Also, does it stay narrow in calm times? And how accurate is it overall?"
  ],
  "ask": [
   "What if your method does not beat ACI?",
   "Then that is my finding. I report every method honestly and the system uses the best one."
  ]
 },
 {
  "id": "c1-method",
  "title": "Component 1: how it works",
  "name": "N.M. Ariyathilake",
  "color": "#2F5FB3",
  "time": "1:20",
  "say": [
   "Here is how it works, in four steps. I build a weekly dataset. I train three forecasting models. Then comes the key idea: when the news shock score goes up, the range reacts faster. Finally, I test it on real shocks, like the 2022 fuel crisis.",
   "Look at the picture. It is an illustration, not a result. The dashed band, ACI, only widens after the price has already escaped. Our blue band widens as soon as the news reports the flood.",
   "Think of a driver. ACI slows down after skidding. My method listens to the weather news and slows down before the bend."
  ],
  "ask": null
 },
 {
  "id": "c2-intro",
  "title": "Component 2: question and novelty",
  "name": "R.M.P.P. Madawela",
  "color": "#7146A8",
  "time": "1:10",
  "say": [
   "Thank you. My component is about reading farm supply news in Sinhala and English.",
   "My question: how much hand-labelling can we save using an LLM and smart sampling, and still get results close to a fully labelled model? And does our shock score move before prices do?",
   "Earlier studies show news helps forecasting, but only in English. Sinhala is a low-resource language, and we found no labelled dataset for farm supply events.",
   "I will measure accuracy, the F1 score, against how many labels we used. I will also check how early the score moves, and how much our labellers agree."
  ],
  "ask": [
   "Does news cause price changes?",
   "I do not claim that. I only test whether the score helps predict prices earlier."
  ]
 },
 {
  "id": "c2-method",
  "title": "Component 2: how it works",
  "name": "R.M.P.P. Madawela",
  "color": "#7146A8",
  "time": "1:20",
  "say": [
   "Four steps. First, I collect Sinhala and English farm news. Second, we label about 1,000 articles by hand. Third, an LLM gives rough labels, and the model tells us which articles are worth labelling next. That is where we save time. Fourth, I train XLM-RoBERTa and turn the events into a daily score for each crop.",
   "Here is an example. This Sinhala headline says floods in Nuwara Eliya damaged vegetable crops. The model pulls out the event, the place, the crops and how serious it is. And the shock score for carrot and leeks goes up that day."
  ],
  "ask": null
 },
 {
  "id": "c3-intro",
  "title": "Component 3: question and novelty",
  "name": "A.A.P. Diwyanjalee Amarasinghe",
  "color": "#B8481A",
  "time": "1:10",
  "say": [
   "Thank you. My component is the glut warning and crop advice.",
   "My question: if advice thinks about all farmers together, can it reduce gluts and losses, compared with normal planting or advice made for one farmer alone?",
   "Here is the problem with normal advice. It tells one farmer what is safe. But if thousands of farmers get the same advice, they all plant the same crop, and they create the glut themselves.",
   "So my main measure is how often gluts happen when 20, 50 or 80 percent of farmers follow the advice. I also look at farmer income and how well the warnings work."
  ],
  "ask": [
   "How is this different from Component 1?",
   "Component 1 does all the price forecasting. I use its ranges and add the supply model and the advice."
  ]
 },
 {
  "id": "c3-method",
  "title": "Component 3: how it works",
  "name": "A.A.P. Diwyanjalee Amarasinghe",
  "color": "#B8481A",
  "time": "1:20",
  "say": [
   "Four steps. I estimate how much will be harvested. I model how farmers react to past prices. Then I only recommend a crop if the chance of a loss is small enough. And finally I spread the advice out, and test it.",
   "Let me explain the rule with this picture. P of loss is the chance that the harvest price falls below the cost of growing the crop. Alpha is the most risk the farmer accepts, say 10 percent. Here, the shaded part is about 10 percent, so this crop just passes.",
   "Think of a navigation app. If it sends every car down the same road, you get a traffic jam. A good app spreads the cars out. That is what my advice does for farmers."
  ],
  "ask": null
 },
 {
  "id": "c4-intro",
  "title": "Component 4: question and novelty",
  "name": "T.G.C.N. Karunathilaka",
  "color": "#2B7A52",
  "time": "1:10",
  "say": [
   "Thank you. My component is the advisory agent that checks its own answers.",
   "My question: if we check and fix every claim, do we get fewer wrong numbers in Sinhala, English and Singlish answers, without blocking the correct ones?",
   "Apps like Govi Mithuru and Farmer.Chat use fixed content. Fact-checking tools work on English text. Nobody checks prices in Sinhala or Singlish answers against live forecasts.",
   "My main measure is the number of unsupported claims in each answer. I also check that correct claims are not removed by mistake."
  ],
  "ask": [
   "Isn’t this just a chatbot?",
   "No. The research is the checking layer. I compare four versions step by step to prove what it adds."
  ]
 },
 {
  "id": "c4-method",
  "title": "Component 4: how it works",
  "name": "T.G.C.N. Karunathilaka",
  "color": "#2B7A52",
  "time": "1:20",
  "say": [
   "Four steps. The agent understands Sinhala, English and Singlish. It knows “bonchi” means beans. It calls the other three components and finds the best market. A model I train finds every claim, like a price. And each claim is checked against the real results.",
   "Here is an example. A farmer asks in Singlish about beans at Dambulla. The first draft says 650 rupees. But Component 1 does not support that number. So the agent replaces it with the real forecast range, 380 to 520 rupees, and adds the glut warning.",
   "Think of a newspaper sub-editor, who checks every number before the paper is printed. That is my checker."
  ],
  "ask": null
 },
 {
  "id": "simple",
  "title": "Why it is research",
  "name": "N.M. Ariyathilake",
  "color": "#2F5FB3",
  "time": "0:50",
  "say": [
   "To wrap up, someone may ask: isn’t this just an app?",
   "No. Each part is a real research problem, and each one has a clear number to judge it: coverage in shocks, accuracy per label, glut frequency, and unsupported claims.",
   "Everything is tested against published methods. And if a method does not win, we still report it, because that is a research result too."
  ],
  "ask": null
 },
 {
  "id": "thanks",
  "title": "Questions",
  "name": "N.M. Ariyathilake",
  "color": "#2F5FB3",
  "time": "0:10",
  "say": [
   "Thank you for listening. We are happy to take your questions."
  ],
  "ask": [
   "Who answers?",
   "Each member answers questions on their own component. If you do not know, say: “I have not tested that yet, but this is how I would check it.”"
  ]
 }
];
