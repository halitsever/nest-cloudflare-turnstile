/** Tells which program wrote a 503 page, from the text on it. */
export interface Source {
  name: string;
  test: RegExp;
  sample: string;
  why: string;
  fix: string;
}

export const SOURCES: Source[] = [
  {
    name: 'Fastly',
    test: /first byte timeout|between bytes timeout|backend (is unhealthy|(read|write) error)|backend\.max_conn|all backends failed|no healthy (backends|ip)|backend unavailable|no stale object|cache-[a-z]{3,}\d*-[a-z]{3}/i,
    sample: 'Error 503 first byte timeout',
    why: "Fastly stands between you and the site, and the site's own server didn't give it a usable answer.",
    fix: 'Look at the words after 503. "first byte timeout" means the server took longer than the limit, 15 seconds by default. "Backend is unhealthy" means your health check failed. "Backend.max_conn reached" means too many connections at once.',
  },
  {
    name: 'Varnish',
    test: /guru meditation|backend fetch failed|varnish cache server/i,
    sample: 'Error 503 Backend fetch failed, Guru Meditation',
    why: 'Varnish is a cache in front of the site. It asked the server behind it and got no usable answer.',
    fix: 'Check that the web server behind Varnish runs and listens on the port in your VCL file. If it does, run varnishlog and look for FetchError. A slow page or headers that are too large also end like this.',
  },
  {
    name: 'WordPress',
    test: /briefly unavailable for scheduled maintenance/i,
    sample: 'Briefly unavailable for scheduled maintenance',
    why: 'WordPress shows this while it installs an update.',
    fix: "Wait ten minutes, then WordPress ignores its own note. If you don't want to wait, delete the file .maintenance in the main folder. Then check whether the update went through.",
  },
  {
    name: 'HAProxy',
    test: /no server is available to handle this request/i,
    sample: 'No server is available to handle this request',
    why: 'HAProxy is a load balancer. All servers behind it are marked as down.',
    fix: 'Open the statistics page or the log of HAProxy and see which health check fails.',
  },
  {
    name: 'Envoy or Istio',
    test: /no healthy upstream|upstream connect error/i,
    sample: 'no healthy upstream',
    why: 'Envoy passes requests on to other services and found none that answers.',
    fix: '"no healthy upstream" means there is no working target. "upstream connect error" means the connection broke, and the reason stands at the end of the message.',
  },
  {
    name: 'Traefik',
    test: /no available server/i,
    sample: 'no available server',
    why: 'Traefik knows the address, but no server behind it is up.',
    fix: 'Check that the container runs and that its health check passes.',
  },
  {
    name: 'Cloudflare',
    test: /cloudflare/i,
    sample: '503 Service Temporarily Unavailable, cloudflare',
    why: "With cloudflare on the page, the problem can be in one of Cloudflare's data centers. Without it, the site's own server sent the error.",
    fix: 'If you own the site, look at the Cloudflare status page. If it lasts, send support the time and the output of /cdn-cgi/trace.',
  },
  {
    name: 'nginx',
    test: /nginx/i,
    sample: '503 Service Temporarily Unavailable, nginx',
    why: 'nginx sends this by itself mainly for one reason: a limit on requests was reached. A stopped app gives 502 instead.',
    fix: 'Look for limit_req, limit_conn and return 503 in your configuration, and for "limiting requests" in the error log. In Kubernetes, it usually means that the service has no running pod.',
  },
  {
    name: 'Apache',
    test: /maintenance downtime|temporarily unable to service your request|apache/i,
    sample: 'The server is temporarily unable to service your request',
    why: "Apache couldn't reach the program behind it, such as PHP or an app.",
    fix: 'Start that program. After a failure, Apache leaves it alone for 60 seconds, so the error can stay for a minute although everything runs again.',
  },
  {
    name: 'Windows (IIS)',
    test: /http error 503\.?\s*the service is unavailable|the service is unavailable|iis/i,
    sample: 'HTTP Error 503. The service is unavailable.',
    why: 'The application pool of the site is stopped or disabled.',
    fix: 'Open IIS Manager, choose Application Pools and start the pool. If it stops again, look into the Windows event log for the reason.',
  },
];

export const findSource = (text: string): Source | undefined =>
  SOURCES.find((s) => s.test.test(text));
