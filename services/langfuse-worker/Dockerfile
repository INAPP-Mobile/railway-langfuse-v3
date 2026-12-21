FROM langfuse/langfuse-worker:4.101.0@sha256:870d9eda1a14f7667a13c2078a966a5968e932ac156f23651737d488a7729a85

# Dedicated Langfuse worker image - base entrypoint wrapped with the
# ENCRYPTION_KEY compatibility shim (see web Dockerfile). Worker is
# internal-only; Railway does not healthcheck it.
USER root
COPY --chmod=0755 entrypoint-shim.sh /usr/local/bin/entrypoint-shim
COPY ensure-bucket.js /usr/local/bin/ensure-bucket.js

USER 1001
ENTRYPOINT ["dumb-init", "--", "/usr/local/bin/entrypoint-shim", "./worker/entrypoint.sh"]
CMD ["node", "worker/dist/index.js"]

ENV PORT=3030
ARG CACHE_BUST=11
RUN echo "cache bust $(date)" > /tmp/cache-bust.txt

EXPOSE 3030
