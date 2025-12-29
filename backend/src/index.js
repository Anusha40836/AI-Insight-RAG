import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const chartsStore = {};         // chartId => chart object
const embeddingsStore = {};     // chartId => { text, embedding }
const questionCache = {};       // chartId => { questionText: embedding }

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Convert chart to plain text for RAG
function chartToText(chart) {
  const { title, description, xAxis, yAxis } = chart;
  const xLabels = xAxis.values.join(", ");
  const yValues = yAxis.values.join(", ");
  return `${title}: ${description}. ${yAxis.label} across ${xAxis.label}s. Labels: ${xLabels}. Values: ${yValues}.`;
}

// Cosine similarity
function cosineSim(a, b) {
  const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const normA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const normB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dot / (normA * normB);
}

// Health
app.get("/health", (req, res) => res.json({ status: "Backend is running" }));

// Register chart
app.post("/chart/register", async (req, res) => {
  const chart = req.body;
  if (!chart.chartId) return res.status(400).json({ error: "chartId required" });

  chartsStore[chart.chartId] = chart;

  const textChunk = chartToText(chart);

  try {
    // Try real embedding first
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: textChunk
    });
    const embedding = response.data[0].embedding;
    embeddingsStore[chart.chartId] = { text: textChunk, embedding };
    console.log(`Real embedding generated for chart ${chart.chartId}`);
    res.json({ message: "Chart registered with real embedding", chartId: chart.chartId });
  } catch (err) {
    console.warn(`Real embedding failed, using dummy embedding: ${err.message}`);
    // Fallback: dummy embedding for POC
    const dummyEmbedding = Array(1536).fill(0.01);
    embeddingsStore[chart.chartId] = { text: textChunk, embedding: dummyEmbedding };
    console.log(`Dummy embedding stored for chart ${chart.chartId}`);
    res.json({ message: "Chart registered with fallback dummy embedding", chartId: chart.chartId });
  }

  // Initialize question cache
  questionCache[chart.chartId] = {};
});


// Chat endpoint
app.post("/chat/ask", async (req, res) => {
  const { chartId, question } = req.body;
  if (!chartId || !question) return res.status(400).json({ error: "chartId and question required" });

  const chart = chartsStore[chartId];
  if (!chart) return res.status(404).json({ error: "Chart not found" });

  const chartData = embeddingsStore[chartId];
  if (!chartData) return res.status(500).json({ error: "Chart embedding missing" });

  // Check cache for question embedding
  // Check cache for question embedding
if (!questionCache[chartId][question]) {
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: question
    });
    questionCache[chartId][question] = response.data[0].embedding;
  } catch (err) {
    console.warn(`Question embedding failed, using dummy embedding: ${err.message}`);
    // Fallback: dummy embedding
    questionCache[chartId][question] = Array(1536).fill(0.01);
  }
}


  const questionEmbedding = questionCache[chartId][question];

  // Simple similarity (single chunk, so trivial)
  const similarity = cosineSim(chartData.embedding, questionEmbedding);

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant. Answer questions ONLY based on the provided chart data."
        },
        { role: "user", content: `Context: ${chartData.text}` },
        { role: "user", content: `Question: ${question}` }
      ]
    });

    const answer = completion.choices[0].message.content;
    res.json({ answer, similarity });
  } catch (err) {
    console.error("LLM call failed:", err.message);
    res.status(500).json({ error: "LLM call failed" });
  }
});

// Debug endpoint
app.get("/charts", (req, res) => res.json(chartsStore));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
