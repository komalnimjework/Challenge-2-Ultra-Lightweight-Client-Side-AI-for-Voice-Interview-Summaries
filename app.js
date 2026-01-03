import { pipeline } from "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.1";

// -----------------------------
// Load ONNX model (≈22MB)
// -----------------------------
const loadStart = performance.now();
const summarizer = await pipeline(
  "summarization",
  "Xenova/distilbart-cnn-6-6",
  { quantized: true } // faster, smaller
);
const loadTime = (performance.now() - loadStart).toFixed(1);

// -----------------------------
const transcriptBox = document.getElementById("transcript");
const summaryBox = document.getElementById("summary");
const fillerBox = document.getElementById("filler");
const metricsBox = document.getElementById("metrics");

let lastInputTime = Date.now();
let fillerUsed = false;

// -----------------------------
// Filler phrases (contextual style)
// -----------------------------
const fillers = [
  "Let me think about that for a moment.",
  "That’s an interesting question.",
  "One key point to consider here is.",
  "Let me briefly explain this."
];

// -----------------------------
// Pause Detection (3s)
// -----------------------------
setInterval(() => {
  if (Date.now() - lastInputTime > 3000 && !fillerUsed) {
    const filler = fillers[Math.floor(Math.random() * fillers.length)];
    fillerBox.innerText = filler;
    speechSynthesis.speak(new SpeechSynthesisUtterance(filler));
    fillerUsed = true;
  }
}, 500);

// -----------------------------
// Real-time summarization
// -----------------------------
transcriptBox.addEventListener("input", async () => {
  lastInputTime = Date.now();
  fillerUsed = false;

  const text = transcriptBox.value;
  if (text.split(" ").length < 30) return;

  const start = performance.now();

  const result = await summarizer(text, {
    max_length: 40,
    min_length: 15
  });

  const latency = (performance.now() - start).toFixed(1);

  summaryBox.innerText = result[0].summary_text;
  metricsBox.innerText =
    `Model load: ${loadTime} ms | Inference: ${latency} ms`;
});
