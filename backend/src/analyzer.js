import { scamExamples, legitExamples } from "./trainingData.js";

const freeMailRegex = /^(gmail|yahoo|outlook|hotmail|rediffmail|proton(mail)?|aol|icloud|live|ymail)\./i;
const companyWordsRegex = /\b(pvt|ltd|inc|llc|corp|corporation|limited|technologies|solutions|company)\b|www\.|https?:\/\//i;
const jobBoards = ["linkedin.com", "naukri.com", "indeed.com", "glassdoor.com", "foundit.in", "monster.com", "internshala.com", "wellfound.com", "instahyre.com", "shine.com"];

function findAll(text, pattern) {
  const found = [];
  const seen = [];
  for (const match of text.matchAll(pattern)) {
    const word = match[0].trim();
    if (word.length < 2) continue;
    if (seen.includes(word.toLowerCase())) continue;
    seen.push(word.toLowerCase());
    found.push(word);
    if (found.length >= 8) break;
  }
  return found;
}

function emailDoesNotMatchLink(data) {
  const parts = data.email.split("@");
  if (parts.length !== 2 || !data.url) return [];

  const emailDomain = parts[1].toLowerCase().replace(/^www\./, "");
  if (freeMailRegex.test(emailDomain)) return [];

  let link = data.url;
  if (!/^https?:\/\//i.test(link)) link = "https://" + link;
  let host;
  try {
    host = new URL(link).hostname.toLowerCase().replace(/^www\./, "");
  } catch (err) {
    return [];
  }

  for (const board of jobBoards) {
    if (host === board || host.endsWith("." + board)) return [];
  }

  const related = host === emailDomain || host.endsWith("." + emailDomain) || emailDomain.endsWith("." + host);
  if (related) return [];
  return [data.email];
}

function hasNoCompanyDetails(data) {
  if (data.url) return false;
  if (data.email) {
    const domain = data.email.split("@")[1] || "";
    if (!freeMailRegex.test(domain)) return false;
  }
  if (companyWordsRegex.test(data.text)) return false;
  return true;
}

function isTooShort(data) {
  const words = data.text.trim().split(/\s+/);
  return words.length < 25;
}

const rules = [
  {
    title: "Asks for a fee", severity: "high", weight: 30,
    pattern: /(registration|training|security|processing|application|refundable|joining|verification|kit|uniform|visa)\s+(fees?|deposit|charges?|amount)|pay\s+(a\s+)?(small\s+)?(fee|deposit)|\bdeposit\b|\bpay\s+(rs\.?|inr|₹|\$)\s?\d+/gi,
    detail: "Real employers do not charge you to apply, train or start work.",
    tip: "Never pay money to get a job. Stop replying if a fee is requested.",
  },
  {
    title: "Asks for bank or ID details", severity: "high", weight: 30,
    pattern: /\bbank (account|details|statement)\b|\baadhaa?r\b|\bpassport( copy| number)?\b|\bpan (card|number)\b|\bssn\b|\bsocial security\b|\bid proof\b|\b(credit|debit|atm) card\b|\botp\b|\bcvv\b/gi,
    detail: "Sensitive details are only needed after a signed offer, through official HR channels.",
    tip: "Do not share bank, ID or OTP details before you have verified the company.",
  },
  {
    title: "Odd payment methods", severity: "high", weight: 25,
    pattern: /\bgift cards?\b|\bbitcoin\b|\busdt\b|\bcrypto(currency)?\b|\bwestern union\b|\bwire transfer\b|\bupi (id|payment|transfer)\b/gi,
    detail: "Gift cards, crypto and wire transfers are hard to trace, so scammers love them.",
    tip: "No genuine job asks you to send or receive money through gift cards, crypto or wire transfers.",
  },
  {
    title: "Cheque or equipment purchase", severity: "high", weight: 25,
    pattern: /\bcheque\b|\bcheck will be sent\b|\b(buy|purchase)\s+(your own\s+)?(a\s+)?(laptop|equipment|software|gadgets?)\b|\bkeep (the )?commission\b|\breshipping\b/gi,
    detail: "Fake cheques and \"buy your equipment first\" stories are a well known advance-payment scam.",
    tip: "Never deposit a cheque and send money back. The cheque will bounce after you have paid.",
  },
  {
    title: "Unrealistic pay promise", severity: "medium", weight: 20,
    pattern: /earn\s+(up to\s+)?(rs\.?\s?|inr\s?|usd\s?|[$₹]\s?)?\d[\d,]*\s*(\/|per)\s*(day|week|hour|hr)|guaranteed\s+(income|salary|profit|returns?)|(rs\.?\s?|inr\s?|[$₹]\s?)\d{2,3},?\d{3}\s*(per|\/)\s*week|\bdaily payout\b/gi,
    detail: "Very high pay for little work is a classic scam hook.",
    tip: "Compare the pay with similar roles on trusted job sites.",
  },
  {
    title: "No experience, work from home", severity: "medium", weight: 15,
    pattern: /no experience( needed| required)?|without (any )?experience|no (qualification|skills?) (needed|required)|work from home|work from anywhere|part[- ]time from home/gi,
    detail: "Remote roles with no requirements are often used to attract many victims.",
    tip: "Look for a clear role, skills list and interview process.",
  },
  {
    title: "Urgent or pressuring language", severity: "medium", weight: 15,
    pattern: /\burgent(ly)?\b|apply (now|immediately|today)|limited (seats|slots|vacancies|positions)|\bhurry\b|last chance|within 24 hours/gi,
    detail: "Pressure stops you from checking details.",
    tip: "Take your time. Genuine recruiters will wait while you verify.",
  },
  {
    title: "Chat-app-only contact", severity: "medium", weight: 15,
    pattern: /\bwhatsapp\b|\btelegram\b|signal app|text us on/gi,
    detail: "Scammers move conversations to private chat apps to avoid detection.",
    tip: "Ask for an interview on official email or a video call.",
  },
  {
    title: "Personal email address", severity: "medium", weight: 15,
    pattern: /[\w.+-]+@(gmail|yahoo|outlook|hotmail|rediffmail|proton(mail)?|aol|icloud)\.\w+/gi,
    detail: "Companies normally recruit from their own domain.",
    tip: "Check that the sender's email matches the company website.",
  },
  {
    title: "Shortened link", severity: "medium", weight: 15,
    pattern: /\b(bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy|cutt\.ly|shorturl\.at|is\.gd)\/\S*/gi,
    detail: "Short links hide where you are really going.",
    tip: "Do not open short links from unknown recruiters. Ask for the full company careers page.",
  },
  {
    title: "Email does not match the job link", severity: "medium", weight: 15,
    getMatches: emailDoesNotMatchLink,
    detail: "The recruiter's email domain is different from the website of the job post.",
    tip: "Confirm the recruiter on the company's official website or LinkedIn page.",
  },
  {
    title: "No company details", severity: "medium", weight: 15,
    test: hasNoCompanyDetails,
    detail: "The posting does not name a company or website.",
    tip: "Search for the company and confirm it really is hiring.",
  },
  {
    title: "Vague or very short description", severity: "low", weight: 10,
    test: isTooShort,
    detail: "Responsibilities are unclear or missing.",
    tip: "Ask for a written job description before continuing.",
  },
];

export function levelOf(score) {
  if (score < 34) return "low";
  if (score < 67) return "medium";
  return "high";
}

function runRules(data) {
  const fullText = [data.text, data.email, data.url].filter(Boolean).join("\n");
  const warnings = [];

  for (const rule of rules) {
    let matches = [];
    let found = false;

    if (rule.pattern) {
      matches = findAll(fullText, rule.pattern);
      found = matches.length > 0;
    } else if (rule.getMatches) {
      matches = rule.getMatches(data);
      found = matches.length > 0;
    } else if (rule.test) {
      found = rule.test(data);
    }

    if (found) {
      warnings.push({
        title: rule.title,
        severity: rule.severity,
        detail: rule.detail,
        matches: matches,
        weight: rule.weight,
        tip: rule.tip,
      });
    }
  }

  const order = { high: 0, medium: 1, low: 2 };
  warnings.sort((a, b) => {
    if (order[a.severity] !== order[b.severity]) return order[a.severity] - order[b.severity];
    return b.weight - a.weight;
  });
  return warnings;
}

function getWords(text) {
  const cleaned = String(text)
    .slice(0, 15000)
    .toLowerCase()
    .replace(/https?:\/\/\S+|www\.\S+|\b[a-z0-9-]+\.(ly|co|gl|gy|ee|is)\/\S*/g, " urltoken ")
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, " emailtoken ")
    .replace(/\d+/g, " numtoken ");

  const all = cleaned.match(/[a-z$₹]+/g) || [];
  const words = all.filter((w) => w.length > 1 || w === "$" || w === "₹");

  const pairs = [];
  for (let i = 0; i < words.length - 1; i++) {
    pairs.push(words[i] + "_" + words[i + 1]);
  }
  return words.concat(pairs);
}

export function createClassifier() {
  const scamCount = new Map();
  const legitCount = new Map();
  const vocabulary = new Set();
  let scamTotal = 0;
  let legitTotal = 0;

  function learn(examples, counts) {
    let total = 0;
    for (const example of examples) {
      for (const word of getWords(example)) {
        counts.set(word, (counts.get(word) || 0) + 1);
        vocabulary.add(word);
        total++;
      }
    }
    return total;
  }

  scamTotal = learn(scamExamples, scamCount);
  legitTotal = learn(legitExamples, legitCount);

  function predict(text) {
    const words = getWords(text);
    if (words.length === 0) return 50;

    let logOdds = 0;
    for (const word of words) {
      const scamChance = ((scamCount.get(word) || 0) + 1) / (scamTotal + vocabulary.size);
      const legitChance = ((legitCount.get(word) || 0) + 1) / (legitTotal + vocabulary.size);
      logOdds += Math.log(scamChance / legitChance);
    }

    const confidence = Math.min(1, words.length / 60);
    const z = (logOdds / words.length) * 10 * confidence;
    return Math.round(100 / (1 + Math.exp(-z)));
  }

  return { predict };
}

export function analyze(input, classifier) {
  const data = { text: input.text, email: input.email || "", url: input.url || "" };
  const warnings = runRules(data);

  let ruleScore = 0;
  for (const w of warnings) ruleScore += w.weight;
  if (ruleScore > 100) ruleScore = 100;

  const fullText = [data.text, data.email, data.url].filter(Boolean).join("\n");
  const mlScore = classifier.predict(fullText);

  let score = Math.round(ruleScore * 0.6 + mlScore * 0.4);

  const highCount = warnings.filter((w) => w.severity === "high").length;
  if (highCount >= 2 && score < 70) score = 70;
  if (highCount === 1 && score < 50) score = 50;

  const recommendations = [];
  for (const w of warnings) {
    if (!recommendations.includes(w.tip)) recommendations.push(w.tip);
  }
  if (recommendations.length === 0) {
    recommendations.push("No major warning signs found. Still confirm the company on its official website before sharing personal details.");
  }

  return {
    score: score,
    level: levelOf(score),
    ruleScore: ruleScore,
    mlScore: mlScore,
    warnings: warnings.map((w) => ({ title: w.title, detail: w.detail, severity: w.severity, matches: w.matches })),
    recommendations: recommendations,
  };
}
