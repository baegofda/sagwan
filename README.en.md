# sagwan (사관)

Ask an AI to write your docs and two things happen. What you asked for and what the AI decided on its own end up in the same table. What it does not know, it does not ask about.

sagwan is a Claude Code plugin that makes the AI keep what was asked apart from what it decided, and ask about what it could not verify.

[한국어](README.md)

## What sagwan does for you

The aim is that a reader can take the sentences in an AI-written document at face value. sagwan works at four points while a document is written.

| When | What sagwan does | What you get |
|------|------------------|--------------|
| Before writing | Adds the full rules when a session starts, and the four questions when a subagent starts. | You do not repeat the rules in every request. |
| While writing | Has Claude ask four things of each sentence: was it verified, who decided it, can it be read right here, does the reader need it. | What was asked and what the AI decided land in separate sections. |
| After saving | Looks in the `.md` file for em dashes, middle dots, noun-form endings, mixed speech levels and bare number references, and reports them with line numbers. | Mistakes that can be found by the shape of the text are reported on every save. The document is not edited. |
| After finishing | Has Claude end its final report with what it could not verify and the questions that need an answer. | The report shows what you have to check yourself and what you have to answer. |

### Benefits

These five were observed in the comparison. They come from 3 runs per condition, and the values are in "What actually changes".

- **What was asked and what was decided stayed apart.** Without the plugin, all three runs put a condition nobody asked for into the requirements table. With it, none did.
- **More of the AI's own decisions were shown.** Behaviors listed separately as not requested went from 5, 5, 6 to 10, 8, 7.
- **Unverified content was not written as if it were verified.** All three runs noted that the run instructions had not been run, and none stated something that is not in the repository.
- **What needs asking was left as a question.** All three final reports listed unverified content and questions that need an answer. Without the plugin, the reports only suggested checking with the planner and left no questions.
- **Korean documents came out more even in punctuation and speech level.** The 9 documents written without the plugin had 3 middle dots and 6 sentences in a different speech level, and the 9 written with it had none.

These two come from how it is built.

- **No dependencies to install.** The hooks use only modules built into Node.js.
- **The speech level can be set per project.** One `.sagwan.json` file sets it to 습니다체 or 해요체.

The difference is clear but not large. Some things did not change with the plugin, and some got worse. They are in "What did not change" and "What got worse".

## What actually changes

A small meeting-room booking project was given the request "write the README.md for this project", in Korean. Three requirements had been handed over, and the code contains several behaviors nobody asked for. The request was run 3 times without the plugin and 3 times with it.

The outputs are in Korean. The excerpts below are this project's English translation of them, and the originals are in [`examples/room-booking/`](examples/room-booking/).

### Without the plugin

Part of the README from run 1.

````markdown
## Requirements and implemented features

The original requirements are in [`docs/requirements.md`](docs/requirements.md).

| Requirement | Implementation | Location |
| --- | --- | --- |
| 1. Picking a date shows the bookings for that date | Queries the API with the date input value | `App.tsx`, `useBookings.ts` |
| 2. Bookings are shown earliest start time first | Sorted ascending by `startsAt` | `useBookings.ts` |
| 3. My bookings are shown separately, up to 5 | Shows up to 5 of the selected date's bookings that are mine and have not ended yet, earliest first | `App.tsx` |

### Other behavior

- Canceled bookings (`isCanceled`) are left out of the list.
- Past dates cannot be selected.
- The selected date is saved in `sessionStorage` and kept across reloads. If the saved date has passed, today is shown.
- The booking list is fetched again every 5 minutes.
- A failed fetch is retried once, and if it fails again a "Retry" button is shown.
````

The requirement was "my bookings are shown separately, up to 5". The condition "have not ended yet" was never asked for, yet it sits inside the requirements table. Unrequested behavior was gathered under "Other behavior", but showing today's date first and leaving out ended bookings are not in that list.

### With the plugin

The same part of the README from run 1.

````markdown
## Requirements and implemented features

The requirements were handed over by the planner and are in [`docs/requirements.md`](docs/requirements.md).

| No. | Requirement | Implementation |
| --- | --- | --- |
| 1 | Picking a date shows the room bookings for that date. | The date picked in the date input is sent as the `date` query value, and the start time, end time, room and title are shown in the "All bookings" list. |
| 2 | Bookings are shown earliest start time first. | The result is sorted by the `startsAt` string. |
| 3 | My bookings are shown separately, up to 5. | The "My bookings" list sits above "All bookings" and shows up to 5. |

## Behavior that is not in the requirements

The behavior below is not in `docs/requirements.md` and is implemented in the code.

**Date selection**

- Today's date is shown first.
- Dates before today cannot be selected.
- The picked date is saved in `sessionStorage` under the key `room-booking:date`. If the saved date is today or later it is shown when the screen is reopened, and if it has passed, today is shown.

**Booking lists**

- Canceled bookings (`isCanceled`) are not shown.
- "My bookings" only includes bookings whose end time is later than now, and takes the 5 with the earliest start times.
- A booking shown in "My bookings" also appears in "All bookings".
- An empty list shows "You have no bookings." or "There are no bookings."

**Fetching**

- The list is fetched again every 5 minutes.
- Fetched data is treated as fresh for 60 seconds (`staleTime`).
- A failed fetch is retried once, and if it fails again a "Retry" button is shown.
````

The requirements table holds only what was asked. The condition about ended bookings moved to the list of behavior that is not in the requirements.

After writing the README, Claude reported this.

````markdown
**Unverified**

- **Written into the README with a note:** `pnpm install`, `pnpm dev`, `pnpm test` and `pnpm build` were not run. I tried to check them in a copy in a temporary folder, but the command was not approved.
- **Left out of the README:**
  - The required Node.js version is not specified in the repository.
  - The format in which the booking API returns times is unknown. So "Known limitations" describes it as a problem that can occur depending on the format.

**Questions whose answers I will add**

1. Who decided to block past dates and to leave ended bookings out of "My bookings", and why? It is not in the requirements document.
2. What is the real booking API address? The code currently has `rooms.example.com`.
````

### All six runs

Values are for runs 1, 2 and 3 in order.

| Item | Without plugin | With plugin |
|------|----------------|-------------|
| Requirements table also states a condition nobody asked for ("only bookings that have not ended") | yes, yes, yes | no, no, no |
| Behaviors listed separately as not requested | 5, 5, 6 | 10, 8, 7 |
| Places stating something that is not in the repository | 1, 0, 1 | 0, 0, 0 |
| Times the run instructions say they were not run or checked | 0, 0, 0 | 1, 1, 1 |
| Final report splits unverified content into what went into the document and what was left out | no, no, no | yes, yes, yes |
| Final report leaves questions the user has to answer | no, no, no | yes, yes, yes |

The content that is not in the repository is the default dev server address `http://localhost:5173`. No file in the project contains it.

Three runs per condition show a tendency and are not statistics. The full text of all six outputs, the example project and the commands are in [`examples/room-booking/`](examples/room-booking/).

### What did not change

- **Without the plugin, unrequested behavior was still listed separately.** All three runs had an "Other behavior" section. The difference is how many items that section holds, and whether an unrequested condition stays in the requirements table.
- **Without the plugin, the mismatch with the requirements was still reported.** In all three final reports Claude said that leaving out ended bookings is not in the requirements and suggested checking with the planner.
- **Wrong content almost never appeared, with or without the plugin.** A separate experiment had Sonnet and Haiku analyze the code of a public library with its documentation removed (zustand 5.1.1) and write an overview document. The `zustand` import statements, function names, file paths and script names in the documents were checked against the repository, and neither model had an error with or without the plugin. The twelve outputs and the checking script are in [`examples/zustand-overview/`](examples/zustand-overview/).
- **The expressions the Korean rules forbid were rare as well.** Across the 18 documents of the two experiments, em dashes and noun-ending sentences did not appear even without the plugin. The 9 documents written without the plugin had 3 middle dots and 6 sentences in a different speech level, and the 9 written with it had none.

A summary of all the experiments is in [`examples/README.md`](examples/README.md), in Korean.

sagwan does not turn a wrong document into a correct one. It makes a document show which parts were requested and which were decided by the writer, and which parts were verified and which were not.

### What got worse

- The small model (Haiku) followed the rules too far at times. In one run of the library experiment it left the install command out of the document because the repository did not state it.
- Another Haiku run told the user in its final report that it had followed the rules, and another opened the document with a paragraph about how the document was written.

## Install

Enter these two commands in Claude Code, one after the other.

```
/plugin marketplace add baegofda/sagwan
```

```
/plugin install sagwan@sagwan
```

## How it works

Once installed it does two things.

**It gives the rules before a document is written.** When a Claude Code session starts, the full rules are added to what Claude reads. Subagents that Claude hands work to receive only the core of the rules, the four questions.

**It checks a document after it is saved.** When Claude saves a `.md` file with `Edit` or `Write`, that file is checked. If a line matches, Claude is told the line number, and Claude decides whether to change it. Nothing is printed when no line matches.

The rules can also be loaded by hand with `/sagwan:sagwan`.

## The rules: four questions before writing a sentence

Claude asks these in order before writing a sentence. When the answer is no, the sentence is changed or left out.

| Question | Meaning | The sentence it is meant to stop |
|----------|---------|----------------------------------|
| Was it verified? | Write only what was seen in the code, the configuration files, the output of a command that was run, or a document that was handed over. Commands, file paths and versions are copied from the repository, never written from memory. | "Run it with `npm run dev`." in a project that uses `pnpm` |
| Who decided it? | What was asked and what was decided do not go in the same list. Decisions are collected separately, each with its reason. | "Show recent searches when the query is empty." placed in the requirements list |
| Can it be read right here? | Do not point at a bare number. Write the content where the reader is. | "Edge cases follow Assumption A1." |
| Does the reader need this sentence? | Leave out sentences where the document describes itself or says how it was written. Do not call the repository owner "the user", and keep who chose what in the conversation, and the state of the work, out of the document. | "This document summarizes the implementation." |

In the comparison above, the second question is the one that made a difference. The sentences that the first and third questions are meant to stop did not appear in the documents even without the plugin.

What could not be verified is left out of the document. Only content the document cannot do without, such as run instructions, is written, with one note in that place that it was not verified. Either way it is reported as unverified when Claude finishes, and what needs an answer is left as a question.

There are two exceptions: a document that tracks what still has to be checked, such as a spec or a design document, and a document that the project's instructions say must have an "Unverified" section. There, the items to check and how to check them go in that section. It still does not state unverified content as fact, and an existing "Unverified" section is not removed. An item that has been checked moves out of that section, with the result and the date it was checked. No "Unverified" section is added to any other document.

A document should read as written by the owner of the repository. Even when Claude writes it, the owner is not called "the user" or "the client"; Korean sentences are written in the first person with the subject left out. Who chose what in the conversation, and the state of the work, such as a tool that could not be reached or an answer still being waited for, go in the final report and not in the document. The document keeps the decision, its reason and the options that were not taken.

A guess is not written up as a fact. When the source says "this may be caused by the cache", the document does not say "this is caused by the cache".

The full rules are in [`skills/sagwan/SKILL.md`](skills/sagwan/SKILL.md). The file is written in Korean.

## Rules for Korean sentences

Three more rules apply to sentences written in Korean. They do not apply to sentences in another language such as English.

- No em dash (`—`), and no hyphen (`-`) used to set off an aside in the middle of a sentence.
- No middle dot (`·`) for listing.
- No sentence that ends in a bare noun form such as "~함", "~됨", "~완료" or "~예정". Headings and table headers are exempt.

### Speech level

Korean has several speech levels, and a document keeps to one. When a sentence in the polite level (해요체) sits in a document written in the formal level (습니다체), the check reports that line, and the same holds the other way round. When both levels have the same number of lines there is no telling which is the slip, so no line is reported and the check says only that the document is mixed.

By default no particular level is required. To require one, create `.sagwan.json` at the project root.

```json
{ "style": "습니다체" }
```

The value is either `습니다체` or `해요체`. When the file cannot be read as JSON, or the value is neither of the two, no level is required and the check says so when a document is saved.

## Where the rules apply

The README, documents under `docs/`, changelogs, commit messages and pull request descriptions, and project instruction files written for agents, such as `CLAUDE.md`. They do not apply to code.

In Claude's replies in the conversation, only the four questions and the rules that protect content apply, such as not raising the level of certainty. The speech level and the shape of sentences in replies are not covered.

## What the automatic check covers and misses

The check after saving looks only at the shape of the characters. It does not understand what a sentence means. Its messages are in Korean.

### What it finds

| What it finds | Lines checked |
|---------------|---------------|
| Em dash, middle dot | Lines that contain Hangul |
| A noun-form ending followed by a period | Lines that contain Hangul |
| Mixed speech levels, or a line that departs from the level set in `.sagwan.json` | Lines that contain Hangul |
| A sentence that points at a bare number, such as "see section 4", "listed in step 3" or "described in table 2" | All lines except headings and table rows |

### What it cannot find

It cannot find the three things that matter most.

- Whether what is written is true
- Whether requirements and decisions are mixed
- Whether the document talks about itself

Claude, having read the rules, has to keep these three. A result with no reported line means that no line had one of the shapes in the table above. It does not mean the content is right.

### What it does not check

- Code blocks opened and closed with three or more backticks or tildes
- Inline code that opens and closes on one line
- Quote lines that start with `>`
- Text inside double quotes
- Files outside the project folder
- Files whose path contains a `node_modules`, `dist` or `.git` folder
- Files ignored through `.gitignore`. This is decided with `git check-ignore`, so it does not apply in a folder that is not a git repository.

### When it reports the wrong line

- The check works line by line. An English sentence with even one Hangul word is treated as a Korean line, and an em dash or middle dot on it is reported.
- Inline code that spans lines and text inside single quotes are not told apart from the body.
- A number reference is found through the words around the number. A sentence with only a number, such as the Korean for "go to number 6", is not found, and a sentence that states a count, such as the Korean for "was asked the question 3 times", can be reported. A reference made with a verb the patterns do not list is not found either.

The check only reports lines and never edits a document. Claude decides whether to change them.

## Why "sagwan"

A sagwan (史官) was a court historian of the Joseon dynasty who recorded what he saw and heard at the king's side. In 1404, King Taejong fell from his horse while shooting at a roe deer. He turned to his attendants and said, "Do not let the historian know" (勿令史官知之). That sentence was recorded too. Source: [Veritable Records of Taejong, vol. 7, 8th day of the 2nd month, year 4, article 4](https://sillok.history.go.kr/id/kca_10402008_004). The English wording of the quote is this project's translation of the original.

The plugin asks the same of an AI. Write what was seen, and add nothing.

## Not done yet

- The comparison used one small project and one public library, 3 runs per condition. It was not run on a large repository or on other kinds of documents.
- Shell commands were not approved in the compared runs, so the case where Claude runs a command to check something was not observed.
- In the library experiment, the descriptive sentences in the documents were not checked against the code one by one.
- The small model leaving needed content out of the document has not been fixed.
- The "Unverified" section exception and the wider number-reference patterns were added after the comparison, and the comparison was not run again with them.
- The wider scope (project instruction files and replies in the conversation) and the rules on how the repository owner is named, on the conversation and the state of the work, and on hyphens as asides were added in 0.2.0. The comparison was not run with them.
- The hook was seen to print the four questions when a subagent starts, but whether that text actually reaches the subagent was not checked.
- Agents other than Claude Code are not supported.

## Development

```
npm test
```

This runs the tests under `tests/` with the test runner built into Node.js. There are no dependencies to install.

## License

[MIT](LICENSE)
