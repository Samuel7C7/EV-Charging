import fs from "node:fs";

const API_TOKEN = process.env.API_TOKEN;
const API_WB_SNR = process.env.API_WB_SNR;

if (!API_TOKEN || !API_WB_SNR) {
  throw new Error("Missing API_TOKEN or API_WB_SNR secret");
}

const serial = encodeURIComponent(API_WB_SNR);
const token = encodeURIComponent(API_TOKEN);
const url = `https://${serial}.api.v3.go-e.io/api/status?token=${token}`;

const res = await fetch(url);
if (!res.ok) throw new Error(`API request failed: ${res.status}`);

const payload = await res.json();

// Total energy for key 0 (Samuel) converted from Wh to kWh
const rawEnergy = payload.cards?.[0]?.energy;
const value = Number((rawEnergy / 1000).toFixed(2));
if (Number.isNaN(value)) {
  throw new Error(`Invalid energy value for cards[0]: ${rawEnergy}`);
}

const filePath = "data/history.json";
const history = JSON.parse(fs.readFileSync(filePath, "utf8"));
const today = new Date().toISOString().slice(0, 10);

const existingIndex = history.findIndex((entry) => entry.date === today);
const point = { date: today, value };
if (existingIndex >= 0) {
  history[existingIndex] = point;
} else {
  history.push(point);
}

fs.writeFileSync(filePath, JSON.stringify(history, null, 2) + "\n");
