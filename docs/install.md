# Install Muster on macOS, Windows, and Linux

Muster is a free desktop app. You do not need a terminal, Bun, Rust, Python,
an account, or an API key. Download the installer for your system from the
[latest release](https://github.com/saiphanindra1010/muster/releases/latest),
open it, and follow the steps below for your computer.

> The installers are not code-signed yet, so your computer may show a
> security warning on first launch. That is expected for new apps. The
> exact steps to continue are listed for each system below. Always download
> only from the official Muster releases page.

## Windows

1. Download the `.exe` installer.
2. Double-click it. If Windows SmartScreen appears ("Windows protected your
   PC"), click **More info**, then **Run anyway**.
3. Follow the installer. Muster opens when it finishes.

## macOS

1. Download the `.dmg` file and open it.
2. Drag **Muster** into the **Applications** folder.
3. Open Applications and **right-click** Muster → **Open**. If macOS says it
   can't check the app, click **Open** again (or go to
   *System Settings → Privacy & Security* and choose **Open Anyway**).

## Linux

Either:

- **Debian/Ubuntu (.deb):** double-click the `.deb` file and choose
  *Install*. Or, the Software app will offer to install it.
- **Any distro (.AppImage):** download the `.AppImage`, right-click →
  *Properties* → *Allow executing as a program* (or run
  `chmod +x Muster*.AppImage` near it once), then double-click it.

## First launch

1. Muster starts its engine on your own computer. You may see
   "Starting up…" for a few seconds. That is normal the first time.
2. Click **Create your first bot**, give it a **name**, pick a **face**,
   and click **Create**.
3. Type a task like *"Plan a weekend trip"* and press Enter.
   No account or API key is needed. Muster uses a free model by default.
   (An internet connection is required so the free model can reply.)

That's it. Bots keep working in the background while you use other chats.

## When a bot asks permission

Sometimes a bot stops and shows:

> *Your bot wants to run a command / change a file…*
> **[Allow once] [Always allow] [Block]**

- **Allow once:** Only use this if the action is exactly what you asked for.
- **Always allow:** Only use this for safe, repeated actions, such as web
  searches. Never use it for commands or file changes.
- **Block:** Tap this whenever you were not expecting the request.

Bots may also ask you a question with options you can tap, such as
"Which city?" Pick one, or type your own answer, then select
**Send answer**.

## Your data, backup, and uninstall

- Everything (bots, chats, and settings) lives in one folder on this computer:
  - Linux: `~/.local/share/com.muster.app/muster/data`
  - macOS: `~/Library/Application Support/com.muster.app/muster/data`
  - Windows: `%LOCALAPPDATA%\com.muster.app\muster\data`
- **Back up:** copy that folder somewhere safe (USB drive, external disk).
  Treat the copy like a private file. It contains your chats.
- **Uninstall/reinstall/update:** removing and reinstalling Muster does
  **not** delete that folder. Your bots and chats will still be there when
  you open the new version. Only deleting the folder itself erases them.
- **Updating:** Muster checks for new versions and shows an
  **Update now** button in the sidebar when one is ready. Tap it and the
  app downloads, installs, and restarts itself. Your data stays intact. (In
  browser mode instead of the desktop app, the button downloads the
  installer; double-click it to install over the old version.)

## Safety basics

- Keep your computer password enabled, use auto-lock, and enable disk
  encryption (BitLocker, FileVault, or LUKS). Your chats are stored on
  this computer, so encryption helps protect them.
- Do not paste passwords, one-time codes, bank details, medical details,
  or ID details into chat. With cloud or free models, your message text
  is sent to the model provider to generate the reply.
- Only add apps from the **Apps** screen that you actually need. Never
  paste tokens into Muster on a computer that is not yours.
- If a bot does something you didn't ask for, tap **Block**, then ask the
  bot in chat what happened before continuing.
