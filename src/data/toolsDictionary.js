/**
 * croncrunch.dev — Programmatic SEO data dictionary.
 *
 * Single source of truth for the 12 core tools. Every route, navigation entry,
 * card, and dynamically generated tool page is driven from this array. Keep the
 * `id` in sync with the URL slug under /cron/[slug].
 *
 * Field contract (per object):
 *  - id            : slug string matching the URL path
 *  - title         : SEO-optimized page/heading title
 *  - description   : meta description, STRICTLY under 155 characters
 *  - keywords      : array of long-tail developer keywords
 *  - defaultCron   : the target cron expression string
 *  - defaultScript : a context-aware sample automation template
 *  - lang          : syntax hint for the editor label (bash | yaml | json | js | conf | text)
 *  - blurb         : one-line human summary used on cards and nav
 */

export const toolsDictionary = [
  {
    id: 'every-minute-expression',
    title: 'Every Minute Cron Expression Builder (* * * * *)',
    description:
      'Build and validate the "* * * * *" cron expression that runs every minute. Free visual builder with instant plain-English translation.',
    keywords: [
      'every minute cron',
      '* * * * * meaning',
      'run cron every 60 seconds',
      'per-minute polling schedule',
      'cron every minute expression',
    ],
    defaultCron: '* * * * *',
    lang: 'bash',
    blurb: 'Fires once every minute — tightest standard interval.',
    defaultScript: `#!/usr/bin/env bash
# Runs every minute (* * * * *) — lightweight poll + echo heartbeat.
set -euo pipefail

TS="$(date -u +'%Y-%m-%dT%H:%M:%SZ')"
echo "[poll] heartbeat at \${TS}"

# Example: probe an upstream endpoint and log the status code.
STATUS="$(curl -s -o /dev/null -w '%{http_code}' https://example.com/health || echo '000')"
echo "[poll] upstream health => \${STATUS}"
`,
  },
  {
    id: 'every-night-midnight',
    title: 'Every Night at Midnight Cron (0 0 * * *)',
    description:
      'Generate the "0 0 * * *" cron that runs nightly at 00:00. Visual builder with a ready-to-use bash database backup template.',
    keywords: [
      'cron every night midnight',
      '0 0 * * * meaning',
      'nightly cron job',
      'daily backup schedule cron',
      'run job at 12am cron',
    ],
    defaultCron: '0 0 * * *',
    lang: 'bash',
    blurb: 'Runs nightly at 00:00 — classic daily maintenance window.',
    defaultScript: `#!/usr/bin/env bash
# Nightly database backup at midnight (0 0 * * *).
set -euo pipefail

STAMP="$(date -u +'%Y%m%d-%H%M%S')"
BACKUP_DIR="/var/backups/postgres"
DB_NAME="\${DB_NAME:-app_production}"

mkdir -p "\${BACKUP_DIR}"
pg_dump "\${DB_NAME}" | gzip > "\${BACKUP_DIR}/\${DB_NAME}-\${STAMP}.sql.gz"

# Retain only the 14 most recent dumps.
ls -1t "\${BACKUP_DIR}"/*.sql.gz | tail -n +15 | xargs -r rm --
echo "[backup] completed \${DB_NAME} @ \${STAMP}"
`,
  },
  {
    id: 'twice-a-month-schedule',
    title: 'Twice a Month Cron Schedule (0 0 1,15 * *)',
    description:
      'Create the "0 0 1,15 * *" cron that runs on the 1st and 15th of every month. Visual builder plus a bi-monthly cleanup script.',
    keywords: [
      'twice a month cron',
      'cron 1st and 15th',
      '0 0 1,15 * * meaning',
      'bi-monthly cron schedule',
      'semi-monthly cron job',
    ],
    defaultCron: '0 0 1,15 * *',
    lang: 'bash',
    blurb: 'Runs on the 1st and 15th at midnight — semi-monthly cadence.',
    defaultScript: `#!/usr/bin/env bash
# Semi-monthly cleanup on the 1st & 15th (0 0 1,15 * *).
set -euo pipefail

TMP_DIRS=("/var/tmp" "/srv/app/cache")
MAX_AGE_DAYS=15

for dir in "\${TMP_DIRS[@]}"; do
  [ -d "\${dir}" ] || continue
  echo "[cleanup] pruning \${dir} (> \${MAX_AGE_DAYS}d)"
  find "\${dir}" -type f -mtime "+\${MAX_AGE_DAYS}" -print -delete
done

echo "[cleanup] finished at $(date -u +'%Y-%m-%dT%H:%M:%SZ')"
`,
  },
  {
    id: 'aws-eventbridge-format',
    title: 'Free AWS EventBridge Scheduler — Build Cron Expressions',
    description:
      'Create AWS EventBridge schedules with a free 6-field cron builder. Validate syntax, generate target JSON, no signup needed.',
    keywords: [
      'aws eventbridge cron',
      'eventbridge cron format',
      '0 0 * * ? * aws',
      'aws scheduler 6 field cron',
      'cloudwatch events schedule expression',
    ],
    defaultCron: '0 0 * * ? *',
    lang: 'json',
    blurb: 'AWS EventBridge 6-field cron — note the "?" day-of-week token.',
    richContent: [
      {
        heading: 'AWS EventBridge Cron Syntax (6-Field Format)',
        content: 'AWS EventBridge uses a 6-field cron format (adds seconds), with a special "?" token for day-of-week/day-of-month. Use croncrunch to build and validate your schedule, then generate the JSON configuration for your EventBridge rule. The builder handles the AWS-specific syntax variations automatically.'
      },
      {
        heading: 'EventBridge Schedule Expressions and Lambda Targets',
        content: 'Define cron-based event rules to trigger Lambda functions, SNS topics, or other AWS services on schedule. croncrunch validates your expression syntax before you deploy, preventing silent EventBridge rule failures.'
      },
      {
        heading: 'Deploy AWS EventBridge Rules',
        content: 'Once generated, use the AWS Console or CLI to create your rule: aws events put-rule --name my-rule --schedule-expression "cron(0 0 * * ? *)" --state ENABLED. Add Lambda targets with put-targets to define what runs when the schedule fires.'
      }
    ],
    defaultScript: `{
  "Name": "croncrunch-daily-trigger",
  "ScheduleExpression": "cron(0 0 * * ? *)",
  "State": "ENABLED",
  "Description": "Fires daily at 00:00 UTC via Amazon EventBridge.",
  "Targets": [
    {
      "Id": "invoke-lambda-target",
      "Arn": "arn:aws:lambda:us-east-1:000000000000:function:croncrunch-worker",
      "Input": "{\\"job\\":\\"daily-rollup\\",\\"source\\":\\"eventbridge\\"}",
      "RetryPolicy": {
        "MaximumRetryAttempts": 2,
        "MaximumEventAgeInSeconds": 3600
      }
    }
  ]
}
`,
  },
  {
    id: 'kubernetes-cronjob-yaml',
    title: 'Free Kubernetes CronJob Builder — Generate YAML Manifests Instantly',
    description:
      'Build Kubernetes CronJob YAML manifests with a free visual editor. Validate cron syntax, copy-paste ready code, no signup required.',
    keywords: [
      'kubernetes cronjob yaml',
      'k8s cronjob schedule',
      '0 1 * * * kubernetes',
      'cronjob manifest template',
      'kubectl cronjob example',
    ],
    defaultCron: '0 1 * * *',
    lang: 'yaml',
    blurb: 'Kubernetes CronJob at 01:00 daily — full manifest included.',
    richContent: [
      {
        heading: 'Complete Kubernetes CronJob YAML Example',
        content: 'Kubernetes CronJobs use standard 5-field cron syntax just like Unix cron and GitHub Actions. Use the builder to construct your schedule, then copy the generated YAML manifest directly into your cluster. Each CronJob manifest includes concurrency policy, history limits, and resource constraints.'
      },
      {
        heading: 'Cron Schedule to Kubernetes Manifest',
        content: 'Start with a cron expression (e.g., "0 1 * * *" for daily at 01:00 UTC), use croncrunch to validate it, and instantly generate a production-ready manifest. The tool handles proper YAML formatting, escaping, and best practices so you don\'t have to.'
      },
      {
        heading: 'Deploy Your CronJob to Kubernetes',
        content: 'Once generated, apply your manifest with kubectl: kubectl apply -f cronjob.yaml. Monitor execution with kubectl get cronjobs and kubectl describe cronjob <name>.'
      }
    ],
    defaultScript: `apiVersion: batch/v1
kind: CronJob
metadata:
  name: croncrunch-nightly
  namespace: default
spec:
  schedule: "0 1 * * *"
  concurrencyPolicy: Forbid
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 1
  jobTemplate:
    spec:
      backoffLimit: 2
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: worker
              image: ghcr.io/example/croncrunch-worker:latest
              imagePullPolicy: IfNotPresent
              args: ["--task", "nightly-rollup"]
              resources:
                requests:
                  cpu: "100m"
                  memory: "128Mi"
                limits:
                  cpu: "500m"
                  memory: "256Mi"
`,
  },
  {
    id: 'github-actions-schedule',
    title: 'Free GitHub Actions Scheduler — Build & Test Cron Schedules',
    description:
      'Build GitHub Actions workflow schedules with a free visual cron editor. Test syntax, translate to plain English, export YAML instantly.',
    keywords: [
      'github actions cron',
      'workflow schedule cron',
      '30 5 * * 1 github',
      'on schedule github actions',
      'github actions cron every monday',
    ],
    defaultCron: '30 5 * * 1',
    lang: 'yaml',
    blurb: 'GitHub Actions weekly run — Mondays at 05:30 UTC.',
    richContent: [
      {
        heading: 'GitHub Actions Cron Scheduler Tutorial',
        content: 'GitHub Actions uses standard 5-field cron syntax to schedule workflows. Use the visual builder above to construct your schedule, test the cron expression, and instantly generate copy-paste-ready YAML. No signup required—just build, validate, and export.'
      },
      {
        heading: 'GitHub Scheduler Syntax: Minute, Hour, Day of Month, Month, Day of Week',
        content: 'Each field controls when your GitHub Actions workflow runs. The builder validates your cron expression in real-time, showing you exactly when your automation will trigger. Common patterns: "30 5 * * 1" (Mondays at 05:30), "0 0 * * *" (daily at midnight), "*/30 * * * *" (every 30 minutes).'
      },
      {
        heading: 'Export to GitHub Workflows',
        content: 'Once you\'ve built and tested your cron schedule, copy the generated YAML snippet directly into your .github/workflows file. croncrunch handles validation so you avoid silent workflow failures.'
      }
    ],
    defaultScript: `name: Weekly Task
on:
  schedule:
    # Runs at 05:30 UTC every Monday (30 5 * * 1). Times are always UTC.
    - cron: "30 5 * * 1"
  workflow_dispatch: {}

jobs:
  run:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run scheduled task
        run: |
          echo "Triggered by schedule at $(date -u)"
          npm ci
          npm run task:weekly
`,
  },
  {
    id: 'hourly-log-rotation',
    title: 'Hourly Cron for Log Rotation (0 * * * *)',
    description:
      'Set up the "0 * * * *" cron that runs at the top of every hour. Visual builder with a logrotate configuration snippet.',
    keywords: [
      'hourly cron job',
      '0 * * * * meaning',
      'cron every hour',
      'logrotate hourly config',
      'top of the hour cron',
    ],
    defaultCron: '0 * * * *',
    lang: 'conf',
    blurb: 'Runs at minute 0 of every hour — hourly rotation window.',
    defaultScript: `# /etc/logrotate.d/croncrunch — invoked hourly (0 * * * *).
/var/log/croncrunch/*.log {
    hourly
    rotate 48
    missingok
    notifempty
    compress
    delaycompress
    copytruncate
    dateext
    dateformat -%Y%m%d-%H
    su root adm
}
`,
  },
  {
    id: 'weekly-performance-audit',
    title: 'Weekly Performance Audit Cron (0 4 * * 0)',
    description:
      'Schedule a weekly audit with "0 4 * * 0" (Sundays 04:00). Visual builder with a Lighthouse CI execution script.',
    keywords: [
      'weekly cron sunday',
      '0 4 * * 0 meaning',
      'lighthouse ci cron',
      'weekly performance audit schedule',
      'cron every sunday 4am',
    ],
    defaultCron: '0 4 * * 0',
    lang: 'bash',
    blurb: 'Runs Sundays at 04:00 — weekly performance audit slot.',
    defaultScript: `#!/usr/bin/env bash
# Weekly Lighthouse CI audit — Sundays at 04:00 (0 4 * * 0).
set -euo pipefail

export CHROME_PATH="\${CHROME_PATH:-/usr/bin/google-chrome}"
TARGET_URL="\${TARGET_URL:-https://croncrunch.dev}"

npx --yes @lhci/cli@0.13.x collect \\
  --url="\${TARGET_URL}" \\
  --numberOfRuns=3

npx --yes @lhci/cli@0.13.x assert \\
  --preset=lighthouse:recommended \\
  --assertions.categories:performance=0.9

echo "[audit] Lighthouse CI complete for \${TARGET_URL}"
`,
  },
  {
    id: 'every-3-hours-weekdays',
    title: 'Every 3 Hours on Weekdays Cron (0 */3 * * 1-5)',
    description:
      'Build "0 */3 * * 1-5" to run every 3 hours Monday–Friday. Visual builder with a pre-shift health-check script.',
    keywords: [
      'cron every 3 hours',
      '0 */3 * * 1-5 meaning',
      'weekday cron schedule',
      'cron monday to friday',
      'every three hours cron',
    ],
    defaultCron: '0 */3 * * 1-5',
    lang: 'js',
    blurb: 'Every 3 hours, Mon–Fri — business-hours health checks.',
    defaultScript: `// Pre-shift health check — every 3 hours on weekdays (0 */3 * * 1-5).
const ENDPOINTS = [
  'https://api.example.com/health',
  'https://queue.example.com/status',
];

async function runHealthCheck() {
  const results = await Promise.all(
    ENDPOINTS.map(async (url) => {
      const started = Date.now();
      try {
        const res = await fetch(url, { method: 'GET' });
        return { url, ok: res.ok, status: res.status, ms: Date.now() - started };
      } catch (err) {
        return { url, ok: false, status: 0, error: String(err) };
      }
    })
  );

  const failed = results.filter((r) => !r.ok);
  console.log('[health]', JSON.stringify(results));
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

runHealthCheck();
`,
  },
  {
    id: 'shopify-sync-interval',
    title: 'Shopify Sync Cron Every 15 Minutes (*/15 * * * *)',
    description:
      'Create "*/15 * * * *" to sync Shopify data every 15 minutes. Visual builder with a Node.js webhook handler stub.',
    keywords: [
      'cron every 15 minutes',
      '*/15 * * * * meaning',
      'shopify sync schedule',
      'shopify webhook cron',
      'poll shopify api every 15 min',
    ],
    defaultCron: '*/15 * * * *',
    lang: 'js',
    blurb: 'Every 15 minutes — steady Shopify/webhook sync interval.',
    defaultScript: `// Shopify sync webhook handler — polled every 15 minutes (*/15 * * * *).
import http from 'node:http';
import crypto from 'node:crypto';

const SECRET = process.env.SHOPIFY_WEBHOOK_SECRET || '';

function verify(rawBody, hmacHeader) {
  const digest = crypto
    .createHmac('sha256', SECRET)
    .update(rawBody, 'utf8')
    .digest('base64');
  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(hmacHeader || ''));
}

const server = http.createServer((req, res) => {
  let raw = '';
  req.on('data', (chunk) => (raw += chunk));
  req.on('end', () => {
    const hmac = req.headers['x-shopify-hmac-sha256'];
    if (!verify(raw, hmac)) {
      res.writeHead(401).end('invalid signature');
      return;
    }
    const payload = JSON.parse(raw || '{}');
    console.log('[shopify] synced order', payload.id);
    res.writeHead(200).end('ok');
  });
});

server.listen(3000, () => console.log('[shopify] listening on :3000'));
`,
  },
  {
    id: 'quarterly-report-trigger',
    title: 'Quarterly Report Cron Trigger (0 0 1 1,4,7,10 *)',
    description:
      'Build "0 0 1 1,4,7,10 *" to run on the 1st of each quarter. Visual builder with a financial data export script.',
    keywords: [
      'quarterly cron job',
      '0 0 1 1,4,7,10 * meaning',
      'cron every quarter',
      'quarterly report schedule',
      'first day of quarter cron',
    ],
    defaultCron: '0 0 1 1,4,7,10 *',
    lang: 'bash',
    blurb: 'Runs on the 1st of Jan/Apr/Jul/Oct — quarterly trigger.',
    defaultScript: `#!/usr/bin/env bash
# Quarterly financial export — 1st of Jan/Apr/Jul/Oct (0 0 1 1,4,7,10 *).
set -euo pipefail

QUARTER="$(date -u +'%Y')-Q$(( ($(date -u +'%-m') - 1) / 3 + 1 ))"
OUT_DIR="/srv/reports/finance"
OUT_FILE="\${OUT_DIR}/report-\${QUARTER}.csv"

mkdir -p "\${OUT_DIR}"

psql "\${DATABASE_URL:?set DATABASE_URL}" \\
  --csv \\
  -c "SELECT account, currency, SUM(amount) AS total
       FROM ledger_entries
      WHERE posted_at >= date_trunc('quarter', now())
      GROUP BY account, currency
      ORDER BY account;" > "\${OUT_FILE}"

echo "[report] wrote \${OUT_FILE}"
`,
  },
  {
    id: 'custom-interval-sandbox',
    title: 'Custom Cron Interval Sandbox (42 12 * * *)',
    description:
      'Freeform cron sandbox — start from "42 12 * * *" and craft any schedule. Visual builder with live plain-English translation.',
    keywords: [
      'custom cron builder',
      'cron sandbox tester',
      'free cron expression generator',
      'test cron schedule online',
      'build any cron expression',
    ],
    defaultCron: '42 12 * * *',
    lang: 'text',
    blurb: 'Freeform tester — mold any of the five fields to taste.',
    defaultScript: `# Freeform sandbox — edit the five cron fields above and watch the
# plain-English translation update live. Drop any command here to model
# what your scheduler will execute.

echo "croncrunch sandbox: $(date -u)"
# ...your automation goes here...
`,
  },
  {
    id: 'heroku-scheduler',
    title: 'Free Heroku Scheduler Cron Builder — One-Off & Recurring Jobs',
    description:
      'Build Heroku scheduler cron expressions with a free visual tool. Create one-off dyno tasks, set recurring job intervals, validate syntax instantly.',
    keywords: [
      'heroku scheduler',
      'heroku cron job',
      'heroku dyno schedule',
      'heroku scheduler cron',
      'heroku recurring task',
    ],
    defaultCron: '0 */6 * * *',
    lang: 'bash',
    blurb: 'Heroku scheduler for one-off and recurring tasks — every 6 hours.',
    richContent: [
      {
        heading: 'Heroku Scheduler with Cron Syntax',
        content: 'Heroku Scheduler uses standard Unix cron syntax to trigger one-off tasks and recurring jobs. Build your schedule with croncrunch, then run "heroku run" commands on your desired frequency without managing background workers.'
      },
      {
        heading: 'Heroku Job Scheduling Best Practices',
        content: 'Use croncrunch to validate your cron expression before adding it to Heroku Scheduler. Common patterns: "0 0 * * *" (daily database cleanup), "0 */6 * * *" (every 6 hours for polling), "0 0 * * 0" (weekly maintenance).'
      }
    ],
    defaultScript: `#!/usr/bin/env bash
# Heroku scheduler task — runs every 6 hours (0 */6 * * *).
# Trigger with: heroku run bash script.sh
set -euo pipefail

echo "[heroku] task started at \$(date -u)"

# Example: cleanup old sessions or run a database maintenance job
# psql \$DATABASE_URL -c "DELETE FROM sessions WHERE created_at < now() - interval '7 days';"

echo "[heroku] task completed"
`,
  },
  {
    id: 'digitalocean-cron',
    title: 'Free DigitalOcean App Platform Cron Builder — Schedule Tasks Instantly',
    description:
      'Build cron schedules for DigitalOcean App Platform with a free visual editor. Validate syntax, generate configs, deploy recurring jobs instantly.',
    keywords: [
      'digitalocean cron',
      'do app platform schedule',
      'digitalocean scheduler',
      'app platform recurring job',
      'do droplet cron',
    ],
    defaultCron: '0 2 * * *',
    lang: 'yaml',
    blurb: 'DigitalOcean App Platform cron jobs — nightly at 02:00 UTC.',
    richContent: [
      {
        heading: 'DigitalOcean App Platform Cron Jobs',
        content: 'DigitalOcean App Platform supports recurring jobs using standard cron syntax. Use croncrunch to build and test your schedule, then define it in your app.yaml. Perfect for database backups, cache invalidation, and periodic health checks.'
      },
      {
        heading: 'Schedule Configuration for DO App Platform',
        content: 'Define your cron job in app.yaml with a service type of "job" and specify the schedule field. croncrunch handles cron validation so your jobs trigger exactly when you expect them to.'
      }
    ],
    defaultScript: `# Snippet for app.yaml — DigitalOcean App Platform
services:
  - name: nightly-cleanup
    type: job
    github:
      repo: your-username/your-repo
      branch: main
    build_command: npm run build
    run_command: npm run cleanup
    plan: basic
    http_port: 0
    jobs:
      - name: cleanup
        kind: Job
        source:
          type: github
        image:
          dockerfile_path: Dockerfile
        envs:
          - key: JOB_TYPE
            value: cleanup
        recurrence:
          type: UNIX_CRON
          value: "0 2 * * *"
`,
  },
  {
    id: 'gitlab-ci-schedule',
    title: 'Free GitLab CI Cron Schedule Builder — Pipeline Automation',
    description:
      'Create GitLab CI pipeline schedules with a free visual cron editor. Build YAML configs, validate syntax, automate CI/CD pipelines on schedule.',
    keywords: [
      'gitlab ci schedule',
      'gitlab pipeline cron',
      'gitlab cron job',
      'gitlab scheduled pipeline',
      'gitlab automation schedule',
    ],
    defaultCron: '0 3 * * *',
    lang: 'yaml',
    blurb: 'GitLab CI scheduled pipelines — daily at 03:00 UTC.',
    richContent: [
      {
        heading: 'GitLab CI Pipeline Schedules with Cron',
        content: 'GitLab CI uses standard cron syntax to trigger automated pipelines on schedule. Use croncrunch to design your schedule, then add it to your project settings to automate builds, tests, and deployments without manual intervention.'
      },
      {
        heading: 'Common GitLab Pipeline Schedule Patterns',
        content: 'Daily testing: "0 0 * * *" (midnight), Nightly builds: "0 3 * * *" (3 AM), Weekly release prep: "0 10 * * 1" (Mondays 10 AM). croncrunch translates your expression to readable English so you can verify your schedule before deploying.'
      },
      {
        heading: 'Add Scheduled Pipeline Variables',
        content: 'GitLab CI scheduled pipelines support environment variables. Use croncrunch to get the cron syntax right, then configure your pipeline variables in the GitLab UI to control deployment targets, test suites, and build artifacts.'
      }
    ],
    defaultScript: `# Snippet from .gitlab-ci.yml — Scheduled Pipeline
# Reference this schedule in your .gitlab-ci.yml:
# only:
#   - schedules

stages:
  - build
  - test
  - deploy

build_nightly:
  stage: build
  script:
    - npm ci
    - npm run build
  only:
    - schedules
  variables:
    CI_COMMIT_MESSAGE: "Scheduled nightly build"

test_suite:
  stage: test
  script:
    - npm ci
    - npm run test:full
  only:
    - schedules

# Then in GitL Settings → CI/CD → Schedules, add:
# Cron: 0 3 * * *
# Timezone: UTC
# Description: Nightly full test suite
`,
  },
];

/** Convenience lookup by id/slug. */
export function getToolById(id) {
  return toolsDictionary.find((tool) => tool.id === id);
}

export default toolsDictionary;
