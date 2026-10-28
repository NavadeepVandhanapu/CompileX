# CloudCompile — Architecture Specification

> **Title:** Online Compiler as a Cloud Service: A Cloud-Based Architecture for Multi-Language Code Compilation and Execution  
> **Platform Name:** CloudCompile  
> **Tagline:** Write Anywhere. Compile in the Cloud.  
> **Document Status:** Architectural Baseline (Milestone 1)

---

## 1. System Overview and Goals

CloudCompile is a cloud-native, multi-language compilation and execution platform designed in alignment with the IEEE research architecture for online compilers. The system decouples interactive client requests from heavy, untrusted compilation and execution workloads using an asynchronous message queue, dedicated execution workers, and isolated disposable sandboxes.

### Primary Design Goals
1. **Security & Sandboxing:** Execute untrusted user-submitted code without endangering host integrity, API availability, or other tenants' data.
2. **Decoupled Asynchronous Lifecycle:** Non-blocking request acceptance (HTTP 202) backed by a reliable message broker (RabbitMQ) preventing API thread starvation.
3. **Observability & Traceability:** Measure every phase of the execution lifecycle (queue time, sandbox setup, compilation, runtime, cleanup) with Prometheus and structured logs.
4. **Graceful Degraded Mode for Resource-Constrained Environments:** Support local development and testing with a mock worker when Docker or container virtualization is unavailable or stopped.

---

## 2. High-Level Architecture Diagram

```mermaid
flowchart TD
    subgraph Client["Presentation Tier"]
        UI["React + Vite + Monaco Client"]
        WSClient["WebSocket Client (/ws/run/{id})"]
    end

    subgraph Gateway["Application Tier (Spring Boot)"]
        API["REST API (/api/v1)"]
        Val["Validation & Quota Enforcer"]
        SubService["Submission Orchestrator"]
        WSGateway["WebSocket Notification Relay"]
        DB[(PostgreSQL)]
    end

    subgraph Messaging["Message Broker"]
        RMQ_EX["compile.exchange (Direct/Topic)"]
        RMQ_Q["compile.submissions.queue"]
        RMQ_DLQ["compile.submissions.dlq"]
    end

    subgraph Execution["Execution Tier (Worker)"]
        Worker["Execution Worker Daemon"]
        Pool["Warm/Cold Container Manager"]
        MockWorker["Mock Fallback Worker (Dev/Test)"]
    end

    subgraph Sandboxes["Isolation Tier (Docker Engine)"]
        SB_Java["Disposable Java Sandbox"]
        SB_Py["Disposable Python Sandbox"]
        SB_C["Disposable C Sandbox"]
        SB_Cpp["Disposable C++ Sandbox"]
    end

    subgraph Observability["Telemetry Tier"]
        Prom["Prometheus Engine"]
        Graf["Grafana Dashboards"]
    end

    UI -->|"POST /api/v1/submissions"| API
    UI -->|"GET /api/v1/submissions/{id}"| API
    WSClient <-->|"Real-time streaming"| WSGateway
    API --> Val --> SubService
    SubService -->|"Persist (QUEUED)"| DB
    SubService -->|"Publish SubmissionJob"| RMQ_EX
    RMQ_EX --> RMQ_Q
    RMQ_Q -.->|"Retry exhaustion"| RMQ_DLQ

    RMQ_Q -->|"Consume Job"| Worker
    Worker -->|"Inspect & Launch"| Pool
    Pool -->|"Spawns (Non-root, Read-only, no-net)"| SB_Java
    Pool -->|"Spawns"| SB_Py
    Pool -->|"Spawns"| SB_C
    Pool -->|"Spawns"| SB_Cpp
    Worker -.->|"Dev mode without Docker"| MockWorker

    Worker -->|"Update Status & Result"| DB
    Worker -->|"Publish Result Event"| WSGateway
    WSGateway -->|"Push chunks/status"| WSClient

    Worker -.->|"Export Latency/Queue Metrics"| Prom
    API -.->|"Export API Metrics"| Prom
    Prom --> Graf
```

---

## 3. Component Breakdown

### 3.1 Presentation Tier (Frontend)
- **Framework:** React 19, TypeScript, Vite, Tailwind CSS.
- **Editor:** Monaco Editor with syntax highlighting, indentation, error markers, and theme synchronization.
- **Panels:** Language & runtime selector, Code editor, Standard Input panel, Diagnostic & Output console.
- **Execution Telemetry Display:** Real-time badge indicators (`QUEUED`, `RUNNING`, `ACCEPTED`, `COMPILATION_ERROR`, `RUNTIME_ERROR`, `TIMEOUT`, `RESOURCE_LIMIT_EXCEEDED`, `INFRASTRUCTURE_ERROR`), wall-clock duration, memory estimate, submission ID, and past history.

### 3.2 Application Tier (Spring Boot API)
- **Runtime:** Java 23 / Spring Boot 3.4+.
- **Endpoints:**
  - `GET /api/v1/languages` — returns available compilers, flags, and default code templates.
  - `POST /api/v1/submissions` — validates size, creates `QUEUED` record, and dispatches to RabbitMQ.
  - `GET /api/v1/submissions/{id}` — returns execution status and results.
  - `GET /api/v1/history` — retrieves user submission history.
  - `GET /api/v1/health` — Spring Boot Actuator health indicators.
  - `WebSocket /ws/run/{id}` — STOMP over SockJS or pure WebSocket channel for live execution streaming.

### 3.3 Messaging Tier (RabbitMQ)
- **Exchange:** `cloudcompile.direct` (durable).
- **Queues:**
  - `cloudcompile.jobs`: Primary execution queue with dead-letter exchange configuration.
  - `cloudcompile.jobs.dlq`: Dead-letter queue for infrastructure failures exceeding max delivery attempts (default: 3).
- **Job Payload:**
  ```json
  {
    "submissionId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "language": "python",
    "version": "3.12",
    "sourceCode": "print('Hello, World!')",
    "stdin": "",
    "limits": {
      "timeoutSeconds": 5,
      "memoryMb": 256,
      "maxOutputBytes": 524288
    },
    "createdAt": "2026-10-28T12:35:00Z"
  }
  ```

### 3.4 Execution Tier (Worker)
- **Lifecycle Manager:** Consumes messages from RabbitMQ, sets submission status to `RUNNING`, sets up isolated sandbox, monitors process lifecycle, collects execution statistics, stores `ExecutionResult` in PostgreSQL, and notifies WebSocket clients.
- **Error Discrimination:**
  - *User program errors* (syntax errors, non-zero exit codes, runtime exceptions, standard timeouts): Recorded as terminal states (`COMPILATION_ERROR`, `RUNTIME_ERROR`, `TIMEOUT`), never retried in queue.
  - *Infrastructure errors* (Docker daemon failure, container spawn OOM on host, node failure): Bounded retries with exponential backoff, eventually routed to DLQ.

### 3.5 Isolation Tier (Disposable Docker Sandbox)
- **Security Hardening Controls:**
  - **User:** Non-root unprivileged user (`uid=10001:gid=10001`, `sandboxuser`).
  - **Filesystem:** Read-only root filesystem (`--read-only`).
  - **Temporary Directory:** Explicit restricted tmpfs mounted at `/workspace` with `noexec` option toggled during compilation/execution as required, size capped at 16MB (`--tmpfs /workspace:rw,noexec,nosuid,size=16m`).
  - **Networking:** Network stack completely disabled (`--network none`).
  - **Privilege Escalation:** Blocked (`--security-opt=no-new-privileges:true`).
  - **Capabilities:** All Linux capabilities dropped (`--cap-drop=ALL`).
  - **PID Limit:** Maximum 64 processes to prevent fork-bombs (`--pids-limit 64`).
  - **Memory Limits:** Hard memory cap (`--memory 256m`, `--memory-swap 256m` where supported).
  - **CPU Allocation:** Single core / quota allocation (`--cpus 1.0`).
  - **Timeout:** Enforced externally via worker watchdog kill timer and internally via Linux `timeout` utility.

---

## 4. Database Schema (PostgreSQL)

```mermaid
erDiagram
    USERS ||--o{ SUBMISSIONS : submits
    USERS ||--o{ SESSIONS : establishes
    LANGUAGES ||--o{ SUBMISSIONS : configures
    SUBMISSIONS ||--|| EXECUTION_RESULTS : produces

    USERS {
        uuid id PK
        string email UK
        string password_hash
        string display_name
        string role
        timestamp created_at
    }

    SESSIONS {
        uuid id PK
        uuid user_id FK
        string token UK
        timestamp expires_at
    }

    LANGUAGES {
        string id PK "e.g. java, python, c, cpp"
        string display_name
        string version
        string docker_image
        string compile_cmd
        string run_cmd
        string default_code
        boolean is_enabled
    }

    SUBMISSIONS {
        uuid id PK
        uuid user_id FK "nullable for anonymous"
        string language_id FK
        text source_code
        text standard_input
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
```

---

## 5. Security Threat Matrix & Mitigations

| Threat Vector | Research Description | CloudCompile Defense Mechanism |
|---|---|---|
| **Host Filesystem Tampering** | Malicious submission attempts to read `/etc/passwd` or overwrite host binaries. | `--read-only` rootfs, unprivileged non-root user (UID 10001), isolated temporary volume only. |
| **Network Egress / SSRF** | Code attempts to ping internal cloud metadata (e.g., `169.254.169.254`) or port-scan. | `--network none` disconnects container from all bridge and host interfaces. |
| **Denial of Service via Fork Bomb** | Malicious recursion generating infinite processes to exhaust OS PID table. | `--pids-limit 64` strictly limits process table allocation per container. |
| **Memory Exhaustion (OOM)** | Program allocates gigabytes to crash the host worker node. | Hard memory ceiling (`--memory 256m`, `--memory-swap 256m`). Out-of-memory triggers container OOM-killer caught as `RESOURCE_LIMIT_EXCEEDED`. |
| **CPU Starvation / Infinite Loop** | `while(true)` loops hogging execution threads. | Watchdog killer with maximum wall-clock timer (default: 10s) plus `--cpus 1.0` quota. |
| **Massive Output Flooding** | Program prints gigabytes in an infinite loop to consume disk or network. | Worker stream reader truncates output stream at 512 KB, marks output as truncated, and kills execution. |
| **Privilege Escalation** | Setuid binaries or exploit payloads attempting root escalation. | `--cap-drop=ALL` and `--security-opt=no-new-privileges:true`. |
