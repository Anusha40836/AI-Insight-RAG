InsightRAG – Chart-Aware Conversational Analytics (POC)
Overview

InsightRAG is a Proof of Concept (POC) that enables users to ask natural-language questions about charts and receive accurate, context-aware answers.

Instead of relying on OCR or UI scraping, this system uses a Retrieval-Augmented Generation (RAG) approach, where chart data is converted into semantic embeddings and queried using cosine similarity before passing context to a Large Language Model (LLM).

Key Features

Multi-chart support with dynamic chart selection

Chatbot interface scoped to each chart

RAG-based answers grounded strictly in chart data

Semantic similarity matching using cosine similarity

Persistent chat history per chart (localStorage)

Fallback embeddings for development and quota limits

Clean separation of frontend and backend responsibilities

Tech Stack
Frontend

React

Chart.js (Bar charts)

Fetch API

localStorage

Backend

Node.js

Express

OpenAI Embeddings API

OpenAI Chat Completions API

Architecture (High Level)
User
  ↓
React Frontend (Charts + Chat UI)
  ↓
Express Backend (RAG Logic)
  ↓
OpenAI Embeddings + LLM

How It Works (Flow)

Chart Registration

Chart metadata (labels, values, title) is sent to the backend.

Chart data is converted into plain English text.

An embedding is generated and stored for retrieval.

Chart Visualization

Frontend fetches all registered charts.

User selects a chart and it is rendered using Chart.js.

Question Answering

User asks a question about the selected chart.

Backend generates an embedding for the question.

Cosine similarity checks relevance between chart and question.

Relevant chart context is passed to the LLM.

LLM responds strictly based on chart data.

Chat Persistence

Messages are stored per chart in localStorage.

Switching charts switches conversation context.

Why RAG (Instead of OCR + Selenium)
OCR + Selenium	InsightRAG
Reads pixels	Reads structured data
UI-dependent	UI-agnostic
Fragile	Scalable and reliable
No semantics	Semantic understanding

This approach is more accurate, maintainable, and production-ready.

API Endpoints
Register Chart
POST /chart/register

Get All Charts
GET /charts

Ask Question
POST /chat/ask

Example Questions

Which month has the highest sales?

What trend does this chart show?

Compare January and March values.

Is there a decline in any period?

Current Limitations (POC Scope)

In-memory storage (no database)

Single chart type (Bar)

No authentication

No streaming responses

Possible Enhancements

Vector database (FAISS / Pinecone)

Support for multiple chart types

Streaming LLM responses

Backend persistence (MongoDB)

Role-based access control

Summary

InsightRAG demonstrates how Retrieval-Augmented Generation can be applied to data visualization, enabling conversational analytics without relying on OCR or UI scraping. It showcases a scalable, semantic-first approach to chart understanding using modern LLM tooling.