FROM langfuse/langfuse:4.101.0@sha256:4992628a2ba61e49224819c66a7de2aac7a0c7255ee51e1023ee492480ca0a47

# Langfuse web service - port 3000.
# Wrap the base image's entrypoint with an ENCRYPTION_KEY compatibility
# shim (stretches 32-char keys to 64-hex deterministically; 64-hex keys
# pass through unchanged). Preserves base ENTRYPOINT and CMD exactly.
USER root
COPY --chmod=0755 entrypoint-shim.sh /usr/local/bin/entrypoint-shim
COPY ensure-bucket.js /usr/local/bin/ensure-bucket.js

USER 1001
# Bind dual-stack: Next standalone binds $HOSTNAME (replica hostname, IPv4-only)
# by default, so Railway VM-runtime IPv6 healthchecks/domain proxy cannot reach
# port 3000 and the deploy fails its healthcheck. :: listens on IPv6+IPv4.
ENV HOSTNAME=::
ENTRYPOINT ["dumb-init", "--", "/usr/local/bin/entrypoint-shim", "./web/entrypoint.sh"]
CMD ["/bin/sh", "-c", "if [ -n \"$NEXT_PUBLIC_LANGFUSE_CLOUD_REGION\" ]; then exec node --import dd-trace/initialize.mjs ./web/server.js; else exec node ./web/server.js; fi"]

ARG CACHE_BUST=12
RUN echo "cache bust $(date)" > /tmp/cache-bust.txt

EXPOSE 3000
