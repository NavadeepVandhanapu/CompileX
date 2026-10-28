# CloudCompile — Architecture Specification

> **Title:** Online Compiler as a Cloud Service: A Cloud-Based Architecture for Multi-Language Code Compilation, Sandboxed Execution, and Visual Learning  
> **Platform Name:** CloudCompile  
> **Subtitle:** Online Compiler as a Cloud Service  
> **Tagline:** Write Anywhere. Compile in the Cloud.  
> **Document Status:** Architectural Baseline & Learning Environment Specification (Updated for Milestone 2 Approved Baseline)

---

## 1. System Overview and Goals

CloudCompile combines a production-grade cloud online compiler with an interactive programming-learning platform. It adheres to the primary architectural principles of the reference IEEE paper—asynchronous queue decoupling, disposable container sandboxing, persistent storage, and WebSocket streaming—while extending the environment to support pedagogical features:
1. **Multi-Language Sandboxed Compilation & Execution:** Secure, low-latency execution of Java, Python, C, and C++ code.
2. **Step-by-Step Program Execution Tracing:** Dynamic execution stepping displaying the active line, call stack, and variable states.
3. **Data Structure & Algorithm (DSA) Animations:** Visual representations of sorting, searching, linked lists, stacks, queues, trees, and graphs.
4. **Interactive Debugging:** Breakpoints, stepping controls, and variable inspection.
5. **Privacy-Conscious AI Code Explainer:** Modular code explanations, debugging suggestions, and computational complexity analysis ($O(n)$ time/space) without compromising privacy.
6. **Learning Exercises & Code Persistence:** Structured programming exercises and saved submission history.

### Guiding Architectural Principles
- **Strict Modularity:** Code editing, sandbox execution, execution tracing, DSA animation, and AI assistance reside behind clear abstractions.
- **Resource Discipline:** Fits on a modest personal laptop with zero paid cloud dependency during development; Docker containerization is required only during worker milestones (M5+).
- **Ground Truth & Scientific Integrity:** Traces and sandbox telemetry reflect genuine runtime metrics. Tracing overhead is measured, not assumed.
- **Privacy by Default:** AI features are strictly opt-in and decoupled from compilation. Source code is never forwarded to external third parties without explicit user configuration and consent.

---

## 2. High-Level Architecture Diagram

```mermaid
flowchart TD
    subgraph Presentation["Presentation Tier (React + Vite + Tailwind)"]
        UI["Code Editor (Monaco)"]
        WSClient["WebSocket Client (/ws/run/{id})"]
        DSACanvas["DSA Algorithm Canvas (Sorting, Search, Trees)"]
        TraceViewer["Step-by-Step Execution Stepper"]
        AIExplainer["AI Code Explainer & Complexity Drawer"]
    end

    subgraph Gateway["Application Tier (Spring Boot 3.4+)"]
        API["REST Gateway (/api/v1)"]
        Val["Validation & Quota Enforcer"]
        SubService["Submission Orchestrator"]
        TraceService["Execution Trace Coordinator"]
        ExerciseService["Learning Catalog Service"]
        AIService["AI Assistance Gateway (Decoupled/Opt-in)"]
        WSGateway["WebSocket Live Relay"]
        DB[(PostgreSQL)]
    end

    subgraph Messaging["Message Broker (RabbitMQ)"]
        RMQ_EX["compile.exchange (Direct/Topic)"]
        RMQ_Q["compile.submissions.queue"]
        RMQ_TRACE_Q["compile.trace.queue"]
        RMQ_DLQ["compile.submissions.dlq"]
    end

    subgraph Execution["Execution Tier (Worker Engine)"]
        Worker["Worker Daemon (Concurrency Controlled)"]
        TraceWorker["Tracing Worker Adapter"]
        MockWorker["Mock Fallback Worker (Dev Mode)"]
    end

    subgraph Sandboxes["Isolation Tier (Disposable Docker Containers)"]
        SB_Java["Java Sandbox (JDI / Tracer Agent)"]
        SB_Py["Python Sandbox (sys.settrace)"]
        SB_C["C Sandbox (GDB/MI)"]
        SB_Cpp["C++ Sandbox (GDB/MI)"]
    end

    subgraph ExternalAI["External AI Provider (Optional / Decoupled)"]
        OllamaLocal["Local Ollama (Offline / Free)"]
        CloudLLM["Cloud LLM (Opt-in / API Key Required)"]
    end

    subgraph Telemetry["Observability"]
        Prom["Prometheus Metrics"]
        Graf["Grafana Dashboards"]
    end

    UI -->|"POST /api/v1/submissions"| API
    UI -->|"POST /api/v1/submissions/trace"| API
    UI -->|"GET /api/v1/exercises"| API
    AIExplainer -.->|"POST /api/v1/ai/explain (Opt-in)"| AIService
    AIService -.-> OllamaLocal
    AIService -.-> CloudLLM

    WSClient <-->|"Live stdout & Trace steps"| WSGateway
    API --> Val --> SubService
    SubService -->|"Persist (QUEUED)"| DB
    SubService -->|"Publish Submission"| RMQ_EX
    RMQ_EX --> RMQ_Q
    RMQ_EX --> RMQ_TRACE_Q
    RMQ_Q -.->|"Max Retries"| RMQ_DLQ

    RMQ_Q --> Worker
    RMQ_TRACE_Q --> TraceWorker
    Worker --> SB_Java & SB_Py & SB_C & SB_Cpp
    TraceWorker --> SB_Java & SB_Py & SB_C & SB_Cpp
    Worker -.->|"Dev Mode without Docker"| MockWorker

    Worker -->|"Persist Result"| DB
    TraceWorker -->|"Persist Trace"| DB
    Worker & TraceWorker -->|"Publish Result/Stream Event"| WSGateway
    WSGateway -->|"Push chunks/traces"| WSClient

    Worker & API -.-> Prom --> Graf
    TraceViewer <--> WSClient
    DSACanvas <--> UI
```

---

## 3. Subsystem Breakdown & Interfaces

### 3.1 Presentation Tier
- **Code Editor Panel:** Monaco Editor configured for Java, Python, C, and C++ with auto-formatting, bracket matching, syntax diagnostics, and breakpoint margin gutters.
- **Standard Input/Output Panels:** Real-time stdout, stderr, compiler diagnostics, and execution telemetry (time, memory, exit code).
- **DSA Algorithm Canvas:** Independent client-side visualization engine rendering animated algorithmic data structures (Arrays, Linked Lists, Trees, Graphs). Operates independently of arbitrary compiler tracing using deterministic step events.
- **Step-by-Step Program Execution Stepper:** Interactive timeline bar allowing forward/backward stepping (`Step Next`, `Step Prev`, `Jump to End`) through verified execution traces. Highlights the active line in Monaco and displays local variable tables.
- **AI Explainer Drawer:** Provides plain-language explanations of selected code or errors, suggestions for bug fixes, and asymptotic complexity analysis ($O(1)$, $O(n \log n)$, $O(n^2)$).

### 3.2 Program Execution Tracing vs. DSA Animation

A critical architectural distinction is maintained between **arbitrary program execution tracing** and **DSA algorithm animations**:

```
                       ┌──────────────────────────────────────────────┐
                       │           Visual Learning Engine             │
                       └──────────────────────┬───────────────────────┘
                                              │
                      ┌───────────────────────┴───────────────────────┐
                      ▼                                               ▼
         ┌─────────────────────────┐                     ┌─────────────────────────┐
         │  DSA Algorithm Canvas   │                     │ Program Execution Trace │
         └────────────┬────────────┘                     └────────────┬────────────┘
                      │                                               │
           Declarative Step Events                         Low-Level Runtime Trace
         (Pure Algorithmic Simulation)                   (Debugger / Agent Generated)
                      │                                               │
       - Sorting (Bar swaps/compares)                  - Java: JDI / javaagent
       - Search (Pointer intervals)                    - Python: sys.settrace()
       - Trees (Node traversals)                       - C/C++: GDB/MI Driver
       - Zero worker tracing overhead                  - Captures stack frames & locals
```

#### A. DSA Algorithm Animations
- **Nature:** Algorithmic, declarative, client-side or catalog-backed.
- **Workflow:** The user selects or inputs an algorithm (e.g., Bubble Sort, Merge Sort, Binary Search). The algorithm runs an instrumentation model that emits high-level visualization events:
  ```json
  {
    "step": 4,
    "action": "COMPARE",
    "indices": [2, 3],
    "explanation": "Comparing elements arr[2]=15 and arr[3]=8"
  }
  ```
- **Performance:** Instantaneous, zero execution-worker overhead, and suitable for classroom demonstrations.

#### B. Arbitrary Program Execution Tracing
- **Nature:** Runtime state inspection of user-written programs.
- **Ground Truth Mechanism:** Plain compiler stdout cannot furnish variable values and call stacks. The sandbox executes the program under language-specific tracing adapters:
  1. **Java:** Java Debug Interface (JDI) connector or lightweight JVM bytecode instrumentation agent (`-javaagent:tracer.jar`) capturing `MethodEntryEvent`, `StepEvent`, and local variable tables.
  2. **Python:** Standard tracing hook (`sys.settrace()`) recording frame locals, line numbers, and return values on every line dispatch.
  3. **C / C++:** Headless GDB in Machine Interface mode (`gdb --interpreter=mi3`) issuing `-exec-step` and `-stack-list-variables` in a non-interactive batch script, capped at a maximum step count.
- **Tracing Limits & Circuit Breakers:**
  - Maximum trace steps: **1,000 steps** (prevents infinite loop trace bloat).
  - Maximum trace payload: **2 MB**.
  - Variable value truncation: Strings/collections capped at 100 characters/elements.

### 3.3 Tracing Data Contract (JSON Schema)

When execution tracing is requested, the worker emits structured trace packages:

```json
{
  "submissionId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "language": "java",
  "totalSteps": 12,
  "steps": [
    {
      "stepIndex": 1,
      "lineNumber": 8,
      "callStack": ["Main.main(String[])"],
      "variables": {
        "sum": { "type": "int", "value": "0" },
        "i": { "type": "int", "value": "1" }
      },
      "stdoutDelta": "",
      "event": "STEP_OVER"
    },
    {
      "stepIndex": 2,
      "lineNumber": 9,
      "callStack": ["Main.main(String[])"],
      "variables": {
        "sum": { "type": "int", "value": "1" },
        "i": { "type": "int", "value": "2" }
      },
      "stdoutDelta": "",
      "event": "VARIABLE_MODIFIED"
    }
  ],
  "truncated": false
}
```

### 3.4 Decoupled, Privacy-First AI Assistance

The AI Code Explainer is designed with strict boundaries to ensure academic and architectural integrity:
- **Decoupled Service Interface:**
  ```java
  public interface AiExplainerProvider {
      CompletableFuture<AiExplanationResponse> explainCode(AiExplanationRequest request);
      CompletableFuture<ComplexityAnalysisResponse> analyzeComplexity(AiExplanationRequest request);
  }
  ```
- **Provider Implementations:**
  1. **Mock / Rule-Based Analyzer (Default - Offline & Zero Cost):** Uses AST and pattern matching to provide deterministic explanations of common algorithms and compiler errors without network calls.
  2. **Local LLM Adapter (Ollama):** Supports self-hosted open models (e.g., DeepSeek-Coder, Llama-3) running locally via HTTP API without cloud expense or data leakage.
  3. **Cloud Provider Adapter (Opt-In Only):** Google Gemini API / OpenAI API, requiring explicit user activation and administrator-provided API credentials.
- **Privacy Protections:**
  - No user code is dispatched to external LLMs automatically.
  - Personal identifiable information (user emails, submission IDs) is stripped before any AI invocation.
  - Users can enable or disable AI integration via their profile settings.

---

## 4. Database Schema (PostgreSQL with Learning Extensions)

```mermaid
erDiagram
    USERS ||--o{ SUBMISSIONS : submits
    USERS ||--o{ SESSIONS : establishes
    USERS ||--o{ SAVED_PROGRAMS : owns
    LANGUAGES ||--o{ SUBMISSIONS : configures
    SUBMISSIONS ||--|| EXECUTION_RESULTS : produces
    SUBMISSIONS ||--o| EXECUTION_TRACES : produces
    EXERCISES ||--o{ SUBMISSIONS : challenges

    USERS {
        uuid id PK
        string email UK
        string password_hash
        string display_name
        string role
        boolean ai_opt_in
        timestamp created_at
    }

    SESSIONS {
        uuid id PK
        uuid user_id FK
        string token UK
        timestamp expires_at
    }

    LANGUAGES {
        string id PK "java, python, c, cpp"
        string display_name
        string version
        string docker_image
        string compile_cmd
        string run_cmd
        string default_code
        boolean is_enabled
    }

    SAVED_PROGRAMS {
        uuid id PK
        uuid user_id FK
        string language_id FK
        string title
        text source_code
        text standard_input
        boolean is_public
        timestamp updated_at
    }

    EXERCISES {
        uuid id PK
        string title
        string category "DSA, BASICS, POINTERS, ARRAYS"
        string difficulty "EASY, MEDIUM, HARD"
        string language_id FK
        text description
        text starter_code
        text solution_code
        jsonb test_cases
        string dsa_animation_type "SORTING, BINARY_SEARCH, TREE, GRAPH"
    }

    SUBMISSIONS {
        uuid id PK
        uuid user_id FK "nullable for anonymous"
        uuid exercise_id FK "nullable"
        string language_id FK
        text source_code
        text standard_input
        boolean is_trace_requested
        string status "QUEUED, RUNNING, FINISHED, FAILED"
        timestamp created_at
    }

    EXECUTION_RESULTS {
        uuid id PK
        uuid submission_id FK, UK
        string status "ACCEPTED, COMPILATION_ERROR, RUNTIME_ERROR, TIMEOUT, RESOURCE_LIMIT, INFRA_ERROR"
        text stdout
        text stderr
        text compiler_output
        int exit_code
        bigint execution_time_ms
        bigint memory_used_bytes
        timestamp completed_at
    }

    EXECUTION_TRACES {
        uuid id PK
        uuid submission_id FK, UK
        int total_steps
        boolean is_truncated
        jsonb trace_payload
        timestamp created_at
    }
```

---

## 5. Security & Isolation Threat Matrix (Including Tracing & AI)

| Threat Vector | Source & Scenario | CloudCompile Mitigation |
|---|---|---|
| **Host Filesystem Tampering** | Submissions attempting to read `/etc/passwd` or overwrite binaries. | `--read-only` rootfs, unprivileged non-root user (UID 10001), isolated temporary volume only. |
| **Network Egress / SSRF** | Code attempting to ping cloud metadata (`169.254.169.254`) or scan network. | `--network none` disconnects container from all bridge and host interfaces. |
| **Denial of Service via Fork Bomb** | Malicious recursion generating infinite processes to exhaust OS PID table. | `--pids-limit 64` strictly limits process table allocation per container. |
| **Memory Exhaustion (OOM)** | Program allocates gigabytes to crash the host worker node. | Hard memory ceiling (`--memory 256m`, `--memory-swap 256m`). Out-of-memory triggers container OOM-killer caught as `RESOURCE_LIMIT_EXCEEDED`. |
| **CPU Starvation / Infinite Loop** | `while(true)` loops hogging execution threads. | Watchdog killer with maximum wall-clock timer (default: 10s) plus `--cpus 1.0` quota. |
| **Debugger Port Exposure (JDI/GDB)** | Tracing process binding network debug port on host or worker. | Tracing occurs strictly over local pipes / stdout inside the container; network is disabled (`--network none`). No external debug ports are exposed. |
| **Trace Memory Explosion** | Tracing an infinite loop generating millions of step events. | Strict circuit-breaker capping traces at **1,000 steps** or **2 MB** payload size; auto-terminates with `TRUNCATED` flag. |
| **Data Leakage via AI Egress** | User code or secrets forwarded to external LLMs without consent. | AI features are strictly opt-in, disabled by default, and provide local offline mock/Ollama alternatives. Credentials and emails are scrubbed before prompt generation. |
| **Privilege Escalation** | Setuid binaries or exploit payloads attempting root escalation. | `--cap-drop=ALL` and `--security-opt=no-new-privileges:true`. |
