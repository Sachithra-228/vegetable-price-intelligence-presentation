/* All the project facts shown on the site. Edit this file to update the pages:
   the navbar, home page, roadmap and data map are all drawn from it. */
window.PROJECT = {
  group: "KND_CDAP_IT_9",
  supervisor: "Ms. Dinusha Premasiri",
  coSupervisor: "Ms. Sonali Jayarathne",

  /* ---------- the four components ---------- */
  components: {
    C1: {
      member: "N.M. Ariyathilake", reg: "IT23707122", short: "Price ranges",
      title: "Shock-Aware Multi-Source Probabilistic Price Forecasting",
      plain: "Forecasts a price range for 1 week to 4 months ahead, and widens it as soon as the news reports a shock.",
      si: "අස්වැන්න කාලයේ මිල පරාසයක් කලින් කියනවා.",
      metric: "Coverage in shock periods",
      slide: 8,
      settings: [
        ["Forecast horizon", "1 week to 4 months"],
        ["Range target", "for example, 90% of real prices inside the range"],
        ["Models", "SARIMAX (baseline), LightGBM, TFT"],
        ["Compared with", "split conformal, EnbPI, ACI, conformal PID"],
      ],
    },
    C2: {
      member: "R.M.P.P. Madawela", reg: "IT23555426", short: "News shock index",
      title: "Low-Resource Bilingual Agricultural Supply-Event Extraction",
      plain: "Reads Sinhala and English farming news and turns supply problems into a daily score for each crop.",
      si: "සිංහල සහ ඉංග්‍රීසි පුවත් කියවලා සැපයුම් ගැටලු හඳුනාගන්නවා.",
      metric: "F1 against hand labels",
      slide: 10,
      settings: [
        ["Event fields", "event type, crop, region, date, severity"],
        ["Hand-labelled set", "about 1,000 articles"],
        ["Model", "XLM-RoBERTa, with LLM weak labels and active learning"],
        ["Compared with", "zero-shot LLM and full supervision"],
      ],
    },
    C3: {
      member: "A.A.P. Diwyanjalee Amarasinghe", reg: "IT23684980", short: "Glut warning and advice",
      title: "Supply-Response-Aware Glut Early Warning and Crop Recommendation",
      plain: "Warns before too many farmers plant the same crop, and spreads the planting advice so the advice does not cause a glut.",
      si: "හැමෝම එකම බෝගය වගා කරන්න කලින් අනතුරු අඟවනවා.",
      metric: "Glut frequency at 20, 50 and 80% uptake",
      slide: 12,
      settings: [
        ["Loss rule", "P(loss) ≤ α, for example α = 0.10"],
        ["Farmer uptake tested", "20%, 50% and 80%"],
        ["Seasons", "Yala and Maha"],
        ["Compared with", "naive seasonal planting, individually optimal advice"],
      ],
    },
    C4: {
      member: "T.G.C.N. Karunathilaka", reg: "IT23710610", short: "Checked answers",
      title: "Claim-Verified Bilingual Advisory Agent",
      plain: "Answers farmers in Sinhala, English or Singlish, and checks every figure against the data before showing it.",
      si: "ගොවියාගේ භාෂාවෙන් උත්තර දෙනවා. හැම අගයක්ම දත්ත එක්ක පරීක්ෂා කරනවා.",
      metric: "Unsupported claims per answer",
      slide: 14,
      settings: [
        ["Answer languages", "Sinhala, English, Singlish"],
        ["Labelled answers", "about 1,500, with 20% labelled twice"],
        ["Question benchmark", "300+ questions"],
        ["Compared with", "plain LLM, + tools, + verification, + repair"],
      ],
    },
  },
  flow: ["C2", "C1", "C3", "C4"],

  /* ---------- languages ---------- */
  languages: { si: "Sinhala", en: "English", sg: "Singlish", num: "Numbers only", tbc: "To confirm" },

  /* ---------- datasets, in the order the map draws them ----------
     use:    why each component needs it
     params: [name, plain meaning]
     lang:   si, en, sg, num or tbc
     swap:   the dataset that takes over if this one fails (true = the backup is not another dataset)
     span:   first and last year with data, for the bars in the table; leave out the last year if it is still updated
     status: ready = link opened and checked on 14 Dec 2026, build = the team makes it, confirm = still to be decided */
  datasets: [
    { id: "news", swap: "gdelt", span: [2018], name: "Local news sites", kind: "News", status: "confirm", lang: ["si", "en"],
      use: { C2: "The articles the event model learns from and reads every day." },
      params: [["article text", "The news story itself, in Sinhala or English"], ["date", "When it was published"], ["link", "Where it came from"], ["site name", "Which news site"]],
      years: "2018 onwards (target)", format: "Articles collected with a scraper", backup: "GDELT",
      note: "The list of sites is still to be chosen. Each site's terms must allow collection." },
    { id: "gdelt", swap: "news", span: [2026.7], name: "GDELT news search", kind: "News", status: "ready", lang: ["si", "en"],
      use: { C2: "Backup news source when local sites fail." },
      params: [["query", "Words to search for"], ["sourcecountry", "CE for Sri Lanka"], ["maxrecords", "How many articles to return"], ["format", "JSON or CSV"]],
      years: "Latest 3 months only", format: "API, JSON or CSV", backup: "Local news sites" },
    { id: "labelnews", name: "Labelled news events", kind: "Made by the team", status: "build", lang: ["si", "en"],
      use: { C2: "Trains and tests the event model." },
      params: [["event type", "Flood, drought, pest, fertilizer or fuel shortage, import change"], ["crop", "Which vegetable is affected"], ["region", "Where it happened"], ["date", "When it happened"], ["severity", "Low, medium or high"]],
      years: "Built during the project", format: "About 1,000 articles, a sample labelled twice", backup: "None: this is a contribution of C2" },

    { id: "fx", swap: true, span: [2005], name: "CBSL exchange rates", kind: "Economy", status: "ready", lang: ["num"],
      use: { C1: "Import costs follow the rupee." },
      params: [["buying rate", "USD/LKR, daily"], ["selling rate", "USD/LKR, daily"], ["monthly average", "USD/LKR spot rate"]],
      years: "2005 to now", format: "Excel", backup: "Keep and flag the last value" },
    { id: "wb", swap: "wfp", span: [2007, 2026.9], name: "World Bank food prices", kind: "Prices", status: "confirm", lang: ["num"],
      use: { C1: "General food-price trend only." },
      params: [["rice", "Estimated monthly price"], ["wheat flour", "Estimated monthly price"]],
      years: "2007 to Nov 2026", format: "CSV", backup: "WFP food prices",
      note: "This file has rice and wheat flour only, so it cannot be the vegetable backup named in the TAF. WFP takes that role." },
    { id: "festival", name: "Festival dates", kind: "Economy", status: "confirm", lang: ["num"],
      use: { C1: "Demand rises in festival weeks." },
      params: [["festival week", "Yes or no for each week"]],
      years: "To confirm", format: "Calendar table", backup: "To confirm", note: "Named in the TAF. The source is still to be chosen." },

    { id: "meteo", swap: "nasa", span: [1940], name: "Open-Meteo weather", kind: "Weather", status: "ready", lang: ["num"],
      use: { C1: "Rain and temperature drive the harvest.", C3: "Marks past seasons with bad weather." },
      params: [["latitude, longitude", "The growing area"], ["start_date, end_date", "The period"], ["precipitation_sum", "Rain per day, mm"], ["temperature_2m_mean", "Average temperature, °C"], ["temperature_2m_max", "Highest temperature, °C"], ["temperature_2m_min", "Lowest temperature, °C"]],
      years: "1940 to now", format: "API, JSON or CSV", backup: "NASA POWER" },
    { id: "nasa", span: [1981], name: "NASA POWER weather", kind: "Weather", status: "ready", lang: ["num"],
      use: { C1: "Backup for rain and temperature.", C3: "Backup for rain and temperature." },
      params: [["PRECTOTCORR", "Rain per day, mm"], ["T2M", "Average temperature, °C"]],
      years: "1981 to now", format: "API, JSON or CSV", backup: "Backup for Open-Meteo" },
    { id: "wfp", span: [2020, 2025.7], name: "WFP food prices", kind: "Prices", status: "ready", lang: ["num"],
      use: { C1: "Long price history for training.", C3: "Finds past glut seasons." },
      params: [["date", "Month"], ["admin1, admin2", "Province and district"], ["market", "One of 44 markets"], ["commodity", "The vegetable"], ["unit", "Usually kg"], ["pricetype", "Retail or wholesale"], ["price", "Rs"], ["usdprice", "US dollars"]],
      years: "Vegetables: 2020 to Sept 2025", format: "One CSV file", backup: "Second backup for HARTI",
      note: "History only. It stops in September 2025, so it cannot be the live source." },
    { id: "harti", swap: "cbsl", span: [2015], name: "HARTI food price bulletins", kind: "Prices", status: "ready", lang: ["si", "en"],
      use: { C1: "The price that C1 learns to forecast.", C3: "Harvest prices in past seasons.", C4: "Answers about past and current prices." },
      params: [["average weekly price", "Rs per kg"], ["week", "Start and end date"], ["price notes", "Short reasons why prices moved"]],
      years: "Weekly from 2015", format: "PDF bulletins, Sinhala and English", backup: "CBSL daily price report" },
    { id: "cbsl", swap: "wfp", span: [2013], name: "CBSL daily price report", kind: "Prices", status: "ready", lang: ["en"],
      use: { C1: "Backup prices, with daily detail.", C3: "Backup harvest prices.", C4: "Today's prices at Pettah and Dambulla." },
      params: [["wholesale price", "Pettah and Dambulla, Rs per kg"], ["retail price", "Pettah, Dambulla and Narahenpita, Rs per kg"], ["yesterday, today", "Two days side by side"], ["item", "Beans, carrot, cabbage, tomato, brinjal, pumpkin, green chilli and more"]],
      years: "2013 and earlier to now", format: "PDF, one per working day", backup: "WFP food prices" },
    { id: "fuel", swap: true, span: [1990], name: "Fuel prices", kind: "Economy", status: "ready", lang: ["num"],
      use: { C1: "Transport cost moves the market price.", C4: "Transport cost to each market." },
      params: [["diesel price", "Rs per litre"], ["date of change", "When the new price started"]],
      years: "Archive from 1990", format: "Ceypetco web page and archive", backup: "Keep and flag the last value" },

    { id: "doa", swap: "dcs", name: "DOA crop forecasts and costs", kind: "Crops", status: "ready", lang: ["tbc"],
      use: { C3: "How much is planted, when it is harvested, and what it costs to grow." },
      params: [["area planted", "By district and season"], ["expected harvest", "By district and season"], ["growing period", "Planting to harvest"], ["cost of cultivation", "The loss line in P(loss)"]],
      years: "Per season", format: "PDF reports", backup: "AgStat booklet and DCS totals" },
    { id: "dcs", swap: "doa", span: [2007, 2019], name: "DCS seasonal crops", kind: "Crops", status: "confirm", lang: ["num"],
      use: { C3: "Past planted area, to learn how farmers react to prices." },
      params: [["area", "Hectares"], ["production", "Tonnes"], ["season", "Maha or Yala"]],
      years: "2007 to 2018", format: "Web table", backup: "DOA reports",
      note: "National totals only, with no carrot, cabbage, beans or tomato. DOA must supply the district vegetable figures." },

    { id: "osm", swap: true, name: "OpenStreetMap routes", kind: "Transport", status: "ready", lang: ["num"],
      use: { C4: "Road distance from the farm to each market." },
      params: [["start and end point", "Longitude and latitude pairs"], ["distance", "Road km"]],
      years: "Current roads", format: "API, JSON", backup: "Our own OSRM server with the Sri Lanka map" },
    { id: "lorry", swap: true, name: "Lorry hire rates", kind: "Made by the team", status: "build", lang: ["tbc"],
      use: { C4: "Cost per km, to compare markets after transport." },
      params: [["rate", "Rs per km"], ["lorry size", "Size of the vehicle"], ["route", "From and to"], ["date", "When the rate was given"]],
      years: "Collected during the project", format: "Short survey of transporters and traders, no names kept", backup: "Diesel price × fuel use per km, plus driver cost" },
    { id: "claims", name: "Labelled answer claims", kind: "Made by the team", status: "build", lang: ["si", "en", "sg"],
      use: { C4: "Trains the model that finds claims to check." },
      params: [["price", "Rs figures in an answer"], ["range", "Low and high price"], ["date", "Weeks and months"], ["crop, market", "What and where"], ["warning", "Glut or shock statements"]],
      years: "Built during the project", format: "About 1,500 answers, 20% labelled twice", backup: "None: this is a contribution of C4" },
    { id: "bench", name: "Farmer question benchmark", kind: "Made by the team", status: "build", lang: ["si", "en", "sg"],
      use: { C4: "Tests the answers, with a user study." },
      params: [["question", "As a farmer would ask it"], ["language", "Sinhala, English or Singlish"], ["correct answer", "Reviewed with agricultural officers"], ["SUS score", "How easy the assistant is to use"]],
      years: "Built during the project", format: "300+ questions; users give consent and stay anonymous", backup: "None: this is a contribution of C4" },
  ],

  /* ---------- what one member's part gives another ---------- */
  handoffs: [
    { id: "h-index", name: "Daily shock index", from: "C2", to: ["C1"], use: { C1: "Widens the price range on the day a shock is reported." },
      params: [["crop", "One score per vegetable"], ["date", "One score per day"], ["index", "Recent events, weighted by severity"]],
      backup: "C1 can use a simple index made from weather and fuel prices." },
    { id: "h-events", name: "Supply events", from: "C2", to: ["C4"], use: { C4: "Tells the farmer what happened and where." },
      params: [["event type", "Flood, shortage, import change…"], ["crop", "Which vegetable"], ["region", "Where"], ["date", "When"], ["severity", "Low, medium or high"]],
      backup: "C4 can build and test with sample data (mock APIs)." },
    { id: "h-forecast", name: "Price forecast ranges", from: "C1", to: ["C3", "C4"], use: { C3: "Works out the chance of a loss and the glut risk.", C4: "Gives the farmer a price range and checks every price in the answer." },
      params: [["crop, market", "What and where"], ["harvest week", "The week being forecast"], ["price distribution", "All likely prices, not one number"], ["range", "Low and high price"], ["price drivers", "Which source moved the forecast"]],
      backup: "C3 can use past seasonal prices. C4 can use sample data." },
    { id: "h-advice", name: "Glut warnings and advice", from: "C3", to: ["C4"], use: { C4: "Turns the warning and planting advice into a checked answer." },
      params: [["crop", "What to plant or avoid"], ["planting window", "Staggered across farmers"], ["glut risk", "How likely oversupply is"], ["P(loss)", "Chance the price falls below the growing cost"]],
      backup: "C4 can build and test with sample data (mock APIs)." },
  ],

  /* ---------- decisions still open ---------- */
  open: [
    ["Language scope", "Sinhala stays the main language, because most farmers use it. The final list of languages follows the datasets once they are fixed.", "All members"],
    ["Vegetable price backup", "The TAF names the World Bank file, which has no vegetables. Use WFP food prices instead.", "C1, C3"],
    ["Planted area by district", "The DCS table is national and ends in 2018. Confirm that DOA reports cover every chosen crop.", "C3"],
    ["News sites", "Choose the Sinhala and English sites and check their terms.", "C2"],
    ["Crop list", "Leeks are not in the CBSL and WFP lists we checked. Confirm them in HARTI or drop them.", "C1, C3"],
    ["Hand-over format", "Agree the exact fields and timing for each link between members.", "All members"],
  ],

  /* ---------- milestones ----------
     date:      null shows "Date to be confirmed"
     state:     done, now or next
     materials: [title, link]; add slides, reports and PDFs here */
  milestones: [
    { id: "topic", name: "Topic approval", state: "now", date: "Panel: 16 December 2026", goal: "Get the research topic accepted by the panel.",
      result: "Panel result to be added.",
      materials: [["TAF presentation (17 slides)", "taf.html"]],
      tasks: { all: ["Topic Assessment Form", "Panel presentation", "Signed AI declaration"] } },
    { id: "literature", name: "Literature review", state: "next", date: null, goal: "Read 15 to 20 papers each and confirm that every gap is real.",
      materials: [],
      tasks: {
        C1: ["Price forecasting papers", "Conformal prediction for time series: ACI, EnbPI, conformal PID"],
        C2: ["Sinhala NLP and event extraction papers", "Weak supervision and active learning", "First draft of the annotation guide"],
        C3: ["Cobweb model and supply response", "Chance-constrained planning and simulation"],
        C4: ["Hallucination and fact-checking papers", "Tool-calling agents and Sinhala NLP"] } },
    { id: "data", name: "Data and baseline", state: "next", date: null, goal: "Collect the data and build the simple model that the new method must beat.",
      materials: [["Data map", "data.html"]],
      tasks: {
        C1: ["Weekly table: prices, weather, fuel, exchange rate, festivals", "SARIMAX and LightGBM forecasts", "Split conformal, EnbPI and ACI ranges"],
        C2: ["Collect the first 2,000 articles", "Label 200 with a second person and measure agreement", "Zero-shot LLM baseline"],
        C3: ["Planted area and production data", "Harvest calendar for each crop", "Naive seasonal planting baseline"],
        C4: ["Mock APIs for C1, C2 and C3", "First 100 benchmark questions", "Plain LLM and LLM + tools baselines"] } },
    { id: "method", name: "Proposed method", state: "next", date: null, goal: "Build the new part of each component.",
      materials: [],
      tasks: {
        C1: ["Temporal Fusion Transformer", "Ranges that widen with the news shock index"],
        C2: ["LLM weak labels and active learning", "Fine-tuned XLM-RoBERTa", "Daily shock index per crop"],
        C3: ["Supply-response model", "Glut risk from C1's forecast ranges", "Staggered advice with P(loss) ≤ α"],
        C4: ["Label claims in about 1,500 answers", "Claim extractor", "Verify, then repair or remove"] } },
    { id: "evaluate", name: "Evaluate and integrate", state: "next", date: null, goal: "Measure each part against its baselines and connect the four parts.",
      materials: [],
      tasks: {
        C1: ["Coverage and width in normal and shock periods", "SHAP explanations and source ablation", "Serve forecasts to C3 and C4"],
        C2: ["F1 against number of hand labels", "Test whether the index moves before prices", "Send the live index to C1"],
        C3: ["Backtest on past seasons", "Simulate 20, 50 and 80% uptake", "Send warnings and advice to C4"],
        C4: ["300+ question benchmark", "User study (SUS)", "One assistant that uses C1, C2 and C3"] } },
  ],

  /* ---------- first six weeks after approval ---------- */
  weeks: [
    ["1–2", { C1: "Read papers and run the authors' conformal examples", C2: "Read papers and draft the annotation guide", C3: "Read papers on supply response and simulation", C4: "Read papers and build a first LangGraph agent" }],
    ["2–3", { C1: "Weekly table for one crop and one market", C2: "Collect 2,000 articles and label 200 twice", C3: "Planted-area data and harvest calendar", C4: "Mock APIs for C1 to C3" }],
    ["3–4", { C1: "SARIMAX and LightGBM, 1 week and 3 months ahead", C2: "Weak-labelling rules and LLM prompt", C3: "First supply-response model for 2 to 3 crops", C4: "100 questions, and claims labelled in 100 answers" }],
    ["4–5", { C1: "Split conformal, ACI and EnbPI in a known shock", C2: "First XLM-RoBERTa model and active learning loop", C3: "Glut-risk score with placeholder forecasts", C4: "Rule-based checker and first claim extractor" }],
    ["5–6", { C1: "First news-conditioned range", C2: "First shock index for 2 to 3 crops, sent to C1", C3: "First uptake simulation and backtest", C4: "Compare plain, + tools and + verification" }],
  ],
};
