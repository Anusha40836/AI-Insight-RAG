import React, { useState, useEffect, useRef } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function App() {
  const [charts, setCharts] = useState([]);
  const [selectedChart, setSelectedChart] = useState(null);
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem("multiChartMessages");
    return saved ? JSON.parse(saved) : {};
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [chartColors, setChartColors] = useState({});
  const messagesEndRef = useRef(null);

  // Generate distinct colors using golden angle
  const getChartColor = (index) => {
    const hue = (index * 137.508) % 360;
    return `hsl(${hue}, 65%, 50%)`;
  };

  // Fetch all registered charts
  useEffect(() => {
    fetch("http://localhost:5000/charts")
      .then(res => res.json())
      .then(data => {
        const chartsArray = Object.values(data);
        setCharts(chartsArray);
        if (chartsArray.length > 0) setSelectedChart(chartsArray[0]);

        // Assign colors dynamically
        const colorsMap = {};
        chartsArray.forEach((chart, idx) => {
          colorsMap[chart.chartId] = getChartColor(idx);
        });
        setChartColors(colorsMap);
      })
      .catch(err => console.error(err));
  }, []);

  // Scroll to bottom when messages for selected chart change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages[selectedChart?.chartId]]);

  // Persist messages in localStorage
  useEffect(() => {
    localStorage.setItem("multiChartMessages", JSON.stringify(messages));
  }, [messages]);

  // Clear input on chart switch
  useEffect(() => {
    setInput("");
  }, [selectedChart]);

  const sendMessage = async () => {
    if (!input.trim() || !selectedChart) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMessage = { role: "user", text: input, time: timestamp };
    setMessages(prev => ({
      ...prev,
      [selectedChart.chartId]: [...(prev[selectedChart.chartId] || []), userMessage]
    }));
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/chat/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chartId: selectedChart.chartId, question: input })
      });
      const data = await res.json();
      const botMessage = {
        role: "bot",
        text: data.answer || "No answer received",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      setMessages(prev => ({
        ...prev,
        [selectedChart.chartId]: [...(prev[selectedChart.chartId] || []), botMessage]
      }));
    } catch (err) {
      console.error(err);
      const errorMessage = {
        role: "bot",
        text: "Error fetching answer",
        time: timestamp
      };
      setMessages(prev => ({
        ...prev,
        [selectedChart.chartId]: [...(prev[selectedChart.chartId] || []), errorMessage]
      }));
    }

    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div style={{ width: "700px", margin: "50px auto", fontFamily: "sans-serif" }}>
      <h2>InsightRAG Multi-Chart Viewer</h2>

      {/* Chart Selector */}
      <select
        value={selectedChart?.chartId || ""}
        onChange={e => {
          const chart = charts.find(c => c.chartId === e.target.value);
          setSelectedChart(chart);
        }}
        style={{ padding: "8px", marginBottom: "20px", borderRadius: "5px" }}
      >
        {charts.map(c => (
          <option key={c.chartId} value={c.chartId}>
            {c.title}
          </option>
        ))}
      </select>

      {/* Chart Display */}
      {selectedChart && (
        <Bar
          data={{
            labels: selectedChart.xAxis.values,
            datasets: [
              {
                label: selectedChart.yAxis.label,
                data: selectedChart.yAxis.values,
                backgroundColor: chartColors[selectedChart.chartId] || "#007bff"
              }
            ]
          }}
          options={{ responsive: true }}
        />
      )}

      {/* Chat Interface */}
      <div style={{ marginTop: "30px" }}>
        {selectedChart && (
          <h3 style={{ marginBottom: "10px" }}>Chat for: {selectedChart.title}</h3>
        )}
        <div
          style={{
            border: "1px solid #ccc",
            padding: "10px",
            height: "350px",
            overflowY: "auto",
            borderRadius: "5px",
            backgroundColor: "#f9f9f9"
          }}
        >
          {selectedChart &&
            (messages[selectedChart.chartId] || []).map((msg, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                  marginBottom: "10px"
                }}
              >
                <div style={{ maxWidth: "70%" }}>
                  <div
                    style={{
                      display: "inline-block",
                      padding: "8px 12px",
                      borderRadius: "15px",
                      backgroundColor: msg.role === "user"
                        ? chartColors[selectedChart.chartId] || "#007bff"
                        : "#e0e0e0",
                      color: msg.role === "user" ? "#fff" : "#000",
                      wordBreak: "break-word"
                    }}
                  >
                    {msg.text}
                  </div>
                  <div style={{
                    fontSize: "10px",
                    color: "#666",
                    marginTop: "2px",
                    textAlign: msg.role === "user" ? "right" : "left"
                  }}>
                    {msg.time}
                  </div>
                </div>
              </div>
            ))}
          {loading && <p style={{ fontStyle: "italic", color: "#666" }}>Bot is typing...</p>}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div style={{ marginTop: "10px", display: "flex" }}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about the chart..."
            style={{ flex: 1, padding: "8px", borderRadius: "5px", border: "1px solid #ccc" }}
          />
          <button
            onClick={sendMessage}
            style={{
              padding: "8px 15px",
              marginLeft: "10px",
              borderRadius: "5px",
              border: "none",
              backgroundColor: "#007bff",
              color: "#fff"
            }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
