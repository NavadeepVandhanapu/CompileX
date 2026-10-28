# CloudCompile — Research Traceability Matrix

> **Source Paper:** "Online Compiler as a Cloud Service: A Cloud-Based Architecture for Multi-Language Code Compilation and Execution" (IEEE)  
> **Document Role:** Maps every theoretical concept, functional requirement, and visual learning extension to system implementation, test suites, and empirical verification.

---

## 1. Traceability Matrix

| Requirement ID | Paper / System Specification | CloudCompile Implementation Component | Target Milestone | Verification & Test Method | Current Status |
|---|---|---|---|---|---|
| **REQ-01** | Multi-Language Web Code Editor | `frontend/src/components/Editor/CodeEditor.tsx`, `ActionToolbar.tsx` | Milestone 2 | Component unit tests, syntax highlighting, keyboard shortcut (Ctrl+Enter) | ✅ Completed |
| **REQ-02** | Standard Input / Output Terminal Panels | `frontend/src/components/Panels/OutputConsole.tsx`, `StdinPanel.tsx` | Milestone 2 | Input capture test, diagnostic formatting test, clear/copy actions, Vitest suite | ✅ Completed |
| **REQ-03** | REST API Gateway & Request Validation | `backend/src/main/java/com/cloudcompile/controller/SubmissionController.java` | Milestone 3 | JUnit 5 + MockMvc validation tests (payload size, language enum, null checks) | ✅ Completed |
| **REQ-04** | Language Catalog & Capabilities Metadata | `backend/src/main/java/com/cloudcompile/controller/LanguageController.java` | Milestone 3 | GET `/api/v1/languages` JSON schema validation | ✅ Completed |
| **REQ-05** | Persistent Submission & Result Store | `backend/src/main/java/com/cloudcompile/entity/`, PostgreSQL JPA repositories, Flyway `V1`, `V2`, `V3` | Milestone 4 | Spring Data JPA integration tests, Flyway migration tests (`SubmissionPersistenceTest.java`) | ✅ Completed |
| **REQ-06** | Asynchronous Queue-Decoupled Scheduler | `backend/src/main/java/com/cloudcompile/scheduler/RabbitJobPublisher.java`, `JobConsumer.java`, `RabbitMqConfig.java` | Milestone 4 | Unit & mock broker tests (`QueuePublishingAndFailureTest.java`, `IdempotentJobConsumerTest.java`) | ✅ Completed |
| **REQ-07** | Dead-Letter Queue & Idempotency Discrimination | RabbitMQ DLQ setup (`cloudcompile.direct` $\to$ `cloudcompile.jobs.dlq`) + `JobConsumer` status discriminator | Milestone 4 | Idempotent consumer tests: redelivery deduplication, status integrity verification | ✅ Completed |
| **REQ-08** | Disposable Sandbox Isolation (Docker) | `backend/src/main/java/com/cloudcompile/sandbox/DockerSandboxEngine.java` | Milestone 5 | Unit & security test suite (`DockerCommandBuilderTest`, `CompilationAndExecutionStageTest`, `SandboxFailureAndCleanupTest`) | ⚠️ Config & Unit Verified (Live Kernel Blocked - Engine Stopped) |
| **REQ-09** | Language Sandbox Images (Java, Python, C, C++) | `sandbox-images/java/Dockerfile`, `python/Dockerfile`, `c/Dockerfile`, `cpp/Dockerfile` | Milestone 5 | Image specifications, non-root user verification, minimal footprint review | ✅ Completed |
| **REQ-10** | End-to-End WebSocket Stream Delivery | `WebSocketConfig.java`, `ExecutionStreamService.java`, `apiExecutionService.ts` | Milestone 6 | WebSocket STOMP delivery test (`WebSocketStreamTest.java`), bounded polling fallback | ✅ Completed |
| **REQ-11** | User Authentication & History Ownership | Spring Security, BCrypt, JWT, `AuthService.java`, `SavedProgramService.java` | Milestone 7 | Auth tests (`AuthControllerTest.java`, `SavedProgramControllerTest.java`, 403 cross-user rejection) | ✅ Completed |
| **REQ-12** | Security Sandbox Hardening & Threat Verification | `SecurityPenetrationTest.java`, `FailureAndRecoveryTest.java`, rate-limiting, size caps | Milestone 8 | Automated security penetration suite (brute force 429 lockout, tampered JWT 403, 64KB code cap) | ✅ Completed |
| **REQ-13** | Performance & Concurrency Benchmarks | `load-tests/` scripts (k6 / Python locust) measuring latency percentiles (p50, p95, p99) | Milestone 9 | Benchmark harness: cold vs warm container latency, queue wait time | 📋 Planned |
| **REQ-14** | Observability (Metrics & Dashboards) | Spring Boot Actuator, Micrometer Prometheus registry, Grafana dashboards | Milestone 10 | Prometheus scrape endpoint verification, Grafana dashboard JSON import | 📋 Planned |
| **REQ-15** | Cloud & CI/CD Deployment | GitHub Actions workflows, Docker Compose, AWS deployment guide | Milestone 10 | GitHub Actions build verification, compose multi-service test | 📋 Planned |
| **REQ-16** | Step-by-Step Program Execution Tracing | `TraceStepperPanel.tsx`, `ExecutionTraceDto`, `JavaTracingPrototype`, `PythonTracingPrototype` | Milestones 5, 6 | Tracing circuit breaker test (`TraceStepLimitTest`, 1,000 steps cap, string truncation), Stepper UI | ✅ Completed |
| **REQ-17** | DSA Algorithm Animations | `frontend/src/components/Visualizer/DSACanvas.tsx`, `dsaEngine.ts` (Bubble, Selection, Insertion, Binary Search) | Milestone 6 | 14 automated deterministic step tests (`dsaEngine.test.ts`), empty, duplicate, sorted, boundary cases | ✅ Completed |
| **REQ-18** | Interactive Debugging Controls | Monaco breakpoint gutters, stepping controls, variable inspector | Milestone 6 | Forward/backward step playback, variables snapshot table, call stack frames view | ✅ Completed |
| **REQ-19** | Privacy-First AI Code Explainer & Complexity | `AiExplainerProvider`, `DeterministicAiExplainer`, `AiPrivacyTest.java`, `OutputConsole.tsx` | Milestones 3, 7 | Privacy tests (outbound egress blocked without explicit user opt-in, offline heuristic fallback) | ✅ Completed |
| **REQ-20** | Saved Programs & User Persistence | Flyway `V3__create_users_and_saved_programs.sql`, `SavedProgramsDrawer.tsx` | Milestones 4, 7 | CRUD persistence, strict relational user-ownership enforcement, editor loading | ✅ Completed |

---

## 2. Research Integrity & Ground Truth Policy

1. **Prerequisite & Sandbox Execution Truth:** In local development environments where Docker Desktop's Linux container engine is stopped (`//./pipe/dockerDesktopLinuxEngine` inaccessible), the system cleanly identifies development virtual simulation as the active sandbox and marks live kernel execution and container security integration tests as **BLOCKED**. Untrusted code is never executed directly on the host JVM or Windows host system.
2. **Reproducible Benchmarks:** All benchmark claims must be generated from automated scripts in `load-tests/` and `security-tests/`, logging hardware specs (CPU cores, RAM, OS version), worker concurrency, and raw JSON outputs.
3. **Execution Tracing vs Algorithm Animation:** Ordinary compiler stdout is acknowledged as insufficient for execution tracing. Tracing requires dedicated runtime hooks (Java JDI / agent, Python trace hook, C GDB/MI). Algorithm animations (e.g. sorting bars) are explicitly categorized as declarative algorithmic simulations rather than arbitrary execution traces.
4. **Data Privacy & AI Boundaries:** AI features are strictly opt-in and decoupled from compilation. Source code is never forwarded to external third parties without explicit user configuration and consent.
5. **Defense-in-Depth Acknowledgment:** In compliance with modern application security research, Docker containerization is recognized as namespace isolation rather than hypervisor-level virtualization. Residual kernel-sharing risks and future gVisor/Firecracker migration paths will be formally documented.
