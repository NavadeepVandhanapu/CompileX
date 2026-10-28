# CloudCompile — Hardened Python Sandbox Image
# IEEE Aligned: Disposable unprivileged container execution
FROM python:3.12-alpine

# Security: Create unprivileged user (UID 10001)
RUN addgroup -g 10001 sandbox && \
    adduser -u 10001 -G sandbox -s /bin/sh -D sandbox

# Create dedicated sandbox workspace
WORKDIR /workspace
RUN chown -R sandbox:sandbox /workspace

# Switch to non-root user
USER sandbox:sandbox

# Environment constraints: disable unbuffered write delays and byte-code writes
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

# Default entrypoint
CMD ["/bin/sh"]
