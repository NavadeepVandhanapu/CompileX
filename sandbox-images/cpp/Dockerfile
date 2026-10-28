# CloudCompile — Hardened C++ Sandbox Image
# IEEE Aligned: Disposable unprivileged container execution with G++
FROM alpine:3.20

# Install G++ and musl-dev
RUN apk add --no-cache g++ musl-dev

# Security: Create unprivileged user (UID 10001)
RUN addgroup -g 10001 sandbox && \
    adduser -u 10001 -G sandbox -s /bin/sh -D sandbox

# Create dedicated sandbox workspace
WORKDIR /workspace
RUN chown -R sandbox:sandbox /workspace

# Switch to non-root user
USER sandbox:sandbox

# Default entrypoint
CMD ["/bin/sh"]
