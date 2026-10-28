# CloudCompile — Research Traceability Matrix

> **Source Paper:** "Online Compiler as a Cloud Service: A Cloud-Based Architecture for Multi-Language Code Compilation and Execution" (IEEE)  
> **Document Role:** Maps every theoretical concept and functional requirement from the research paper to the system implementation, test suite, and execution verification.

---

## 1. Traceability Matrix

| Requirement ID | Paper Specification | CloudCompile Implementation Component | Target Milestone | Verification & Test Method | Current Status |
|---|---|---|---|---|---|
| **REQ-01** | Multi-Language Web Code Editor | `frontend/src/components/Editor/CodeEditor.tsx`, `ActionToolbar.tsx` | Milestone 2 | Component unit tests, syntax highlighting, keyboard shortcut (Ctrl+Enter) | ✅ Completed |
| **REQ-02** | Standard Input / Output Terminal Panels | `frontend/src/components/Panels/OutputConsole.tsx`, `StdinPanel.tsx` | Milestone 2 | Input capture test, diagnostic formatting test, clear/copy actions, Vitest suite | ✅ Completed |
| **REQ-03** | REST API Gateway & Request Validation | `backend/src/main/java/com/cloudcompile/api/SubmissionController.java` | Milestone 3 | JUnit 5 + MockMvc validation tests (payload size, language enum, null checks) | 📋 Planned |
| **REQ-04** | Language Catalog & Capabilities Metadata | `backend/src/main/java/com/cloudcompile/api/LanguageController.java` | Milestone 3 | GET `/api/v1/languages` JSON schema validation | 📋 Planned |
| **REQ-05** | Persistent Submission & Result Store | `backend/src/main/java/com/cloudcompile/entity/`, PostgreSQL JPA repositories | Milestone 4 | Spring Data JPA integration tests, Flyway migration tests | 📋 Planned |
| **REQ-06** | Asynchronous Queue-Decoupled Scheduler | `backend/src/main/java/com/cloudcompile/scheduler/RabbitJobPublisher.java` | Milestone 4 | Testcontainers RabbitMQ publisher/consumer integration tests | 📋 Planned |
| **REQ-07** | Dead-Letter Queue & Retry Discrimination | RabbitMQ DLQ setup + `ExecutionWorker` error discriminator | Milestone 4 | Fault injection test: verify user syntax error not retried; infra error retried | 📋 Planned |
| **REQ-08** | Disposable Sandbox Isolation (Docker) | `execution-worker/src/main/java/com/cloudcompile/worker/sandbox/DockerSandbox.java` | Milestone 5 | Docker API unit tests, sandbox container lifecycle verification | 📋 Planned |
| **REQ-09** | Language Sandbox Images (Java, Python, C, C++) | `sandbox-images/java/Dockerfile`, `python/Dockerfile`, `c/Dockerfile`, `cpp/Dockerfile` | Milestone 5 | Image build verification, minimal footprint verification, non-root check | 📋 Planned |
| **REQ-10** | End-to-End WebSocket Stream Delivery | `backend/src/main/java/com/cloudcompile/websocket/WebSocketHandler.java` | Milestone 6 | WebSocket client integration test, chunk delivery & status order test | 📋 Planned |
| **REQ-11** | User Authentication & History Ownership | Spring Security, JWT/Session, `SubmissionRepository.findByUserId` | Milestone 7 | Security filter chain tests, unauthorized history access rejection | 📋 Planned |
| **REQ-12** | Security Sandbox Hardening & Limit Enforcement | Linux cgroups, seccomp, `cap-drop=ALL`, `pids-limit`, memory/timeout kill | Milestone 8 | Security test suite (fork bomb, OOM, timeout, network egress, file access) | 📋 Planned |
| **REQ-13** | Performance & Concurrency Benchmarks | `load-tests/` scripts (k6 / Python locust) measuring latency percentiles (p50, p95, p99) | Milestone 9 | Benchmark harness: cold vs warm container latency, queue wait time | 📋 Planned |
| **REQ-14** | Observability (Metrics & Dashboards) | Spring Boot Actuator, Micrometer Prometheus registry, Grafana dashboards | Milestone 10 | Prometheus scrape endpoint verification, Grafana dashboard JSON import | 📋 Planned |
| **REQ-15** | Cloud & CI/CD Deployment | GitHub Actions workflows, Docker Compose, AWS deployment guide | Milestone 10 | GitHub Actions build verification, compose multi-service test | 📋 Planned |

---

## 2. Research Integrity & Ground Truth Policy

1. **No Simulated Execution:** Submissions executed when Docker is available will genuinely execute inside unprivileged containers. In local development where Docker is not yet active, the system cleanly identifies `MOCK_WORKER` as the active provider and will never claim container isolation has been verified until genuine container tests pass.
2. **Reproducible Benchmarks:** All benchmark claims must be generated from automated scripts in `load-tests/` and `security-tests/`, logging hardware specs (CPU cores, RAM, OS version), worker concurrency, and raw JSON outputs.
3. **Defense-in-Depth Acknowledgment:** In compliance with modern application security research, Docker containerization is recognized as namespace isolation rather than hypervisor-level virtualization. Residual kernel-sharing risks and future gVisor/Firecracker migration paths will be formally documented.
