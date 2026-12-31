# Open Terminal

An [Obsidian](https://obsidian.md) plugin that adds a ribbon button for opening your system
default terminal in the vault root.

## Requirements

- Linux with `x-terminal-emulator` (Debian, Ubuntu and derivatives)
- Obsidian 1.16.2 or newer (the oldest version tested)

To change which terminal opens: `sudo update-alternatives --config x-terminal-emulator`

## Install

Run from this folder:

```sh
VAULT="/path/to/vault"
mkdir -p "$VAULT/.obsidian/plugins/open-terminal"
cp main.js manifest.json "$VAULT/.obsidian/plugins/open-terminal/"
```

Then enable **Open Terminal** in **Settings → Community plugins**.

### Extra step for Flatpak

Flatpak Obsidian also needs a link handler outside the sandbox. Without it, the button cannot
open a terminal. Run this from the same folder, with `VAULT` set to the vault's absolute path:

```sh
mkdir -p ~/.local/share/applications
sed "s#/path/to/vault#$VAULT#" vault-terminal-url-handler.desktop \
  > ~/.local/share/applications/vault-terminal-url-handler.desktop
update-desktop-database ~/.local/share/applications
xdg-mime default vault-terminal-url-handler.desktop x-scheme-handler/vault-terminal
```

The handler has one fixed vault path, so under Flatpak the button opens that vault no matter
which vault it is clicked in.

## How it works

- **Regular Obsidian:** the plugin starts the terminal directly.
- **Flatpak Obsidian:** the sandbox cannot start host programs, so the plugin opens
  `vault-terminal://open`, and the handler starts the terminal on the host. No extra Flatpak
  permission is needed. The handler ignores the link's contents, so a link can never pass in a
  command or path.

The plugin starts a program outside Obsidian (your terminal). It does not use the network,
collect data, or read or change your notes.

## Releasing

1. Set the new `version` in `manifest.json` (`x.y.z`).
2. If `minAppVersion` changed, add `"<version>": "<minAppVersion>"` to `versions.json`.
3. Commit, then tag with exactly the same version, without a `v`:

   ```sh
   git tag -a 1.2.0 -m "1.2.0"
   git push origin HEAD 1.2.0
   ```

4. GitHub Actions creates a draft release with `main.js` and `manifest.json`. Add release notes
   and publish it.

## License

[MIT](LICENSE)
