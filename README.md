# module-template

What the module does, in one sentence.

| | |
|---|---|
| Category | `io` |
| Commands | `module-template` |
| Skill | [skills/module-template/SKILL.md](skills/module-template/SKILL.md), how an assistant uses it |
| Depends on | `core`: its text kit, through `src/deps/core.ts` |
| Data | `<YENA_DATA>/module-template/notes.json` |
| Not exported | nothing |

The layout and what belongs where: [docs/modules.md](https://github.com/hyenayena/yenapi/blob/main/docs/modules.md) of yenapi.

## Development

`mod check <folder>` compares the module with yena's layout, `mod test <folder>` runs its typecheck and tests, and `mod install <folder>` turns it on.
