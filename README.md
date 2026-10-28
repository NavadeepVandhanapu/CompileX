# CloudCompile

> **Online Compiler as a Cloud Service & Interactive Programming-Learning Platform**  
> *Write Anywhere. Compile in the Cloud.*

CloudCompile is a cloud-native, multi-language code compilation and sandboxed execution platform based on the IEEE research paper:

> **"Online Compiler as a Cloud Service: A Cloud-Based Architecture for Multi-Language Code Compilation and Execution"**

The project combines an academic research prototype demonstrating secure containerized sandboxing, asynchronous queue-decoupled job scheduling, WebSocket streaming, and empirical performance evaluation with an interactive visual programming-learning environment (step-by-step execution tracing, DSA algorithm animations, interactive debugging, and privacy-first AI explanation).

---

## 1. System Architecture

```
Browser Client (React 19 + Monaco Editor + DSA Visualizer Canvas + Stepper)
      │
      ▼  (HTTP POST /api/v1/submissions - 202 Accepted)
Spring Boot API Gateway (Validation, Quotas & Learning Catalog)
      │
      ├──▶ (Optional / Opt-in) Privacy-Guarded AI Explainer Service
      │
      ▼  (Durable Messages)
RabbitMQ Message Broker (Compile Queue, Trace Queue & Dead-Letter Queue)
      │
      ▼  (Pull / Concurrency-Controlled Worker Fleet)
Execution Worker Engine
      │
      ├──▶ Disposable Docker Sandbox (Java, Python, C, C++)
      │       ├── Non-Root execution (UID 10001)
      │       ├── Read-Only Root Filesystem
      │       ├── Restricted Tmpfs Workspace (16MB)
      │       ├── Network Disabled (--network none)
      │       ├── Resource Limits (Memory 256MB, CPU 1.0, PIDs 64)
      │       ├── Tracing Hooks (Java JDI / agent, Python sys.settrace, GDB/MI)
      │       └── Dropped Linux Capabilities
      │
      ├──▶ PostgreSQL Persistence (Submissions, Results, Traces, Saved Programs)
      │
      └──▶ WebSocket Stream Channel (/ws/run/{id}) ──▶ Browser Client
```

---

## 2. Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Monaco Editor, Tailwind CSS, Lucide React
- **Backend API:** Java 23, Spring Boot 3.4+, Spring Data JPA, Spring WebSocket, Bean Validation
- **Database:** PostgreSQL (with Flyway database migrations)
- **Message Broker:** RabbitMQ
- **Isolation Sandbox:** Docker Engine with hardened minimal Linux images (Temurin JDK, Python Alpine, GCC/G++)
- **Observability:** Spring Boot Actuator, Micrometer Prometheus registry, Grafana
- **Testing:** Vitest, JUnit 5, MockMvc, Testcontainers, Security exploit test harness

---

## 3. Environment Audit (Milestone 1 Baseline)

| Tool | Detected Version | Status / Notes |
|---|---|---|
| **Java** | `Java 23` (build 23+37-2369) | ✅ Installed and verified |
| **Compiler** | `javac 23` | ✅ Installed and verified |
| **Node.js** | `v22.19.0` | ✅ Installed and verified |
| **npm** | `10.9.3` | ✅ Installed and verified |
| **Git** | `2.47.0.windows.1` | ✅ Installed and verified |
| **Maven** | Not in global PATH | ℹ️ Handled via Maven Wrapper (`mvnw`) in backend |
| **Docker Engine** | Docker CLI 29.4.3 detected, Daemon offline | ℹ️ Mock Worker fallback enabled during early development; Docker required for Milestone 5+ |

---

## 4. Implementation Status

| Milestone | Description | Status |
|---|---|---|
| **Milestone 1** | Workspace Inspection & Architecture Design | ✅ **Completed** |
| **Milestone 2** | Frontend Foundation (React + Monaco Editor + Mock Runner) | ✅ **Completed** |
| **Milestone 3** | Spring Boot REST API, Validation & Learning Contracts | 📋 **Planned (Next)** |
| **Milestone 4** | PostgreSQL Persistence & RabbitMQ Job Scheduler | 📋 Planned |
| **Milestone 5** | Docker Sandbox Engine & Language Tracing Agents | 📋 Planned |
| **Milestone 6** | End-to-End WebSocket Output Streaming & Visual Learning (DSA Canvas) | 📋 Planned |
| **Milestone 7** | Authentication, History, Saved Programs & Privacy Controls | 📋 Planned |
| **Milestone 8** | Sandbox Security Hardening, Tracing Limits & Threat Verification | 📋 Planned |
| **Milestone 9** | Research Evaluation & Tracing Latency Benchmarks | 📋 Planned |
| **Milestone 10**| DevOps, Observability (Prometheus/Grafana) & Cloud Readiness | 📋 Planned |

---

## 5. Documentation Links

- [System Architecture Specification](docs/ARCHITECTURE.md)
- [Research Traceability Matrix](docs/RESEARCH_TRACEABILITY.md)
- [Implementation Roadmap & Milestones](docs/IMPLEMENTATION_PLAN.md)

---

## 6. License & Academic Attribution

This prototype is developed for educational and research evaluation purposes based on published IEEE architectures for cloud-hosted online compilation services.
