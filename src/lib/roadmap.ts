// The 8-week AI roadmap: tool calling → embeddings → RAG → agents → MCP → capstone.
// It starts at week 1, day 3. Six days a week; day 7 is free for rest or catching up.

import type { LearnBlock, LearnDay, LearnTask } from "./learn";

const t = (text: string, mins: number, url?: string): LearnTask => ({ text, mins, url });

const R = {
  venv: "https://docs.python.org/3/library/venv.html",
  groqChat: "https://console.groq.com/docs/text-chat",
  groqTools: "https://console.groq.com/docs/tool-use/overview",
  readme: "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
  word2vec: "https://jalammar.github.io/illustrated-word2vec/",
  sbert: "https://www.sbert.net/",
  chunking: "https://www.pinecone.io/learn/chunking-strategies/",
  splitters: "https://docs.langchain.com/oss/python/integrations/splitters",
  chroma: "https://docs.trychroma.com/docs/overview/introduction",
  pypdf: "https://pypi.org/project/pypdf/",
  streamlit: "https://docs.streamlit.io/develop/tutorials/chat-and-llm-apps/build-conversational-apps",
  bm25: "https://github.com/dorianbrown/rank_bm25",
  cross: "https://www.sbert.net/docs/cross_encoder/usage/usage.html",
  hyde: "https://arxiv.org/abs/2212.10496",
  react: "https://arxiv.org/abs/2210.03629",
  tavily: "https://docs.tavily.com/",
  mcpArch: "https://modelcontextprotocol.io/docs/learn/architecture",
  mcpConnect: "https://modelcontextprotocol.io/docs/develop/connect-local-servers",
  mcpBuild: "https://modelcontextprotocol.io/docs/develop/build-server",
  mcpPython: "https://github.com/modelcontextprotocol/python-sdk",
  inspector: "https://github.com/modelcontextprotocol/inspector",
  mermaid: "https://mermaid.live/",
};

/** Week and weekday that the roadmap's first day falls on. */
const FIRST = { week: 1, day: 3 };

type Spec = { topic: string; tasks: LearnTask[]; check: string; out?: string; build?: boolean };

/** Build a week. Calendar days count from week 1 day 3, so day 7 of each week stays empty. */
const week = (n: number, name: string, specs: Spec[], from = 1): LearnBlock => ({
  id: `w${n}`,
  name,
  days: specs.map((s, i): LearnDay => {
    const d = from + i;
    return { ...s, day: (n - FIRST.week) * 7 + d - FIRST.day + 1, id: `r${n}.${d}`, label: `Week ${n} · Day ${d}` };
  }),
});

export const ROADMAP_BLOCKS: LearnBlock[] = [
  week(1, "LLM basics + tool calling", [
    { topic: "Conversation memory", out: "Working terminal chatbot with memory", check: "Explain why the model forgets everything unless you resend the messages.", tasks: [
      t("Set up a Python virtual environment and a free LLM API key in .env", 20, R.venv),
      t("Build a terminal chatbot that keeps the chat history as a list of messages", 45, R.groqChat),
      t("Add a system prompt and see how it changes the replies", 15),
      t("Tell it your name, then ask for it three turns later", 15),
    ] },
    { topic: "Tool calling basics", out: "Agent that can use a calculator tool", check: "Draw the loop: model asks for a tool → your code runs it → result goes back → answer.", tasks: [
      t("Read how function calling works", 25, R.groqTools),
      t("Write a calculator function and describe it with a JSON schema", 30),
      t("Run the tool when the model asks, and send the result back", 45),
    ] },
    { topic: "Multiple tools", out: "Multi-tool agent", check: "Say what makes the model choose one tool over another.", tasks: [
      t("Add a current-time tool and a simple notes or weather tool", 45),
      t("Let the model decide which tool to use, and print each choice", 25),
      t("Try 10 questions, including 2 that need no tool", 25),
    ] },
    { topic: "Mini project + GitHub", build: true, out: "Repo: llm-tool-calling-chatbot", check: "Someone else can run it from your README alone.", tasks: [
      t("Combine the chatbot, memory and tools into one clean project", 60),
      t("Write a good README: what it does, setup, example chat", 30, R.readme),
      t("Check .env is in .gitignore, then push to GitHub", 15),
    ] },
  ], FIRST.day),
  week(2, "Embeddings + vector database", [
    { topic: "Understanding embeddings", out: "Simple similarity script", check: "Explain cosine similarity without using a formula.", tasks: [
      t("Learn what embeddings are", 35, R.word2vec),
      t("Embed 10 sentences with sentence-transformers", 30, R.sbert),
      t("Compare similarity scores and note one surprising pair", 25),
    ] },
    { topic: "Chunking strategies", out: "Chunking function", check: "Say what goes wrong when chunks are too small and too big.", tasks: [
      t("Read about recursive and token-based splitting", 25, R.chunking),
      t("Write a text splitter with chunk size and overlap", 45, R.splitters),
      t("Try sizes 300, 500 and 800 with overlap on the same text", 30),
    ] },
    { topic: "Vector store (Chroma)", out: "Working vector search", check: "Say what Chroma stores for each chunk.", tasks: [
      t("Install Chroma and create a collection that is saved to disk", 25, R.chroma),
      t("Store documents with their embeddings and metadata", 30),
      t("Run 5 similarity searches and check the top 3 results", 30),
    ] },
    { topic: "Full ingestion pipeline", out: "Complete search pipeline", check: "Name the 4 steps from a file to a search result.", tasks: [
      t("Load several text and PDF files", 30, R.pypdf),
      t("Join it up: load → chunk → embed → store in Chroma", 45),
      t("Search across all the files and print the source of each hit", 25),
    ] },
    { topic: "Clean up the code", build: true, out: "Readable, commented code", check: "Each file does one job and you can say what it is.", tasks: [
      t("Refactor into load, chunk, embed and search functions", 60),
      t("Add comments that say why, not what", 25),
    ] },
    { topic: "README + GitHub", build: true, out: "Repo: embeddings-and-vector-search", check: "Your README says which chunk size you chose and why.", tasks: [
      t("Write the README with setup steps and sample searches", 40, R.readme),
      t("Run it in a fresh folder to test the steps, then push", 30),
    ] },
  ]),
  week(3, "Basic RAG (most important)", [
    { topic: "RAG flow", out: "First working RAG", check: "Draw RAG from question to answer from memory.", tasks: [
      t("Connect week 2's search to the LLM", 40),
      t("Put the retrieved chunks into the prompt", 30),
      t("Ask 5 questions with and without retrieval and compare", 25),
    ] },
    { topic: "Better prompting + citations", out: "Answers with citations", check: "It says “I don't know” when the answer isn't in your files.", tasks: [
      t("Make the model answer only from the context", 30),
      t("Make it cite the source of each claim", 40),
      t("Test 3 questions your documents can't answer", 20),
    ] },
    { topic: "PDF support", out: "Multi-document RAG", check: "Each citation shows the file name and page.", tasks: [
      t("Add PDF loading with pypdf", 35, R.pypdf),
      t("Support multiple files, keeping file name and page as metadata", 40),
      t("Ask one question that needs two different PDFs", 15),
    ] },
    { topic: "Simple UI", out: "Chat UI", check: "Say why Streamlit needs session state to keep the chat.", tasks: [
      t("Build a Streamlit chat page", 50, R.streamlit),
      t("Add file upload and show the sources under each answer", 45),
    ] },
    { topic: "Polish the project", build: true, out: "Clean code + sample documents", check: "It handles an empty file and a missing key without crashing.", tasks: [
      t("Clean the code and handle the common errors", 55),
      t("Add sample documents that are safe to share", 20),
    ] },
    { topic: "README + GitHub", build: true, out: "Repo: basic-rag-chatbot", check: "Explain the whole project in 2 minutes, out loud.", tasks: [
      t("Write the README with instructions and a screenshot", 45, R.readme),
      t("Test the setup from scratch, then push", 30),
    ] },
  ]),
  week(4, "Better RAG", [
    { topic: "Hybrid search", out: "Vector + keyword search", check: "Give a query where keyword search beats vector search.", tasks: [
      t("Add BM25 keyword search over your chunks", 40, R.bm25),
      t("Merge the BM25 and vector results into one ranking", 40),
      t("Compare the three on 5 questions", 20),
    ] },
    { topic: "Re-ranking", out: "Cross-encoder re-ranker", check: "Say why you re-rank 20 chunks and not every chunk.", tasks: [
      t("Read how a cross-encoder differs from an embedding model", 25, R.cross),
      t("Fetch the top 20 chunks, re-rank them and keep the best 5", 45),
      t("Measure how much time it adds", 15),
    ] },
    { topic: "Query transformation", out: "Multi-query or HyDE retrieval", check: "Explain HyDE in two lines.", tasks: [
      t("Read the HyDE abstract and intro", 20, R.hyde),
      t("Build one: multi-query or HyDE", 50),
      t("Test it on vague questions", 20),
    ] },
    { topic: "Evaluation", out: "10–15 test questions with scores", check: "Say what recall@5 measures.", tasks: [
      t("Write 10–15 test questions with the chunk that answers each", 45),
      t("Measure retrieval quality (recall@5) for each method", 45),
    ] },
    { topic: "Upgrade the week 3 project", build: true, out: "Better retrieval in basic-rag-chatbot", check: "Every technique you kept improved a score.", tasks: [
      t("Add hybrid search and re-ranking to your RAG", 60),
      t("Keep the query transformation only if it raised the score", 25),
    ] },
    { topic: "Show the improvement", build: true, out: "Before/after scores in the README", check: "Quote your before and after recall from memory.", tasks: [
      t("Run the test questions on the old and new versions", 30),
      t("Add a before/after table to the README and push", 35),
    ] },
  ]),
  week(5, "Agentic RAG", [
    { topic: "Agent loop", out: "Basic ReAct-style agent", check: "Say what stops the loop from running forever.", tasks: [
      t("Read the ReAct abstract and intro", 20, R.react),
      t("Build the loop: think → act → observe → repeat", 60),
      t("Add a maximum number of steps", 10),
    ] },
    { topic: "Routing logic", out: "Agent that picks documents or web", check: "Give one question for each route and one that needs both.", tasks: [
      t("Turn your document search into a tool", 30),
      t("Let the agent decide: documents or web (use a fake web tool today)", 40),
      t("Test 10 questions and count the wrong routes", 20),
    ] },
    { topic: "Web search tool", out: "Working web search", check: "Say why text from a web page must not be trusted as instructions.", tasks: [
      t("Connect Tavily, Serper or DuckDuckGo search", 40, R.tavily),
      t("Return title, link and snippet for each result", 25),
      t("Handle timeouts and empty results", 20),
    ] },
    { topic: "Full agentic system", out: "Agent with sources + memory", check: "Trace one answer step by step from the logs.", tasks: [
      t("Combine routing, document search, web search and memory", 60),
      t("Show sources for both documents and web pages", 30),
    ] },
    { topic: "Clean version", build: true, out: "Tidy project with logs", check: "You can add a new tool by changing one place.", tasks: [
      t("Refactor the agent, tools and memory into separate files", 60),
      t("Log every step the agent takes", 20),
    ] },
    { topic: "README + GitHub", build: true, out: "Repo: agentic-rag-assistant", check: "Explain when an agent is worse than plain RAG.", tasks: [
      t("Write the README with a diagram of the agent loop", 45, R.mermaid),
      t("Test the setup from scratch, then push", 30),
    ] },
  ]),
  week(6, "MCP basics", [
    { topic: "MCP concepts", out: "One-page notes with a diagram", check: "Say who runs a tool: the host, the client or the server.", tasks: [
      t("Read about host, client, server, tools and resources", 45, R.mcpArch),
      t("Draw how they connect, using Claude as the host", 20),
    ] },
    { topic: "Use existing servers", out: "One official server connected", check: "Say what the server can reach on your computer.", tasks: [
      t("Connect Claude Desktop or Cursor to an official MCP server", 40, R.mcpConnect),
      t("Limit it to one test folder and ask it to use the tools", 30),
    ] },
    { topic: "Build your first server", out: "Calculator or notes server", check: "Say what the tool's description is used for.", tasks: [
      t("Follow the server quickstart in Python", 40, R.mcpBuild),
      t("Make your own calculator or notes server", 45, R.mcpPython),
    ] },
    { topic: "Connect & test", out: "Successful tool calls", check: "Say where you look first when a server won't connect.", tasks: [
      t("Test every tool with MCP Inspector", 30, R.inspector),
      t("Connect the server to Claude Desktop or Cursor and call its tools", 35),
      t("Break it on purpose and read the error", 15),
    ] },
    { topic: "Plan and build a better server", build: true, out: "A useful personal MCP server", check: "You would really use it every week.", tasks: [
      t("Pick something useful to you and list 3 tools for it", 20),
      t("Build the tools with clear names, inputs and errors", 70),
    ] },
    { topic: "Finish it + GitHub", build: true, out: "Personal MCP server on GitHub", check: "Someone can connect it using only your README.", tasks: [
      t("Test it in a real chat and fix what confused the model", 40),
      t("Write the README with the config snippet, then push", 35),
    ] },
  ]),
  week(7, "MCP + RAG (high value)", [
    { topic: "Design the tools", out: "List of tools with inputs and outputs", check: "Say why search_docs returns chunk ids.", tasks: [
      t("Plan search_docs, get_chunk and list_documents", 45),
      t("Write the input, output and error for each", 30),
    ] },
    { topic: "Design the project", out: "Folder layout + architecture sketch", check: "Say which parts of your RAG stay the same.", tasks: [
      t("Decide what to reuse from your RAG project", 30),
      t("Sketch the architecture and folder layout", 35, R.mermaid),
    ] },
    { topic: "Build: search_docs", out: "search_docs working over MCP", check: "Results include the file, page and chunk id.", tasks: [
      t("Set up the server and load your existing index", 40, R.mcpPython),
      t("Build search_docs and test it in MCP Inspector", 50, R.inspector),
    ] },
    { topic: "Build: get_chunk + list_documents", out: "Your RAG as an MCP server", check: "A wrong chunk id gives a helpful error.", tasks: [
      t("Build get_chunk and list_documents", 50),
      t("Handle bad ids, empty searches and a missing index", 30),
    ] },
    { topic: "Test with real questions", out: "Tested in Claude or Cursor", check: "Name one thing you changed because of the test.", tasks: [
      t("Connect it to Claude or Cursor", 20, R.mcpConnect),
      t("Ask 10 real questions and check the sources", 40),
      t("Improve the tool descriptions where it chose badly", 25),
    ] },
    { topic: "Polish + GitHub", build: true, out: "Repo: rag-as-mcp-server", check: "Explain why MCP helps here compared with a chat app.", tasks: [
      t("Write an excellent README: setup, tools, example chat, diagram", 55, R.readme),
      t("Test the setup from scratch, then push", 30),
    ] },
  ]),
  week(8, "Capstone + portfolio polish", [
    { topic: "Plan the capstone", build: true, out: "One-page plan", check: "Say in one sentence who it helps and how.", tasks: [
      t("Pick the best parts of your repos for one strong project", 40),
      t("List what to keep, what to drop and what's missing", 30),
    ] },
    { topic: "Combine the parts", build: true, out: "One working project", check: "The main flow works end to end.", tasks: [
      t("Bring the parts together into one project", 90),
      t("Run your week 4 test questions on it", 20),
    ] },
    { topic: "Memory, UI + error handling", build: true, out: "A project that survives bad input", check: "Nothing crashes when you try to break it.", tasks: [
      t("Add memory and improve the UI", 60),
      t("Handle missing keys, bad files and rate limits", 35),
    ] },
    { topic: "README + architecture diagram", build: true, out: "Professional README", check: "A recruiter gets it in 30 seconds.", tasks: [
      t("Draw the architecture diagram", 35, R.mermaid),
      t("Write the README: problem, demo, diagram, setup, results", 50, R.readme),
    ] },
    { topic: "Demo video", build: true, out: "1–2 minute demo video", check: "It shows the result in the first 15 seconds.", tasks: [
      t("Write a short script: problem, demo, how it works", 25),
      t("Record a 1–2 minute demo and link it in the README", 45),
    ] },
    { topic: "Final GitHub cleanup", build: true, out: "Portfolio-ready GitHub profile", check: "Answer “tell me about this project” for each repo.", tasks: [
      t("Check every repo for secrets, dead files and broken setup steps", 40),
      t("Add descriptions and topics, then pin your best repos", 25),
      t("Write a resume line for each project", 25),
    ] },
  ]),
];
