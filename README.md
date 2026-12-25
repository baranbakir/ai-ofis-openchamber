# AI Ofis for OpenChamber

**English** | [Türkçe](README.tr.md)

An OpenChamber extension that shows the open session as a live 3D office. Each root session is an office, and its subagents are the staff. The Claude Code version is a separate project, [AI-Ofis](https://github.com/baranbakir/AI-Ofis).

![AI Ofis open beside a chat in OpenChamber](docs/openchamber.jpg)

"Ofis" is Turkish for "office". The office is in Turkish when OpenChamber is set to Turkish, otherwise in English.

## Install

1. In OpenChamber, open **Settings → Extensions**.
2. Paste `https://github.com/baranbakir/ai-ofis-openchamber` into the **Folder, ZIP, or URL** field and choose **Add**. If you have downloaded the repository, you can enter the absolute path of its folder instead.
3. Allow the two permissions it asks for:
   - **Local service**: a small Node process that translates events.
   - **OpenCode access**: read-only access to sessions and events. It can see session content; it sends it nowhere and writes nothing to disk.

Open the office beside the chat from the icon rail on the right, or as a full page from **AI Ofis** in the left menu.

Requires OpenChamber 2.10.0 or later. Tested with OpenChamber 2.10.2 (web) and OpenCode 2.5.1. The VS Code version of OpenChamber does not load extensions.

## What shows what

| OpenCode | Office |
| --- | --- |
| User prompt | The manager plans |
| Subagent | A new employee, with its task and department |
| `shell` | A technician; a non-zero exit code counts as an error |
| MCP tool (`server_tool`) | That server in the rack |
| Permission request, question | A decision card, removed once answered |
| Reasoning, context compaction | A thought bubble |
| Writing a document (`.md`, `.txt`...) | Archived in the library |

The card is informational only; answer permissions in OpenChamber's own dialog. With no session open, the most recently active office is shown. The first time you look at an office, it starts from the current state instead of replaying earlier events.

## Develop

```sh
git clone https://github.com/baranbakir/AI-Ofis.git ai-ofis
git clone https://github.com/baranbakir/ai-ofis-openchamber.git
cd ai-ofis && npm install
cd ../ai-ofis-openchamber && npm install
npm run build
npm run typecheck
npm test
```

The AI-Ofis repository must sit next to this one in a folder named exactly `ai-ofis`: both share the source of the 3D office. You do not need it to use the extension, because `panel/` and `service/` are already built and self-contained. After changing the source, rebuild and commit those two folders. Raise `version` in `package.json` when releasing, so that installed copies are offered the update.

- `src/translate.ts`: translates OpenCode events into office events.
- `src/office.ts`: office state per session; pushes new events to the panel.
- `src/service.ts`: the process OpenChamber starts.
- `src/panel.ts`: the panel that connects the office to OpenChamber.
- `test/opencode-2.5.1.jsonl`: events recorded from a real OpenCode with a fake model.

## License

[MIT](LICENSE). Bundled libraries are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
