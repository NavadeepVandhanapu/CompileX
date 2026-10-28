# CloudCompile — Implementation Roadmap

This roadmap outlines the progressive construction of **CloudCompile** in accordance with the IEEE research architecture across 10 structured milestones, integrating both the core compiler service and the visual learning environment (DSA animations, step-by-step execution tracing, interactive debugging, and privacy-first AI assistance).

---

## Milestone Summary

| Milestone | Core Compiler Focus | Learning Environment Integration | Staging Context | Status |
|---|---|---|---|---|
| **M1: Inspection & Design** | Workspace, Tools, Architecture | Trace schema & modular design | Local Host | ✅ **Completed** |
| **M2: Frontend Foundation** | React, Monaco Editor, Panels, Mock Runner | Extensible visualizer slots & history | Local (Vite dev server) | ✅ **Completed** |
| **M3: Spring Boot REST API** | REST Gateway, DTOs, Validation | Trace DTOs, exercises catalog, AI interface | Local (Java 23 / Spring Boot) | 📋 **Planned (Next)** |
| **M4: Persistence & Job Queue** | PostgreSQL, RabbitMQ, DLQ | Saved programs, exercises & trace queues | Docker Compose / Local services | 📋 Planned |
| **M5: Sandbox Worker Engine** | Disposable Containers (Java, Python, C, C++) | Language tracers (Java JDI, Python trace) | Docker Engine / Sandbox images | 📋 Planned |
| **M6: End-to-End & Learning UI** | WebSocket Output Streaming | DSA Canvas (Sorting, Search) & Stepper | Full Local Stack | 📋 Planned |
| **M7: Auth, History & Exercises** | Spring Security, JWT, History ownership | Saved programs, AI opt-in settings | Full Local Stack | 📋 Planned |
| **M8: Security & Isolation Hardening**| Resource limits, cgroups, seccomp | Tracing limits & AI privacy validation | Dedicated Security Suite | 📋 Planned |
| **M9: Research Evaluation** | Latency p50/p95, Queue wait times | Tracing overhead benchmark (clean vs trace)| Automated Load Harness | 📋 Planned |
| **M10: DevOps & Cloud Readiness** | Prometheus, Grafana, CI/CD, AWS | Pluggable Ollama / Cloud AI guides | GitHub Actions & Cloud Prep | 📋 Planned |

---

## Detailed Milestone Breakdown

### Milestone 1: Workspace Inspection & Architecture Design
- **Status:** ✅ **Completed**
- **Core Deliverables:** Audited Java 23, Node 22, npm 10, Git, Docker status. Created [ARCHITECTURE.md](file:///c:/Users/91863/Projects/CompileX/docs/ARCHITECTURE.md), [RESEARCH_TRACEABILITY.md](file:///c:/Users/91863/Projects/CompileX/docs/RESEARCH_TRACEABILITY.md), and [IMPLEMENTATION_PLAN.md](file:///c:/Users/91863/Projects/CompileX/docs/IMPLEMENTATION_PLAN.md).

### Milestone 2: Frontend Foundation
- **Status:** ✅ **Completed**
- **Core Deliverables:**
  - Responsive dark-themed interface built with React 19, TypeScript, Vite, Monaco Editor, Tailwind CSS, and Lucide React.
  - Multi-language support: Java (OpenJDK 23), Python (3.12), C (GCC 13), C++ (G++ 13) with starter templates.
  - Editable standard input drawer with real-time character/byte counters.
  - Tabbed output console (Stdout, Stderr, Compiler Diagnostics, Telemetry, and upcoming Visualization placeholder).
  - Sliding session history drawer with click-to-restore.
  - Mock execution service simulating queue latency, worker execution, cancellation, and error states (`COMPILATION_ERROR`, `RUNTIME_ERROR`, `TIMEOUT`, `RESOURCE_LIMIT_EXCEEDED`).
  - Automated test suite (23/23 tests passing) and production build verified.

### Milestone 3: Spring Boot REST API & Learning Contracts
- **Status:** 📋 **Planned (Next Step)**
- **Goals:** Establish the validated backend application layer for both core compilation and learning services.
- **Components:**
  - Spring Boot 3.4+ application configured with Java 23.
  - Standard REST endpoints:
    - `GET /api/v1/languages`: compiler versions, flags, starter boilerplates.
    - `POST /api/v1/submissions`: payload validation (`@NotBlank`, `@Size`), HTTP 202 Accepted with UUID.
    - `GET /api/v1/submissions/{id}`: submission status and execution results.
    - `GET /api/v1/health`: Spring Boot Actuator health check.
  - Learning contracts & DTOs:
    - `TraceStepDTO`, `StackFrameDTO`, `VariableSnapshotDTO` for execution traces.
    - `GET /api/v1/exercises`: catalog of introductory programming and DSA exercises.
    - `AiExplainerProvider` interface with a deterministic offline mock provider (`MockAiExplainerProvider`).
  - Global centralized `@ControllerAdvice` for RFC 7807 problem details and validation errors.
- **Verification:** MockMvc unit tests for boundary limits, oversized payload rejection, language enum checks, and trace contracts.

### Milestone 4: Persistence and Asynchronous Job Scheduler
- **Status:** 📋 Planned
- **Goals:** Introduce PostgreSQL schema and RabbitMQ decoupled message processing.
- **Components:**
  - PostgreSQL JPA entities: `User`, `Session`, `Language`, `Submission`, `ExecutionResult`.
  - Learning extensions: `SavedProgram`, `Exercise`, `ExecutionTrace`.
  - Flyway database migration scripts.
  - RabbitMQ topology:
    - `compile.submissions.queue`: standard execution jobs.
    - `compile.trace.queue`: specialized tracing jobs.
    - `compile.submissions.dlq`: dead-letter queue for infrastructure retries.
  - Submission state transitions: `QUEUED` $\rightarrow$ `RUNNING` $\rightarrow$ `COMPLETED` / `FAILED`.
- **Verification:** Integration tests verifying message durability, Flyway migration execution, and state persistence.

### Milestone 5: Execution Worker and Docker Sandboxes
- **Status:** 📋 Planned
- **Goals:** Containerized sandbox execution engine with language tracing hooks.
- **Components:**
  - Hardened Dockerfiles:
    - `sandbox-java`: Eclipse Temurin OpenJDK with minimal footprint and tracing agent hook.
    - `sandbox-python`: Python 3.12 unprivileged with `sys.settrace` module.
    - `sandbox-c` & `sandbox-cpp`: GCC/G++ with GDB/MI batch runner.
  - Docker sandbox runner enforcing: `--read-only`, `--network none`, `--memory 256m`, `--pids-limit 64`, `--tmpfs /workspace:16m`, `cap-drop=ALL`, and `no-new-privileges`.
  - Tracing adapters:
    - Java: Bytecode agent or JDI emitting `TraceStep` snapshots on step events.
    - Python: `sys.settrace` capturing local variable dictionaries per line.
  - Tracing circuit-breaker: Max 1,000 steps or 2 MB payload size to prevent resource exhaustion.
  - Mock worker fallback for zero-overhead local development when Docker daemon is not active.
- **Verification:** Real container creation, compilation, output capture, trace generation, and immediate container destruction tests.

### Milestone 6: End-to-End Integration, Live Streaming & Visual Learning
- **Status:** 📋 Planned
- **Goals:** Real-time WebSocket streaming and visual learning modules on the frontend.
- **Components:**
  - Spring WebSocket STOMP relay (`/ws/run/{id}`) streaming stdout/stderr chunks and trace events.
  - DSA Algorithm Animation Canvas:
    - Sorting visualizer (Bubble Sort, Insertion Sort, Merge Sort) with animated bar swaps and comparisons.
    - Binary Search visualizer with search interval pointers and split-range highlights.
  - Step-by-Step Program Execution Stepper:
    - Forward/backward execution stepping (`Step Next`, `Step Prev`, `Jump to End`).
    - Active line highlighting in Monaco Editor.
    - Dynamic variable inspection table.
- **Verification:** Live end-to-end execution of Java, Python, C, and C++ programs with real-time UI streaming and step-by-step stepping.

### Milestone 7: Authentication, History & Saved Programs
- **Status:** 📋 Planned
- **Goals:** Secure user accounts, program persistence, and privacy controls.
- **Components:**
  - Spring Security with BCrypt password hashing and JWT authentication.
  - `POST /api/v1/auth/register`, `POST /api/v1/auth/login`.
  - Paginated `/api/v1/history` endpoint with strict user ownership isolation.
  - Saved programs CRUD: `POST /api/v1/programs`, `GET /api/v1/programs/{id}`.
  - User privacy settings: Explicit opt-in toggle for AI assistance (`ai_opt_in = false` by default).
- **Verification:** Security tests verifying authentication, token expiration, tenant isolation, and unauthorized access rejection.

### Milestone 8: Security Hardening & Threat Verification
- **Status:** 📋 Planned
- **Goals:** Validate sandbox resilience, trace containment, and AI privacy.
- **Components:**
  - Security test harness executing:
    - Fork bombs (`:(){ :\|:& };:`, multi-threaded process floods).
    - Memory exhaustion (breaching 256 MB cgroup ceiling).
    - Wall-clock timeouts (10s watchdog kill).
    - Filesystem tamper attempts (`/etc/shadow`, root directories).
    - Network egress attempts (`169.254.169.254`, external IPs).
    - Tracing resource attacks (infinite loops producing 100,000 steps $\rightarrow$ verified circuit-breaker truncation at 1,000 steps).
    - AI privacy verification (confirming no external HTTP calls are dispatched without user opt-in).
- **Verification:** Automated report documenting sandbox containment and zero worker/host lockups.

### Milestone 9: Research Evaluation & Benchmarks
- **Status:** 📋 Planned
- **Goals:** Conduct reproducible empirical measurements aligned with the IEEE paper.
- **Components:**
  - Benchmarking harness evaluating:
    1. Cold-start container latency vs warm-container reuse.
    2. Queue waiting times across concurrent loads (1, 5, 10, 20 concurrent jobs).
    3. End-to-end response percentiles (p50, p90, p95, p99).
    4. Tracing overhead measurement: latency and memory delta between clean execution and traced execution.
- **Verification:** Machine-readable JSON metrics and markdown summary report with recorded hardware specifications.

### Milestone 10: DevOps, Observability & Cloud Readiness
- **Status:** 📋 Planned
- **Goals:** Continuous integration, monitoring, and production deployment guidelines.
- **Components:**
  - Prometheus metrics exporter (queue depth, execution duration, sandbox startup, trace sizes).
  - Grafana dashboard JSON models.
  - GitHub Actions CI workflow (frontend build/test, Spring Boot compile/test, container checks).
  - AI explainer provider configuration (local Ollama integration guide & optional cloud API secrets setup).
  - AWS cloud architecture deployment guide (ECS / EC2 worker split).
- **Verification:** Automated CI pipeline execution and verified metrics endpoints.
