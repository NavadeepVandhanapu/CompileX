# CloudCompile — Implementation Roadmap

This roadmap breaks down the progressive construction of **CloudCompile** in accordance with the IEEE research architecture across 10 structured milestones.

---

## Milestone Summary

| Milestone | Focus Area | Staging Context | Deliverables |
|---|---|---|---|
| **M1: Inspection & Design** | Workspace, Tools, Architecture | Local Host | Environment audit, Architecture spec, Research matrix, Roadmap |
| **M2: Frontend Foundation** | UI, Editor, Diagnostics | Local (Vite dev server) | Monaco editor, language selector, stdin/out console, mock runner |
| **M3: Spring Boot REST API** | Gateway, Validation, Models | Local (Java 23 / Spring Boot) | API endpoints (`/languages`, `/submissions`, `/health`), DTOs, tests |
| **M4: Persistence & Job Queue** | PostgreSQL, RabbitMQ | Docker Compose / Local services | Schema migrations, JPA repositories, queue publishers & DLQ |
| **M5: Sandbox Worker Engine** | Disposable Containers | Docker Engine / Sandbox images | Multi-language Dockerfiles (Java, Python, C, C++), sandbox runner |
| **M6: End-to-End Integration** | WebSocket Streaming | Full Local Stack | Live terminal output stream, interactive stdin, completion push |
| **M7: Auth & Submission History** | Security & Ownership | Spring Security + JWT | User registration, login, paginated history, audit logs |
| **M8: Security Hardening** | Limits & Exploits Verification | Isolated Security Suite | Fork-bomb, OOM, timeout, egress block, read-only rootfs tests |
| **M9: Research Evaluation** | Latency, Concurrency, Metrics | Automated Load Harness | p50/p95 latency benchmarks, queue waiting time, evaluation report |
| **M10: DevOps & Cloud Readiness**| CI/CD, Monitoring, AWS Prep | GitHub Actions, Prometheus/Grafana | Automated pipeline, Prometheus scrape rules, cloud deployment docs |

---

## Detailed Milestone Breakdown

### Milestone 1: Workspace Inspection & Design (Current)
- **Goal:** Audit host environment, identify dependencies and limitations, establish system architecture and traceability.
- **Verification:** Completed environment audit, validated documentation, baseline repository layout.

### Milestone 2: Frontend Foundation
- **Goal:** Build the developer-grade web interface using React, TypeScript, Vite, Monaco Editor, Tailwind CSS, and Lucide React.
- **Components:**
  - `Navbar`: CloudCompile branding, status pill, connection indicator.
  - `LanguageSelector`: Java, Python, C, C++ with runtime badges and starter boilerplates.
  - `MonacoEditor`: Dark theme, line numbers, automatic bracket matching, customizable tab size.
  - `StdinPanel`: Toggleable input drawer for programs requesting user input.
  - `OutputConsole`: Tabbed diagnostic view displaying stdout, stderr, compiler errors, exit code, execution time, and memory usage.
  - `MockExecutionService`: Client-side simulated execution adapter allowing comprehensive UI interaction prior to backend coupling.
- **Verification:** Frontend test suite (`vitest` / React Testing Library), visual validation in browser.

### Milestone 3: Spring Boot REST API
- **Goal:** Build the robust, validated REST API layer.
- **Components:**
  - Spring Boot 3.4+ application configured with Java 23.
  - DTOs with Bean Validation (`@NotBlank`, `@Size`, valid language enumerations).
  - Centralized `@ControllerAdvice` for uniform JSON error responses with trace IDs.
  - `LanguageService` returning language catalog and resource ceilings.
  - `SubmissionController` handling `POST /api/v1/submissions` (returning `202 Accepted` with UUID) and `GET /api/v1/submissions/{id}`.
- **Verification:** JUnit 5 MockMvc unit tests for boundary checks, payload limits, and invalid language rejection.

### Milestone 4: Persistence and Asynchronous Job Scheduler
- **Goal:** Introduce PostgreSQL storage and RabbitMQ asynchronous decoupling.
- **Components:**
  - PostgreSQL JPA entities (`Submission`, `ExecutionResult`, `Language`).
  - Flyway database migration scripts.
  - RabbitMQ configuration with durable queues, topic exchanges, and dead-letter queues.
  - Event publisher placing submissions in `QUEUED` state upon receipt.
- **Verification:** Integration tests verifying message publishing, persistence, and state transitions.

### Milestone 5: Execution Worker and Docker Sandboxes
- **Goal:** Develop disposable container runner with language-specific sandboxes.
- **Components:**
  - Sandboxed base images:
    - `sandbox-java`: Eclipse Temurin OpenJDK minimal JRE/JDK.
    - `sandbox-python`: Python 3.12 Alpine/Slim unprivileged.
    - `sandbox-c` & `sandbox-cpp`: Alpine GCC/G++ with musl/glibc.
  - Worker process consuming RabbitMQ messages, creating single-use containers with `--read-only`, `--network none`, `--memory 256m`, `--pids-limit 64`, `--tmpfs /workspace:16m`.
  - Fallback `MockWorkerAdapter` for running tests when the Docker daemon is offline.
- **Verification:** Automated container creation, compilation, output capture, and immediate disposal tests.

### Milestone 6: End-to-End Integration & WebSocket Streaming
- **Goal:** Connect client to backend via real-time WebSocket channels (`/ws/run/{id}`).
- **Components:**
  - Spring WebSocket STOMP relay pushing incremental stdout/stderr chunks.
  - Client subscription to active submission ID.
  - Terminal status update triggers (`QUEUED` -> `RUNNING` -> `ACCEPTED` / `ERROR`).
- **Verification:** End-to-end execution of sample programs in Java, Python, C, and C++ with real-time UI display.

### Milestone 7: Authentication & Submission History
- **Goal:** User management, session handling, and history ownership.
- **Components:**
  - Spring Security with BCrypt password hashing.
  - JWT token or secure session cookie authentication.
  - Paginated `/api/v1/history` endpoint with strict user ownership isolation.
  - UI Auth modal and history drawer.
- **Verification:** Security tests verifying authenticated access, token expiry, and tenant isolation.

### Milestone 8: Security Hardening & Threat Verification
- **Goal:** Validate resilience against malicious user code.
- **Components:**
  - Security test harness executing:
    - Fork bombs (`:(){ :\|:& };:`, multi-threaded process spawns).
    - Infinite memory allocation (exhausting 256 MB cgroup).
    - Infinite loops (triggering 10s watchdog timeout).
    - Disk fill attacks (flooding `/workspace`).
    - Network egress attempts (curling cloud metadata / external IPs).
    - Host root file access attempts (`/etc/shadow`, `/proc`).
- **Verification:** Automated report confirming sandbox containment without host crash or worker lockup.

### Milestone 9: Research Performance Evaluation
- **Goal:** Conduct rigorous empirical evaluations aligned with the IEEE paper.
- **Components:**
  - Benchmarking script evaluating:
    1. Cold-start sandbox latency vs warm container reuse.
    2. Queue waiting time across variable concurrent loads (1, 5, 10, 20 concurrent jobs).
    3. End-to-end latency percentiles (p50, p90, p95, p99).
    4. Worker throughput (jobs/sec).
- **Verification:** Markdown and JSON evaluation summary documenting reproducible test data.

### Milestone 10: DevOps, Observability & Cloud Readiness
- **Goal:** Continuous integration, monitoring, and production deployment preparation.
- **Components:**
  - Prometheus metrics exporter (queue length, container startup duration, failure rates).
  - Pre-configured Grafana dashboard.
  - GitHub Actions CI workflow (frontend test, backend test, docker build).
  - AWS ECS / EC2 deployment architecture guide.
- **Verification:** Successful CI workflow definition and verification run.
