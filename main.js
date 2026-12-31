const { Notice, Plugin } = require("obsidian");
const { spawn } = require("child_process");
const { existsSync } = require("fs");

// Debian/Ubuntu alias for the default terminal
// (change it with: sudo update-alternatives --config x-terminal-emulator)
const TERMINAL = "x-terminal-emulator";

// The Flatpak sandbox cannot start host programs, but it can open links. This one is
// handled on the host by ~/.local/share/applications/vault-terminal-url-handler.desktop,
// which has the vault path hardcoded.
const HANDLER_URL = "vault-terminal://open";

// An immediate failure means the launch failed. Later non-zero exits are just
// the exit status of the shell the user closed.
const LAUNCH_WINDOW_MS = 3000;

function openTerminal(cwd) {
  const isFlatpak = existsSync("/.flatpak-info");
  const [command, args] = isFlatpak ? ["xdg-open", [HANDLER_URL]] : [TERMINAL, []];

  const startedAt = Date.now();
  const child = spawn(command, args, {
    cwd,
    detached: true,
    stdio: ["ignore", "ignore", "pipe"],
  });

  let stderr = "";
  child.stderr.on("data", (chunk) => (stderr += chunk));
  child.on("error", (err) => new Notice(`Could not open terminal: ${err.message}`, 10000));
  child.on("close", (code) => {
    if (!code || Date.now() - startedAt > LAUNCH_WINDOW_MS) return;
    new Notice(`Could not open terminal: ${stderr.trim() || `exit code ${code}`}`, 10000);
  });
  child.unref();
}

module.exports = class OpenTerminalPlugin extends Plugin {
  onload() {
    this.addRibbonIcon("terminal", "Open terminal in vault root", () =>
      openTerminal(this.app.vault.adapter.getBasePath())
    );
  }
};
