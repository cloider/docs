import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const SITE_URL = 'https://docs.cloider.com';
const DESCRIPTION =
  'Cloider documentation: serverless Kubernetes, apps, managed PostgreSQL, MySQL, MongoDB and Redis, ' +
  'S3 object storage, container registry, domains and DNS. Guides and examples for the dashboard, CLI, ' +
  'Terraform, REST API and MCP.';

// The deployment strategy for agents, at the top of llms.txt and llms-full.txt. cloider.com/llms.txt carries the
// same section (services/web/server/routes/llms.txt.ts), keep them in step.
const AGENT_STRATEGY = `## Deployment strategy for AI agents

For agents that deploy to Cloider with the \`cloider\` CLI or the Cloider MCP server (\`cloider mcp\`). What the user asks
for comes first. These are the defaults. Start with \`cloider whoami\` (MCP \`whoami\`) to confirm the account and that the
token can write.

Use the simplest model that fits: a bucket website for a static site, an app for a web service, and Kubernetes only
when the application needs it. Use Cloider's managed databases for PostgreSQL, MySQL, MongoDB and Redis instead of
running them yourself.

### 1. Static websites: a bucket with static website hosting

A site that is only HTML, CSS, JavaScript and assets, or a build that outputs them (\`dist/\`, \`build/\`, \`out/\`) and runs
no server, goes in a public bucket with static website hosting. Make it an app only if the user asks.

    cloider bucket create <name> --public --website --wait
    cloider bucket upload <name> ./dist -r
    cloider bucket website <name> on --index index.html --error index.html   # single-page apps

MCP: \`create_bucket\`, \`upload_bucket_objects\`, \`set_bucket_website\`. Bucket names are unique across Cloider. To publish
a new version, build and upload again. A site that renders on the server (Next.js or Nuxt with SSR, for example) is an
app.

### 2. Everything else: an app (App Engine)

Deploy web services and APIs as Cloider apps unless the user asks for Kubernetes or the application needs something in
section 4. Cloider builds an app from its Dockerfile or with a buildpack, runs 1 to 100 replicas and serves it over
HTTPS on a free cloider.app address or a custom domain. A task that runs on a schedule is a cron job app
(\`cloider app create ... --schedule '<cron>'\`).

### 3. An app's first deploy: deploy from git when there is a remote

Before an app's first deploy, run \`git remote -v\`. If the remote is on GitHub, GitLab or Bitbucket:

1. Check that the provider is connected and sees the repository: \`cloider git installations <github|gitlab|bitbucket>\`
   and \`cloider git repos <provider>\` (MCP \`list_git_installations\`, \`list_git_repositories\`).
2. If it isn't, run \`cloider git connect <provider>\` (MCP \`connect_git_provider\`). It opens the dashboard in the browser
   and prints the link. You can't finish it yourself: ask the user to approve it there (on GitHub, they choose the
   repositories Cloider may see, which must include this one), then check again.
3. Push the commits to deploy. A git app builds the remote branch, not the local folder.
4. Create the app from the repository: \`cloider app create --git <provider> --repo <owner/repo>\`, adding
   \`--branch <branch>\` to deploy a branch other than the repository's default (MCP \`create_app_from_git\`).

Auto deploy is on, so every push to the branch builds and deploys a new version. On GitLab it needs the Maintainer role
on the project, and on Bitbucket admin access to the repository. Without that, Cloider turns auto deploy off, and you
deploy with \`cloider deploy --git --app <app>\`.

With no remote on these providers, or if the user doesn't want to connect it, deploy the folder: \`cloider deploy\`
(MCP \`deploy_app\` with the folder's absolute path). It links the folder to the app in \`.cloider/app.json\`.

### 4. When to use Kubernetes instead of an app

Create a Cloider Kubernetes cluster (\`cloider cluster create <name>\`, then
\`cloider cluster kubeconfig <name> --merge --use\`) when the user asks for one, or when the application needs:

- Files on a persistent disk. An app's filesystem is reset on every restart and deploy. Files the app can keep in a
  bucket or a database don't need Kubernetes.
- Several services that call each other privately. Apps are only reachable over public HTTPS on their domains.
- Traffic other than HTTP and HTTPS on one port: gRPC, raw TCP or UDP (WebRTC media, MQTT, SMTP, game servers), or
  several ports. A cluster publishes any TCP or UDP port with a \`LoadBalancer\` Service. WebSockets work on apps.
- A process that doesn't listen on a port, such as a queue worker. An app has to answer on its port to deploy.
- A database or stateful service Cloider doesn't manage (Elasticsearch, ClickHouse, Cassandra), or a message broker
  such as Kafka, RabbitMQ or NATS.
- More than 2 vCPU or 4096 MB of memory per instance, or more than one container per instance (sidecars).
- Kubernetes tooling: Helm charts, operators, custom resources or existing manifests.

### 5. Existing CI/CD pipelines

If the repository has a pipeline (\`.github/workflows/\`, \`.gitlab-ci.yml\`, \`bitbucket-pipelines.yml\`, \`Jenkinsfile\`,
\`.circleci/config.yml\`, \`.travis.yml\`, \`azure-pipelines.yml\`, \`.drone.yml\` and the like), ask the user whether it should
deploy to Cloider. If they agree, keep its build and test steps and change only what deploys:

- Install the CLI in the job: \`curl -fsSL https://cloider.com/install.sh | sh\`.
- Ask the user to create an API token in the dashboard (Access Control, API Tokens) and store it as the secret
  \`CLOIDER_TOKEN\`. It needs Read & Write to deploy an app or upload a site, and Read only to fetch a kubeconfig. Never
  print or commit it.
- After the tests, deploy:
  - A git app: \`cloider deploy --git --app <app>\`. First turn the app's auto deploy off with
    \`cloider app git <app> --auto-deploy=false\` (MCP \`update_app_git\`), so only commits that pass the pipeline deploy.
    Auto deploy and the pipeline must not both deploy one app.
  - An app deployed from a folder: \`cloider deploy --app <app>\`.
  - A bucket website: build, then \`cloider bucket upload <bucket> ./dist -r\`.
  - A cluster: \`cloider cluster kubeconfig <cluster> --merge --use\`, then the pipeline's own \`kubectl\` or \`helm\` steps.

Ask before anything that deletes data or changes production.

Docs: [AI coding agents](${SITE_URL}/mcp/ai-coding-agents.md), [Static websites](${SITE_URL}/object-storage/static-websites.md),
[Deploy from git](${SITE_URL}/apps/deploy-from-git.md), [CI/CD with GitHub Actions](${SITE_URL}/guides/ci-cd-with-github-actions.md),
[CI/CD with GitLab](${SITE_URL}/guides/ci-cd-with-gitlab.md)`;

const config: Config = {
  title: 'Cloider Docs',
  tagline: 'Pay as you go serverless Kubernetes, apps, databases and storage',
  favicon: 'favicon.ico',

  url: SITE_URL,
  baseUrl: '/',
  trailingSlash: false,

  organizationName: 'cloider',
  projectName: 'docs',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  onDuplicateRoutes: 'throw',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
      onBrokenMarkdownImages: 'throw',
    },
  },

  themes: ['@docusaurus/theme-mermaid'],

  headTags: [
    {tagName: 'link', attributes: {rel: 'preconnect', href: 'https://fonts.googleapis.com'}},
    {tagName: 'link', attributes: {rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous'}},
    {
      tagName: 'link',
      attributes: {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;900&family=Roboto+Mono:wght@400;500;600&display=swap',
      },
    },
    {tagName: 'link', attributes: {rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png'}},
    {tagName: 'link', attributes: {rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png'}},
    {tagName: 'link', attributes: {rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png'}},
    // Points AI crawlers and agents at the plain text versions of the docs
    {tagName: 'link', attributes: {rel: 'alternate', type: 'text/plain', title: 'llms.txt', href: '/llms.txt'}},
    {tagName: 'link', attributes: {rel: 'alternate', type: 'text/plain', title: 'llms-full.txt', href: '/llms-full.txt'}},
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': 'https://cloider.com/#organization',
            name: 'Cloider',
            url: 'https://cloider.com',
            logo: `${SITE_URL}/img/logo.png`,
            sameAs: [
              'https://x.com/cloider',
              'https://www.linkedin.com/company/cloider',
              'https://www.youtube.com/@cloider',
              'https://fb.com/cloider',
              'https://instagram.com/cloider_cloud',
              'https://github.com/cloider',
            ],
          },
          {
            '@type': 'WebSite',
            '@id': `${SITE_URL}/#website`,
            name: 'Cloider Docs',
            url: SITE_URL,
            description: DESCRIPTION,
            inLanguage: 'en',
            publisher: {'@id': 'https://cloider.com/#organization'},
            potentialAction: {
              '@type': 'SearchAction',
              target: `${SITE_URL}/search?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          },
        ],
      }),
    },
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          showLastUpdateTime: true,
          breadcrumbs: true,
          // A section's overview page is already its category link, so it is left
          // out of the items generated from the same folder
          async sidebarItemsGenerator({defaultSidebarItemsGenerator, ...args}) {
            const items = await defaultSidebarItemsGenerator(args);
            const dir = args.item.dirName;
            return items.filter(
              (item) => !(item.type === 'doc' && (item.id === `${dir}/overview` || item.id === `${dir}/index`)),
            );
          },
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
        sitemap: {
          lastmod: 'date',
          changefreq: 'weekly',
          priority: 0.5,
          ignorePatterns: ['/search'],
          filename: 'sitemap.xml',
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        indexBlog: false,
        indexPages: false,
        docsRouteBasePath: '/',
        language: ['en'],
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
        searchResultLimits: 10,
        searchBarShortcutHint: true,
      },
    ],
    [
      'docusaurus-plugin-llms',
      {
        title: 'Cloider documentation',
        description: DESCRIPTION,
        generateLLMsTxt: true,
        generateLLMsFullTxt: true,
        generateMarkdownFiles: true,
        // either one replaces the plugin's default first line, so each repeats it
        rootContent: `This file contains links to documentation sections following the llmstxt.org standard.\n\n${AGENT_STRATEGY}`,
        fullRootContent: `This file contains all documentation content in a single document following the llmstxt.org standard.\n\n${AGENT_STRATEGY}`,
        excludeImports: true,
        removeDuplicateHeadings: true,
        includeOrder: [
          'introduction.mdx',
          'quick-start.mdx',
          'get-started/**',
          'concepts/**',
          'apps/**',
          'kubernetes/**',
          'databases/**',
          'object-storage/**',
          'container-registry/**',
          'domains/**',
          'account/**',
          'guides/**',
          'cli/**',
          'terraform/**',
          'api/**',
          'mcp/**',
          'reference/**',
        ],
      },
    ],
  ],

  themeConfig: {
    image: 'img/social-card.png',
    metadata: [
      {name: 'keywords', content: 'cloider, serverless kubernetes, pay as you go kubernetes, managed postgresql, managed mysql, managed redis, managed mongodb, s3 object storage, container registry, paas, kubernetes hosting, cloider cli, cloider terraform, cloider api, cloider mcp'},
      {name: 'twitter:card', content: 'summary_large_image'},
      {name: 'twitter:site', content: '@cloider'},
      {name: 'theme-color', content: '#050d1b'},
      {property: 'og:type', content: 'website'},
      {property: 'og:site_name', content: 'Cloider Docs'},
      {property: 'og:locale', content: 'en_US'},
    ],
    colorMode: {
      defaultMode: 'dark',
      disableSwitch: false,
      respectPrefersColorScheme: false,
    },
    docs: {
      sidebar: {
        hideable: true,
        autoCollapseCategories: true,
      },
    },
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 4,
    },
    announcementBar: {
      id: 'welcome-credit',
      content:
        'New to Cloider? Every new account gets a 14-day trial with $25 of credit. <a href="https://cloider.com" target="_blank" rel="noopener">Sign up</a>',
      backgroundColor: '#003c71',
      textColor: '#e4f6ff',
      isCloseable: true,
    },
    navbar: {
      title: 'Cloider',
      hideOnScroll: false,
      logo: {
        alt: 'Cloider logo',
        src: 'img/logo.png',
        width: 34,
        height: 34,
      },
      // Plain links with activeBaseRegex: every page is in the one sidebar, so doc
      // type items would all show as active on every page
      items: [
        {
          to: '/introduction',
          label: 'Docs',
          position: 'left',
          activeBaseRegex: '^/(introduction|quick-start|get-started|concepts|account|reference)(/|$)',
        },
        {
          type: 'dropdown',
          label: 'Products',
          position: 'left',
          items: [
            {to: '/apps/overview', label: 'Apps', activeBaseRegex: '^/apps/'},
            {to: '/kubernetes/overview', label: 'Kubernetes', activeBaseRegex: '^/kubernetes/'},
            {to: '/databases/overview', label: 'Databases', activeBaseRegex: '^/databases/'},
            {to: '/object-storage/overview', label: 'Object Storage', activeBaseRegex: '^/object-storage/'},
            {to: '/container-registry/overview', label: 'Container Registry', activeBaseRegex: '^/container-registry/'},
            {to: '/domains/overview', label: 'Domains and DNS', activeBaseRegex: '^/domains/'},
          ],
        },
        {to: '/cli/overview', label: 'CLI', position: 'left', activeBaseRegex: '^/cli/'},
        {to: '/terraform/overview', label: 'Terraform', position: 'left', activeBaseRegex: '^/terraform/'},
        {to: '/api/overview', label: 'API', position: 'left', activeBaseRegex: '^/api/'},
        {to: '/mcp/overview', label: 'MCP', position: 'left', activeBaseRegex: '^/mcp/'},
        {to: '/guides', label: 'Guides', position: 'left', activeBaseRegex: '^/guides(/|$)'},
        {href: 'https://cloider.com', label: 'cloider.com', position: 'right'},
        {
          href: 'https://cloider.com/dashboard',
          label: 'Dashboard',
          position: 'right',
          className: 'navbar-cta',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Products',
          items: [
            {label: 'Apps', to: '/apps/overview'},
            {label: 'Kubernetes', to: '/kubernetes/overview'},
            {label: 'Databases', to: '/databases/overview'},
            {label: 'Object Storage', to: '/object-storage/overview'},
            {label: 'Container Registry', to: '/container-registry/overview'},
            {label: 'Domains and DNS', to: '/domains/overview'},
          ],
        },
        {
          title: 'Tools',
          items: [
            {label: 'CLI', to: '/cli/overview'},
            {label: 'Terraform provider', to: '/terraform/overview'},
            {label: 'REST API', to: '/api/overview'},
            {label: 'MCP server', to: '/mcp/overview'},
          ],
        },
        {
          title: 'Resources',
          items: [
            {label: 'Quick start', to: '/quick-start'},
            {label: 'Guides', to: '/guides'},
            {label: 'FAQ', to: '/reference/faq'},
            {label: 'llms.txt', href: `${SITE_URL}/llms.txt`},
          ],
        },
        {
          title: 'Company',
          items: [
            {label: 'cloider.com', href: 'https://cloider.com'},
            {label: 'Pricing', href: 'https://cloider.com/#pricing'},
            {label: 'Contact us', href: 'https://cloider.com/contact-us'},
            {label: 'Privacy', href: 'https://cloider.com/privacy'},
            {label: 'Terms', href: 'https://cloider.com/terms'},
          ],
        },
      ],
      copyright: `© 2024-${new Date().getFullYear()} Cloider. All rights reserved.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.oceanicNext,
      additionalLanguages: ['bash', 'hcl', 'json', 'yaml', 'docker', 'sql', 'go', 'python', 'toml', 'ini', 'powershell', 'nginx', 'diff', 'php', 'ruby', 'java'],
      magicComments: [
        {className: 'theme-code-block-highlighted-line', line: 'highlight-next-line', block: {start: 'highlight-start', end: 'highlight-end'}},
      ],
    },
    mermaid: {
      theme: {light: 'neutral', dark: 'dark'},
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
