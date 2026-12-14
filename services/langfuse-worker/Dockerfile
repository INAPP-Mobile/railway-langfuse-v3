FROM langfuse/langfuse-worker:4.98.0@sha256:b1bfe08d18ca8e5347e21750228a0440e9178e5436ff25f0b0ac98ce548daf86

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
