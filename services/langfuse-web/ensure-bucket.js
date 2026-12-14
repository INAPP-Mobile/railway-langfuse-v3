// Ensure the Langfuse S3 bucket exists (idempotent). Upstream compose creates
// it with `mkdir -p /data/langfuse` before MinIO starts; on Railway the volume
// shadows any image directory and nothing creates the bucket, so ingestion
// fails with NoSuchBucket. Create it via a SigV4-signed PUT (path-style).
const crypto = require('crypto');
const endpoint = process.env.LANGFUSE_S3_EVENT_UPLOAD_ENDPOINT;
const bucket = process.env.LANGFUSE_S3_EVENT_UPLOAD_BUCKET || 'langfuse';
const access = process.env.LANGFUSE_S3_EVENT_UPLOAD_ACCESS_KEY_ID;
const secret = process.env.LANGFUSE_S3_EVENT_UPLOAD_SECRET_ACCESS_KEY;
const region = process.env.LANGFUSE_S3_EVENT_UPLOAD_REGION || 'auto';
if (!endpoint || !access || !secret) { console.log('bucket ensure: S3 env incomplete, skipping'); process.exit(0); }
const sha = (d) => crypto.createHash('sha256').update(d).digest('hex');
const hmac = (k, d) => crypto.createHmac('sha256', k).update(d).digest();
async function attempt() {
  const url = new URL(endpoint.replace(/\/$/, '') + '/' + bucket);
  const now = new Date();
  const amz = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const date = amz.slice(0, 8);
  const payloadHash = sha('');
  const headers = { host: url.host, 'x-amz-content-sha256': payloadHash, 'x-amz-date': amz };
  const signed = Object.keys(headers).sort().join(';');
  const canon = ['PUT', url.pathname, '', Object.keys(headers).sort().map(k => k + ':' + headers[k]).join('\n') + '\n', signed, payloadHash].join('\n');
  const scope = `${date}/${region}/s3/aws4_request`;
  const toSign = ['AWS4-HMAC-SHA256', amz, scope, sha(canon)].join('\n');
  let k = hmac('AWS4' + secret, date); k = hmac(k, region); k = hmac(k, 's3'); k = hmac(k, 'aws4_request');
  const sig = crypto.createHmac('sha256', k).update(toSign).digest('hex');
  const res = await fetch(url, { method: 'PUT', signal: AbortSignal.timeout(3000), headers: { ...headers, Authorization: `AWS4-HMAC-SHA256 Credential=${access}/${scope}, SignedHeaders=${signed}, Signature=${sig}` } });
  const body = await res.text();
  // 200 created; 409 BucketAlreadyOwnedByYou/BucketAlreadyExists = fine.
  if (res.status === 200 || res.status === 409) { console.log(`bucket ensure: ${bucket} ok (${res.status})`); return true; }
  console.log(`bucket ensure: ${bucket} HTTP ${res.status} ${body.slice(0, 200)}`);
  return false;
}
(async () => {
  for (let i = 0; i < 20; i++) {
    try { if (await attempt()) return; } catch (e) { console.log('bucket ensure: ' + e.message); }
    await new Promise(r => setTimeout(r, 2000));
  }
  console.log('bucket ensure: giving up (non-fatal)');
})();
