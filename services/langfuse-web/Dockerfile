FROM langfuse/langfuse:4.98.0@sha256:20a501766b7b0d06e4f6f00482a6481f27d292889749918f8e504ca0041842ed

# Langfuse web service - port 3000.
# Wrap the base image's entrypoint with an ENCRYPTION_KEY compatibility
# shim (stretches 32-char keys to 64-hex deterministically; 64-hex keys
# pass through unchanged). Preserves base ENTRYPOINT and CMD exactly.
USER root
COPY --chmod=0755 entrypoint-shim.sh /usr/local/bin/entrypoint-shim

USER 1001
ENTRYPOINT ["dumb-init", "--", "/usr/local/bin/entrypoint-shim", "./web/entrypoint.sh"]
CMD ["/bin/sh", "-c", "if [ -n \"$NEXT_PUBLIC_LANGFUSE_CLOUD_REGION\" ]; then exec node --import dd-trace/initialize.mjs ./web/server.js; else exec node ./web/server.js; fi"]

ARG CACHE_BUST=10
RUN echo "cache bust $(date)" > /tmp/cache-bust.txt

EXPOSE 3000
