# Local Backup

![GitHub](https://img.shields.io/github/license/cgcel/obsidian-local-backup)
![Github all releases](https://img.shields.io/github/downloads/cgcel/obsidian-local-backup/total.svg)
![GitLab latest release](https://badgen.net/github/release/cgcel/obsidian-local-backup)
[![CodeQL](https://github.com/cgcel/obsidian-local-backup/actions/workflows/codeql.yml/badge.svg?branch=master)](https://github.com/cgcel/obsidian-local-backup/actions/workflows/codeql.yml)

Automatically creates a local backup of the vault.

## Features

- Backup on startup
- Backup on quit
- Setup backups' lifecycle
- Customize output path
- Interval backups
- Three backup methods: Internal ZIP, External archiver (7-Zip, WinRAR, Bandizip), Custom script
- Custom script backup support with dynamic parameter substitution
- Retry after failures
- Create specific file
- Ignore folders and files using wildcards

## How to use

### Setup the plugin

#### General Settings

![general-settings-1](screenshot/general-settings-1.png)
![general-settings-2](screenshot/general-settings-2.png)

##### Hints

1. Setup the output path depends on your computer platform.
2. Setup the Windows and Unix output path while you using these two platforms.

> *If you turn on interval backups, it is recommended to set a reasonable bakcup frequency, e.g. >=10min, this plugin costs CPU resources and Disk I/O resources, backup frequently might cause lagging.*

#### Backup Method Configuration

![file-archiver-settings](screenshot/file-archiver-settings.png)

##### Backup Methods

Choose from three backup methods:

1. **Use internal ZIP archiver** - Built-in compression using Node.js (default)
2. **Use external archiver program** - Uses installed programs like 7-Zip, WinRAR, or Bandizip
3. **Use command script for archiving** - Execute custom backup scripts with full control

##### Hints

1. For users with large vaults, it is recommended to use `External archiver program` or `Custom script` backup methods for better performance and control.
2. **External Archiver**: Configure the archiver type, file format, paths, and custom arguments in the "External Archiver Configuration" section.
3. **Custom Script**: Configure executable shell and script parameters in the "Script Configuration" section with support for placeholders.

The settings are organized into clear sections:
- **External Archiver Configuration**: Settings for 7-Zip, WinRAR, and Bandizip
- **Script Configuration**: Settings for custom backup scripts

##### Custom Script Configuration

**Windows Setup:**
- **Custom executable path**: Specify the shell executable (e.g., `cmd` or `C:\Program Files\PowerShell\7\pwsh.exe`)
- **Custom script arguments**: Must include the script path and parameters
  - For CMD: `/c C:\path\to\script.cmd {OUTPUT_DIR} {VAULT_PATH} {EXCLUSION}`
  - For PowerShell: `-File C:\path\to\script.ps1 {OUTPUT_DIR} {VAULT_PATH} {EXCLUSION}`

**Unix Setup:**
- **Custom script path**: Direct path to the script (e.g., `/home/user/backup.sh`)
- **Custom script arguments**: `{OUTPUT_DIR} {VAULT_PATH} {EXCLUSION}`

**Available Placeholders:**
- `{OUTPUT_DIR}` - The full path where the backup file should be created
- `{EXCLUSION}` - Comma-separated list of exclusion patterns from settings
- `{VAULT_PATH}` - The full path to the vault directory

##### Example Custom Scripts

**Windows CMD Configuration:**
- **Custom executable path**: `cmd`
- **Custom script arguments**: `/c C:\backup\backup.cmd {OUTPUT_DIR} {VAULT_PATH} {EXCLUSION}`

```batch
@echo off
rem backup.cmd - Windows batch backup script
set OUTPUT_FILE=%1
set VAULT_PATH=%2
set EXCLUSIONS=%3

echo Creating backup from %VAULT_PATH% to %OUTPUT_FILE%
robocopy "%VAULT_PATH%" "%OUTPUT_FILE%" /e /copyall /r:1 /w:1 /log+:"%OUTPUT_FILE%.log"
echo Backup completed successfully
```

**Windows PowerShell Configuration:**
- **Custom executable path**: `C:\Program Files\PowerShell\7\pwsh.exe`
- **Custom script arguments**: `-File C:\backup\backup.ps1 {OUTPUT_DIR} {VAULT_PATH} {EXCLUSION}`

```powershell
# backup.ps1 - PowerShell backup script
param($OutputFile, $VaultPath, $Exclusions)

Write-Host "Creating backup from $VaultPath to $OutputFile"
Compress-Archive -Path "$VaultPath\*" -DestinationPath $OutputFile -Force
Write-Host "Backup completed successfully"
```

**Unix Shell Configuration:**
- **Custom script path**: `/home/user/backup.sh`
- **Custom script arguments**: `{OUTPUT_DIR} {VAULT_PATH} {EXCLUSION}`

```bash
#!/bin/bash
# backup.sh - Unix shell backup script
OUTPUT_FILE="$1"
VAULT_PATH="$2"
EXCLUSIONS="$3"

echo "Creating backup from $VAULT_PATH to $OUTPUT_FILE"
tar -czf "$OUTPUT_FILE" -C "$(dirname "$VAULT_PATH")" "$(basename "$VAULT_PATH")"
echo "Backup completed successfully"
```

### Run a local backup command

#### Command panel

Enter the command panel using `Ctrl + P`.

![run-command](screenshot/run-command.png)

#### Create a specific backup

As you can see in the command panel screenshot above, you are available to create a specific backup file if you want to keep the file. The file created by this command would not delete by the plugin. But you have to name it different from the `Target name` setting. (eg. Target name: `dev-Backup-%Y_%m_%d-%H_%M_%S`, and your specific target name should not be the same format as Target name).

#### Sidebar icon

Click the sidebar icon.

![sidebar-icon](screenshot/sidebar-icon.png)

## Installation

### Install from plugin store

- Search `Local Backup` at Obsidian Community Plugins and install it.
- Enable `Local Backup`.
- [Setup](#how-to-use) `Local Backup`.
- Apply settings or restart Obsidian.
- Enjoy! 🎉

### Manually installing the plugin

- Copy over `main.js`, `styles.css`, `manifest.json` to your vault `VaultFolder/.obsidian/plugins/your-plugin-id/`.
- Open Obsidian and enable `Local Backup`.
- Follow the [guiding](#install-from-plugin-store) above.

## Contributing

### Build

**Code contributing is welcome! Just make a PR to master branch directly:)**

- Clone this repo.
- Make sure your NodeJS is at least v16 (`node --version`).
- `npm i` or `yarn` to install dependencies.
- `npm run dev` to start compilation in watch mode.
- `npm run build` to build the `main.js` in `./build`.

## Reference

- [adm-zip](https://github.com/cthackers/adm-zip)
- [7-Zip](https://www.7-zip.org/)
- [WinRAR](https://www.win-rar.com/)
- [Bandizip](https://www.bandisoft.com/)

## Sponsor this project

You could consider buy me a coffee if the plugin saves your time!

<div class="local-backup-bmac-container"><a href="https://www.buymeacoffee.com/cgcel" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" style="height: 40px !important;width: 144px !important;" ></a></div>

## License

**Obsidian Local Backup** is licensed under the MIT license. Refer to [LICENSE](https://github.com/cgcel/obsidian-local-backup/blob/master/LICENSE) for more information.
