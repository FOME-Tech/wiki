# Wiki

This is the source code for the FOME Wiki - [wiki.fome.tech](https://wiki.fome.tech).

## Development

FOME Wiki is built using [Docusaurus 3](https://docusaurus.io/).

### Installation

Required [Node.js](https://nodejs.dev/) is defined in [.nvmrc](/.nvmrc). If you use [nvm](https://github.com/nvm-sh/nvm), run `nvm use` to switch to the correct version.

To install dependencies, run:

```bash
npm install
```

### Local Development

```bash
npm start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

Docusaurus guides: [https://docusaurus.io/docs/category/guides](https://docusaurus.io/docs/category/guides)

#### Lint code

```bash
npm run lint

npm run lint:fix
```

### Build

```bash
npm run build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

### Redirection

Some addresses have client-side redirection set up here: [docusaurus.config.ts](/docusaurus.config.ts) (section `redirects: [...]`).

Those addresses come from the INI files (TS & HT). This gives more flexibility when wiki pages are moved or renamed.

Example:

```bash
https://wiki.fome.tech/r/fuel -> https://wiki.fome.tech/category/fuel/
```

### Deployment

Every push to `master` deploys the wiki and then regenerates the PDF. The same workflow ([deploy.yml](/.github/workflows/deploy.yml)) also runs weekly, to pick up firmware changes to the CAN DBC.

### CAN DBC

The tables on the [CAN page](https://wiki.fome.tech/CAN/) are generated from [FOME_CAN_verbose.dbc](https://github.com/FOME-Tech/fome-fw/blob/master/firmware/controllers/can/FOME_CAN_verbose.dbc) in the firmware repo, so make changes there, not here.

`npm start` and `npm run build` download the latest version and generate the tables, so neither is in git. Without an internet connection, they use the last download.

To see a firmware change on the wiki before it's merged, use its branch name:

```bash
FOME_FW_REF=my-branch npm start
```

### Link check

A build fails on broken links within the wiki. Links from TunerStudio to the wiki, and from the wiki to other websites, are checked weekly by [check-links.yml](/.github/workflows/check-links.yml), which lists broken ones in a GitHub issue. To run the check locally:

```bash
node scripts/checkLinks.js
```

Some shops block automated requests, so their links show as "unknown".

### Generate PDF

The PDF is generated from the live site after every deploy and published to the [`pdf` release](https://github.com/FOME-Tech/wiki/releases/tag/pdf). To generate it locally, follow the steps below.

Required [Prince XML](https://www.princexml.com/).

Build and serve docs locally before generating PDF:

```bash
npm run build
npm run serve
```

In another terminal, run this to generate PDF:

```bash
npm run pdf
```

The PDF is saved to `pdf/wiki.fome.pdf`.
