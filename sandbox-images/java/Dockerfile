# CloudCompile — Hardened Java Sandbox Image
# IEEE Aligned: Disposable unprivileged container execution
FROM eclipse-temurin:21-jdk-alpine

# Security: Create unprivileged user (UID 10001)
RUN addgroup -g 10001 sandbox && \
    adduser -u 10001 -G sandbox -s /bin/sh -D sandbox

# Create dedicated sandbox workspace
WORKDIR /workspace
RUN chown -R sandbox:sandbox /workspace

# Switch to non-root user
USER sandbox:sandbox

# Environment constraints
ENV JAVA_TOOL_OPTIONS="-XX:+UseSerialGC -Xss256k"
ENV LANG=C.UTF-8

# Default entrypoint
CMD ["/bin/sh"]
