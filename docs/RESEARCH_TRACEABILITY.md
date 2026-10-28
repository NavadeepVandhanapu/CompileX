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
| **REQ-05** | Persistent Submission & Result Store | `backend/src/main/java/com/cloudcompile/entity/`, PostgreSQL JPA repositories, Flyway `V1__init_schema.sql` | Milestone 4 | Spring Data JPA integration tests, Flyway migration tests (`SubmissionPersistenceTest.java`) | ✅ Completed |
| **REQ-06** | Asynchronous Queue-Decoupled Scheduler | `backend/src/main/java/com/cloudcompile/scheduler/RabbitJobPublisher.java`, `JobConsumer.java`, `RabbitMqConfig.java` | Milestone 4 | Unit & mock broker tests (`QueuePublishingAndFailureTest.java`, `IdempotentJobConsumerTest.java`) | ✅ Completed |
| **REQ-07** | Dead-Letter Queue & Idempotency Discrimination | RabbitMQ DLQ setup (`cloudcompile.direct` $\to$ `cloudcompile.jobs.dlq`) + `JobConsumer` status discriminator | Milestone 4 | Idempotent consumer tests: redelivery deduplication, status integrity verification | ✅ Completed |
| **REQ-08** | Disposable Sandbox Isolation (Docker) | `backend/src/main/java/com/cloudcompile/sandbox/DockerSandboxEngine.java` | Milestone 5 | Unit & security test suite (`DockerCommandBuilderTest`, `CompilationAndExecutionStageTest`, `SandboxFailureAndCleanupTest`) | ✅ Completed |
| **REQ-09** | Language Sandbox Images (Java, Python, C, C++) | `sandbox-images/java/Dockerfile`, `python/Dockerfile`, `c/Dockerfile`, `cpp/Dockerfile` | Milestone 5 | Image specifications, non-root user verification, minimal footprint review | ✅ Completed |
| **REQ-10** | End-to-End WebSocket Stream Delivery | `backend/src/main/java/com/cloudcompile/websocket/WebSocketHandler.java` | Milestone 6 | WebSocket client integration test, chunk delivery & status order test | 📋 Planned |
| **REQ-11** | User Authentication & History Ownership | Spring Security, JWT/Session, `SubmissionRepository.findByUserId` | Milestone 7 | Security filter chain tests, unauthorized history access rejection | 📋 Planned |
| **REQ-12** | Security Sandbox Hardening & Limit Enforcement | Linux cgroups, seccomp, `cap-drop=ALL`, `pids-limit`, memory/timeout kill | Milestone 8 | Security test suite (fork bomb, OOM, timeout, network egress, file access) | 📋 Planned |
| **REQ-13** | Performance & Concurrency Benchmarks | `load-tests/` scripts (k6 / Python locust) measuring latency percentiles (p50, p95, p99) | Milestone 9 | Benchmark harness: cold vs warm container latency, queue wait time | 📋 Planned |
| **REQ-14** | Observability (Metrics & Dashboards) | Spring Boot Actuator, Micrometer Prometheus registry, Grafana dashboards | Milestone 10 | Prometheus scrape endpoint verification, Grafana dashboard JSON import | 📋 Planned |
| **REQ-15** | Cloud & CI/CD Deployment | GitHub Actions workflows, Docker Compose, AWS deployment guide | Milestone 10 | GitHub Actions build verification, compose multi-service test | 📋 Planned |
| **REQ-16** | Step-by-Step Program Execution Tracing | `JavaTracingPrototype.java`, `PythonTracingPrototype.java`, `tracer.py`, `JavaTraceAgent.java` | Milestones 5, 6 | Tracing circuit breaker test (`TraceStepLimitTest`, 1,000 steps cap, string length limits) | ✅ Completed (Prototypes) |
| **REQ-17** | DSA Algorithm Animations | `frontend/src/components/Visualizer/DSACanvas.tsx` (Sorting & Binary Search) | Milestone 6 | Algorithm event stream validation, comparison/swap animation tests | 📋 Planned |
| **REQ-18** | Interactive Debugging Controls | Monaco breakpoint gutters, stepping controls, variable inspector | Milestone 6 | Breakpoint hit verification, variable table rendering test | 📋 Planned |
| **REQ-19** | Privacy-First AI Code Explainer & Complexity | `backend/src/main/java/com/cloudcompile/ai/`, Opt-in settings, local mock/Ollama | Milestones 3, 7, 10 | Privacy test (zero outbound requests without opt-in), complexity parser test | 📋 Planned |
| **REQ-20** | Saved Programs & Exercise Catalog | PostgreSQL `SavedProgram`, `Exercise` entities + UI drawer | Milestones 4, 7 | Persistence test, exercise solution validation tests | 📋 Planned |

---

## 2. Research Integrity & Ground Truth Policy

1. **No Simulated Execution:** Submissions executed when Docker is available will genuinely execute inside unprivileged containers. In local development where Docker is not yet active, the system cleanly identifies `MOCK_WORKER` as the active provider and will never claim container isolation has been verified until genuine container tests pass.
2. **Reproducible Benchmarks:** All benchmark claims must be generated from automated scripts in `load-tests/` and `security-tests/`, logging hardware specs (CPU cores, RAM, OS version), worker concurrency, and raw JSON outputs.
3. **Execution Tracing vs Algorithm Animation:** Ordinary compiler stdout is acknowledged as insufficient for execution tracing. Tracing requires dedicated runtime hooks (Java JDI / agent, Python trace hook, C GDB/MI). Algorithm animations (e.g. sorting bars) are explicitly categorized as declarative algorithmic simulations rather than arbitrary execution traces.
4. **Data Privacy & AI Boundaries:** AI features are strictly opt-in and decoupled from compilation. Source code is never forwarded to external third parties without explicit user configuration and consent.
5. **Defense-in-Depth Acknowledgment:** In compliance with modern application security research, Docker containerization is recognized as namespace isolation rather than hypervisor-level virtualization. Residual kernel-sharing risks and future gVisor/Firecracker migration paths will be formally documented.
