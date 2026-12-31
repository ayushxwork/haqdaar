# Haqdaar

[![CI](https://github.com/sattiku/haqdaar/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/sattiku/haqdaar/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/github/license/sattiku/haqdaar)](LICENSE)

**A free website that helps people in India find out which government schemes they may qualify for, in 13 languages.**

People can miss help that is meant for them because nobody told them about it, or because they took the wrong papers to the office. So Haqdaar also shows the papers to carry, where to go, and the official source of every rule. No login, and your answers never leave your device.

### [Try it: sattiku.github.io/haqdaar](https://sattiku.github.io/haqdaar/)

<!-- REPLACE THIS SCREENSHOT (issue #156): the current English results page, light mode, made-up answers, about 1600 px wide. -->
![Haqdaar's results screen in English, with the first scheme, what it pays and the papers to carry](docs/images/results.png)
<!-- A SHORT GIF COULD GO HERE: answering the questions on a phone-sized screen, with made-up answers. -->

<sub>The app running locally with sample answers. *Haqdaar* (हक़दार) means "the one entitled to it".</sub>

> [!IMPORTANT]
> **Haqdaar is not a government service, and its answers are not a final decision.** Always confirm with the local office before you travel or pay anything. Twelve of the thirteen languages are machine translations that no fluent speaker has reviewed yet. Haqdaar is not affiliated with Haqdarshak.

## Features

- **Eight or nine questions**, one per screen.
- **A clear answer for each scheme:** *you appear to meet the rules*, *you are close*, or *this does not apply now*.
- **A list to print and take with you:** what you get, the papers to carry, where to go, and why people are turned away.
- **A source for every rule:** the government page, and the date it was checked.
- **Private:** no account, cookies or analytics. See [what the network sees](docs/privacy.md).
- **13 languages.** Scheme details are in Bengali, Hindi, Marathi, Tamil, Telugu, Urdu and English. The other six show them in English.

## Scope

It covers eleven central government schemes:

| Scheme | In short |
|---|---|
| IGNOAPS, IGNWPS, IGNDPS | Old-age, widow and disability pensions |
| NFSA | Subsidised food grain |
| PM-JAY | Hospital cover from age 70 |
| PM-KISAN | Income support for farmers |
| APY, PM-SYM, PM-KMY | Pensions you pay into while working |
| PMJJBY, PMSBY | Low-cost life and accident insurance |

It does **not** cover state schemes yet, and it can't apply for you. It doesn't ask about every condition: some, such as income tax and government jobs, are only listed on the scheme's card.

## Quick start

You need [Node.js](https://nodejs.org) 24 (tested with 24.18.0), npm and an internet connection. No API key or account.

```bash
git clone https://github.com/sattiku/haqdaar.git
cd haqdaar
npm ci
npm run dev
```

Open <http://localhost:3000>, pick a language and answer the questions. To run the same checks as CI:

```bash
npm test
npm run test:rules
npm run typecheck
npm run lint
npm run build
```

## How it works

Fixed rules decide, never AI. [`lib/engine/evaluate.ts`](lib/engine/evaluate.ts) checks the answers against the rule files in [`lib/rules/`](lib/rules/), in the browser. [`lib/explain/`](lib/explain/) words each result from the rule file's own text or its stored translation. There is no server.

### Use the rules in your own project

The rules are also a small package, [`haqdaar-rules`](packages/rules/). It is not on npm yet. Build it in the `haqdaar` folder, then install the file:

```bash
npm pack ./packages/rules
mkdir ../try-rules && cd ../try-rules
npm init -y
npm install ../haqdaar/haqdaar-rules-0.1.0.tgz
```

Save this as `example.mjs` and run `node example.mjs`:

```js
import { AnswersSchema, SCHEMES, evaluate, schemesForState } from "haqdaar-rules";

const answers = AnswersSchema.parse({ // a made-up person
  ageYears: 68, monthlyHouseholdIncomeInr: 4000, landOwnedAcres: 0, rationCard: "priority",
  maritalStatus: "married", hasDisability: false, disabilityPercent: null,
  alreadyReceivesGovernmentPension: false, stateCode: "KA",
});

const schemes = schemesForState(SCHEMES, answers.stateCode);
for (const { schemeId, outcome } of evaluate(answers, schemes)) {
  if (outcome !== "not_eligible") console.log(schemeId, outcome);
}
```

It prints:

```text
ignoaps qualifies
nfsa qualifies
pmjay near_miss
pmsby qualifies
```

## Contribute

| | What you need | Start here |
|---|---|---|
| **Review a translation** | Fluency in one of the 12 languages. No coding: you can do it all on GitHub's website. | [Translator guide](CONTRIBUTING.md#review-a-translation) |
| **Add or fix a scheme** | Patience with official documents. A little TypeScript helps. | [Scheme guide](CONTRIBUTING.md#add-or-fix-a-scheme) |
| **Improve the code** | TypeScript and React. | [Developer guide](CONTRIBUTING.md#improve-the-code) |

**New here?** Read [the steps](CONTRIBUTING.md#your-first-contribution) and pick a [good first issue](https://github.com/sattiku/haqdaar/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22). Found a wrong rule? [Report it](https://github.com/sattiku/haqdaar/issues/new/choose) with a link to the official page.

## Learn more

- [Architecture](docs/architecture.md) and [original design](docs/design.md)
- [Research notes](docs/research/): the evidence behind each rule
- [Changelog](CHANGELOG.md), [Code of Conduct](CODE_OF_CONDUCT.md) and [Security](SECURITY.md)

## License

[MIT](LICENSE). Third-party fonts and icons are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
