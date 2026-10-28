# CloudCompile — Sandbox Images Specification

## 1. Overview
The sandbox images provide ephemeral, non-root, resource-constrained execution environments for untrusted user code.

| Language | Base Image | Compiler / Runtime | Security User | Workspace |
|---|---|---|---|---|
| **Java** | `eclipse-temurin:21-jdk-alpine` | `javac 21`, `java 21` | `sandbox` (UID 10001) | `/workspace` |
| **Python** | `python:3.12-alpine` | `python 3.12` | `sandbox` (UID 10001) | `/workspace` |
| **C** | `alpine:3.20` | `gcc 13.2`, `musl-dev` | `sandbox` (UID 10001) | `/workspace` |
| **C++** | `alpine:3.20` | `g++ 13.2`, `musl-dev` | `sandbox` (UID 10001) | `/workspace` |

## 2. Hardened Execution Flags
Containers launched by the `DockerSandboxEngine` apply the following mandatory flags:
- `--network none`: Complete network isolation. Outbound internet and local subnet egress disabled.
- `--user 10001:10001`: Dropped root privileges.
- `--read-only`: Read-only root filesystem where feasible.
- `--tmpfs /workspace:rw,noexec,nosuid,size=16m`: Temporary in-memory workspace preventing persistent writes or privilege escalation.
- `--memory=256m --memory-swap=256m`: Hard memory limit with disabled swap extension.
- `--cpus=1.0`: Maximum 1 CPU core allocation.
- `--pids-limit=64`: Fork-bomb mitigation capping total processes/threads.
- `--cap-drop=ALL`: Removal of all Linux kernel capabilities.
- `--security-opt=no-new-privileges`: Prevents setuid binary privilege escalation.

## 3. Tracing Prototypes
- **Java Prototype:** `JavaTraceAgent.java` bounded step recorder, capped at 1,000 steps.
- **Python Prototype:** `tracer.py` using `sys.settrace`, capturing function calls, line steps, and local variables, capped at 1,000 steps.
- **C / C++:** Tracing for C/C++ requires GDB/MI integration, scheduled for Milestone 6+.
