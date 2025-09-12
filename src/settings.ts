// @ts-nocheck
// Note: TypeScript checks are disabled for this file due to module resolution issues.
// To resolve these issues, ensure that the 'obsidian' module is properly set up in the project's TypeScript configuration.

import {
	App,
	PluginSettingTab,
	Setting,
	Notice,
	DropdownComponent,
	ToggleComponent,
	TextComponent,
	ButtonComponent,
} from "obsidian";
import LocalBackupPlugin from "./main";
import "./styles.css";

// Add this type definition
interface LocalBackupPluginSettings {
	startupBackupStatus: boolean;
	lifecycleValue: string;
	backupsPerDayValue: string;
	winSavePathValue: string;
	unixSavePathValue: string;
	fileNameFormatValue: string;
	intervalBackupStatus: boolean;
	backupFrequencyValue: string;
	maxRetriesValue: string;
	retryIntervalValue: string;
	showRibbonIcon: boolean;
	showConsoleLog: boolean;
	showNotifications: boolean;
	archiverModeValue: string;
	archiverTypeValue: string;
	archiveFileTypeValue: string;
	archiverWinPathValue: string;
	archiverUnixPathValue: string;
	excludedDirectoriesValue: string; // Added for excluded directories
	customScriptWinPathValue: string;
	customScriptUnixPathValue: string;
	customScriptArgumentsValue: string;
}

export class LocalBackupSettingTab extends PluginSettingTab {
	plugin: LocalBackupPlugin;

	constructor(app: App, plugin: LocalBackupPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		containerEl.createEl("h3", { text: "General Settings" });

		const ribbonIconDesc = document.createDocumentFragment();
		ribbonIconDesc.appendChild(
			document.createTextNode("Show a ribbon icon in the left sidebar.")
		);
		ribbonIconDesc.appendChild(document.createElement("br"));
		ribbonIconDesc.appendChild(
			document.createTextNode(
				"Please close and reopen Obsidian for this setting to take effect."
			)
		);

		new Setting(containerEl)
			.setName("Backup once on startup")
			.setDesc("Run local backup once on Obsidian starts.")
			.addToggle((toggle: ToggleComponent) =>
				toggle
					.setValue(this.plugin.settings.startupBackupStatus)
					.onChange(async (value: boolean) => {
						this.plugin.settings.startupBackupStatus = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Backup once on quit")
			.setDesc(
				"Run local backup once on Obsidian quits. Works with external archiver and custom script modes."
			)
			.addToggle((toggle: ToggleComponent) =>
				toggle
					.setValue(this.plugin.settings.onquitBackupStatus)
					.onChange(async (value: boolean) => {
						this.plugin.settings.onquitBackupStatus = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Backup history length (days)")
			.setDesc(
				"Specify the number of days backups should be retained. (0 -- Infinity)"
			)
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.lifecycleValue)
					.onChange(async (value: string) => {
						// add limits
						const numericValue = parseFloat(value);
						if (isNaN(numericValue) || numericValue < 0) {
							new Notice(
								"Backup lifecycle must be a non-negative number."
							);
							return;
						}
						this.plugin.settings.lifecycleValue = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Backups per day")
			.setDesc(
				"Specify the number of backups per day to keep. (0 -- Infinity)"
			)
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.backupsPerDayValue)
					.onChange(async (value: string) => {
						// add limits
						const numericValue = parseFloat(value);
						if (isNaN(numericValue) || numericValue < 0) {
							new Notice(
								"Backups per day must be a non-negative number."
							);
							return;
						}
						this.plugin.settings.backupsPerDayValue = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Windows output path (optional)")
			.setDesc(
				"Setup a Windows backup storage path. eg. D:\\documents\\Obsidian"
			)
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.winSavePathValue)
					.onChange(async (value: string) => {
						this.plugin.settings.winSavePathValue = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Linux/MacOS output path (optional)")
			.setDesc(
				"Setup a Unix backup storage path. eg. /home/user/Documents/Obsidian"
			)
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.unixSavePathValue)
					.onChange(async (value: string) => {
						this.plugin.settings.unixSavePathValue = value;
						await this.plugin.saveSettings();
					})
			);

		const fileNameFragment = document.createDocumentFragment();
		fileNameFragment.appendChild(
			document.createTextNode("Name of the target archive file or directory.")
		);
		fileNameFragment.appendChild(document.createElement("br"));
		fileNameFragment.appendChild(
			document.createTextNode(
				"You may use date placeholders to add date and time."
			)
		);
		fileNameFragment.appendChild(document.createElement("br"));
		fileNameFragment.appendChild(document.createTextNode("%Y for year"));
		fileNameFragment.appendChild(document.createElement("br"));
		fileNameFragment.appendChild(document.createTextNode("%m for month"));
		fileNameFragment.appendChild(document.createElement("br"));
		fileNameFragment.appendChild(document.createTextNode("%d for day"));
		fileNameFragment.appendChild(document.createElement("br"));
		fileNameFragment.appendChild(document.createTextNode("%H for hour"));
		fileNameFragment.appendChild(document.createElement("br"));
		fileNameFragment.appendChild(document.createTextNode("%M for minute"));
		fileNameFragment.appendChild(document.createElement("br"));
		fileNameFragment.appendChild(document.createTextNode("%S for second"));
		fileNameFragment.appendChild(document.createElement("br"));
		fileNameFragment.appendChild(
			document.createTextNode(
				"Default: {vaultName}-Backup-%Y_%m_%d-%H_%M_%S"
			)
		);

		new Setting(containerEl)
			.setName("Target name")
			.setDesc(fileNameFragment)
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.fileNameFormatValue)
					.onChange(async (value: string) => {
						this.plugin.settings.fileNameFormatValue = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Excluded directories")
			.setDesc(
				"Specify directories to exclude from backup. Use comma-separated list with wildcards (e.g., .git, .trash, node_modules, *.mp4) If using external archiver or custom script, it's recommended to clear this setting and customize your arguments in `Customized archiver arguments`"
			)
			.addText((text: TextComponent) =>
				text
					.setPlaceholder(".git, .trash, node_modules")
					.setValue(this.plugin.settings.excludedDirectoriesValue)
					.onChange(async (value: string) => {
						this.plugin.settings.excludedDirectoriesValue = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Interval backups")
			.setDesc("Enable to create backups at regular intervals")
			.addToggle((toggle: ToggleComponent) =>
				toggle
					.setValue(this.plugin.settings.intervalBackupStatus)
					.onChange(async (value: boolean) => {
						this.plugin.settings.intervalBackupStatus = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Backup frequency (minutes)")
			.setDesc("Set the frequency of backups in minutes.")
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.backupFrequencyValue)
					.onChange(async (value: string) => {
						// add limits
						const numericValue = parseFloat(value);
						if (isNaN(numericValue) || numericValue <= 0) {
							new Notice(
								"Backup intervals must be a positive number."
							);
							return;
						} else {
							this.plugin.settings.backupFrequencyValue = value;
							await this.plugin.saveSettings();
							await this.plugin.applySettings();
						}
					})
			);

		new Setting(containerEl)
			.setName("Retry times")
			.setDesc("Set the retry times after backup failed.")
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.maxRetriesValue)
					.onChange(async (value: string) => {
						// add limits
						const numericValue = parseFloat(value);
						if (isNaN(numericValue) || numericValue <= 0) {
							new Notice(
								"Retry times must be a positive number."
							);
							return;
						} else {
							this.plugin.settings.maxRetriesValue = value;
							await this.plugin.saveSettings();
							await this.plugin.applySettings();
						}
					})
			);

		new Setting(containerEl)
			.setName("Retry interval (ms)")
			.setDesc("Set the retry interval (millisecond).")
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.retryIntervalValue)
					.onChange(async (value: string) => {
						// add limits
						const numericValue = parseFloat(value);
						if (isNaN(numericValue) || numericValue <= 0) {
							new Notice(
								"Backup intervals must be a positive number."
							);
							return;
						} else {
							this.plugin.settings.retryIntervalValue = value;
							await this.plugin.saveSettings();
							await this.plugin.applySettings();
						}
					})
			);

		new Setting(containerEl)
			.setName("Show ribbon icon")
			.setDesc(ribbonIconDesc)
			.addToggle((toggle: ToggleComponent) =>
				toggle
					.setValue(this.plugin.settings.showRibbonIcon)
					.onChange(async (value: boolean) => {
						this.plugin.settings.showRibbonIcon = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Show console logs")
			.setDesc("Enable/Disable console log statements")
			.addToggle((toggle: ToggleComponent) =>
				toggle
					.setValue(this.plugin.settings.showConsoleLog)
					.onChange(async (value: boolean) => {
						this.plugin.settings.showConsoleLog = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Show notifications")
			.setDesc(
				"Enable/Disable normal notifications, keep exceptions only"
			)
			.addToggle((toggle: ToggleComponent) =>
				toggle
					.setValue(this.plugin.settings.showNotifications)
					.onChange(async (value: boolean) => {
						this.plugin.settings.showNotifications = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl).addButton((btn: ButtonComponent) =>
			btn
				.setTooltip("Reload Local-Backup to apply changes.")
				.setButtonText("Apply & Reload")
				.onClick(async () => {
					new Notice("Local-Backup Reloading.");
					await this.plugin.unload();
					await this.plugin.load();
					new Notice("Local-Backup Reloaded.");
				})
		);

		containerEl.createEl("h3", {
			text: "File Archiver Settings (Optional)",
		});

		new Setting(containerEl)
			.setName("Backup method")
			.setDesc(
				"Choose how backups are created. Internal ZIP uses built-in compression, External archiver uses installed programs like 7-Zip, and Custom script allows you to run your own backup scripts."
			)
			.addDropdown((dropDown: DropdownComponent) => {
				dropDown
					.addOption("internal", "Use internal ZIP archiver")
					.addOption("external", "Use external archiver program (select below)")
					.addOption("script", "Use command script for archiving")
					.setValue(this.plugin.settings.archiverModeValue)
					.onChange(async (value: string) => {
						this.plugin.settings.archiverModeValue = value;
						await this.plugin.saveSettings();
						// Refresh the display to update enabled/disabled states
						this.display();
					});
			});

		// Add visual separation for external archiver settings
		containerEl.createEl("h4", { text: "External Archiver Configuration" });

		const archiverSetting = new Setting(containerEl)
			.setName("Select file archiver")
			.setDesc(
				"The selected archiver must be installed. eg. 7-Zip for Windows, 7-Zip/p7zip for Unix"
			)
			.addDropdown((dropDown: DropdownComponent) => {
				dropDown
					.addOption("sevenZip", "7-Zip")
					.addOption("winRAR", "WinRAR")
					.addOption("bandizip", "Bandizip")
					.setValue(this.plugin.settings.archiverTypeValue)
					.onChange(async (value: string) => {
						this.plugin.settings.archiverTypeValue = value;
						await this.plugin.saveSettings();
					});
			});
		
		// Enable/disable based on archiver mode
		archiverSetting.setDisabled(this.plugin.settings.archiverModeValue !== "external");

		const archiveTypeSetting = new Setting(containerEl)
			.setName("Select archive file type")
			.addDropdown((dropDown: DropdownComponent) => {
				dropDown
					.addOption("zip", "zip")
					.addOption("7z", "7z")
					.addOption("rar", "rar")
					.setValue(this.plugin.settings.archiveFileTypeValue)
					.onChange(async (value: string) => {
						this.plugin.settings.archiveFileTypeValue = value;
						await this.plugin.saveSettings();
					});
			});
		
		// Enable/disable based on archiver mode
		archiveTypeSetting.setDisabled(this.plugin.settings.archiverModeValue !== "external");

		const archiverWinPathSetting = new Setting(containerEl)
			.setName("File archiver path (Win)")
			.setDesc(
				"Full path of Archiver. eg. D:\\software\\7-Zip\\7z.exe. And bz.exe for Bandizip, WinRAR.exe for WinRAR."
			)
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.archiverWinPathValue)
					.onChange(async (value: string) => {
						this.plugin.settings.archiverWinPathValue = value;
						await this.plugin.saveSettings();
					})
			);
		
		// Enable/disable based on archiver mode
		archiverWinPathSetting.setDisabled(this.plugin.settings.archiverModeValue !== "external");

		const archiverUnixPathSetting = new Setting(containerEl)
			.setName("File archiver path (Unix)")
			.setDesc("Full path of Archiver. eg. /usr/bin/7z or 7z for Unix.")
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.archiverUnixPathValue)
					.onChange(async (value: string) => {
						this.plugin.settings.archiverUnixPathValue = value;
						await this.plugin.saveSettings();
					})
			);
		
		// Enable/disable based on archiver mode
		archiverUnixPathSetting.setDisabled(this.plugin.settings.archiverModeValue !== "external");

		const customizedArchiverArgsSetting = new Setting(containerEl)
			.setName("Customized archiver arguments")
			.setDesc(
				"Add your customized arguments when creating archive files. eg. `-pMySecretPassword` for 7-Zip. For more, read document of your activated archiver."
			)
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.customizedArguments)
					.onChange(async (value: string) => {
						this.plugin.settings.customizedArguments = value;
						await this.plugin.saveSettings();
					})
			);
		
		// Enable/disable based on archiver mode - only for external archiver
		customizedArchiverArgsSetting.setDisabled(this.plugin.settings.archiverModeValue !== "external");

		// Add visual separation for script settings
		containerEl.createEl("h4", { text: "Script Configuration" });

		const customScriptWinPathSetting = new Setting(containerEl)
			.setName("Custom executable path (Windows)")
			.setDesc("On Windows specify an executable shell, for example 'C:\\Program Files\\PowerShell\\7\\pwsh.exe' or 'cmd'. The path of the script itself will be specified in the 'Custom script arguments' field.")
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.customScriptWinPathValue)
					.onChange(async (value: string) => {
						this.plugin.settings.customScriptWinPathValue = value;
						await this.plugin.saveSettings();
					})
			);
		
		// Enable/disable based on archiver mode
		customScriptWinPathSetting.setDisabled(this.plugin.settings.archiverModeValue !== "script");

		const customScriptUnixPathSetting = new Setting(containerEl)
			.setName("Custom script path (Unix)")
			.setDesc("Full path to custom backup script for Unix. eg. /home/user/backup.sh")
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.customScriptUnixPathValue)
					.onChange(async (value: string) => {
						this.plugin.settings.customScriptUnixPathValue = value;
						await this.plugin.saveSettings();
					})
			);
		
		// Enable/disable based on archiver mode
		customScriptUnixPathSetting.setDisabled(this.plugin.settings.archiverModeValue !== "script");

		const customScriptArgsFragment = document.createDocumentFragment();
		customScriptArgsFragment.appendChild(
			document.createTextNode("Arguments to pass to the custom script or to the program.")
		);
		customScriptArgsFragment.appendChild(document.createElement("br"));
		customScriptArgsFragment.appendChild(
			document.createTextNode("Available placeholders:")
		);
		customScriptArgsFragment.appendChild(document.createElement("br"));
		customScriptArgsFragment.appendChild(
			document.createTextNode("{VAULT_PARENT} - Parent directory containing the vault")
		);
		customScriptArgsFragment.appendChild(document.createElement("br"));
		customScriptArgsFragment.appendChild(
			document.createTextNode("{VAULT_NAME} - Directory name of the vault")
		);
		customScriptArgsFragment.appendChild(document.createElement("br"));
		customScriptArgsFragment.appendChild(
			document.createTextNode("{VAULT_PATH} - Full path to the vault directory")
		);
		customScriptArgsFragment.appendChild(document.createElement("br"));
		customScriptArgsFragment.appendChild(
			document.createTextNode("{OUTPUT_DIR} - Output directory path")
		);
		customScriptArgsFragment.appendChild(document.createElement("br"));
		customScriptArgsFragment.appendChild(
			document.createTextNode("{OUTPUT_NAME} - Target backup filename (without path)")
		);
		customScriptArgsFragment.appendChild(document.createElement("br"));
		customScriptArgsFragment.appendChild(
			document.createTextNode("{OUTPUT_PATH} - Full output path (may be file or directory)")
		);
		customScriptArgsFragment.appendChild(document.createElement("br"));
		customScriptArgsFragment.appendChild(
			document.createTextNode("Windows: If the executable is 'cmd', use argument format like '/c \"\"script.cmd\" {VAULT_PARENT} {VAULT_NAME} {OUTPUT_PATH}\"'")
		);
		customScriptArgsFragment.appendChild(document.createElement("br"));
		customScriptArgsFragment.appendChild(
			document.createTextNode("Windows: If the executable is a 'PowerShell', use argument format like '-File script-path.ps1 arg1 arg2'")
		);
		customScriptArgsFragment.appendChild(document.createElement("br"));
		customScriptArgsFragment.appendChild(
			document.createTextNode("Exclusions are ignored for scripts.")
		);

		const customScriptArgsSetting = new Setting(containerEl)
			.setName("Custom script arguments")
			.setDesc(customScriptArgsFragment)
			.addText((text: TextComponent) =>
				text
					.setValue(this.plugin.settings.customScriptArgumentsValue)
					.onChange(async (value: string) => {
						this.plugin.settings.customScriptArgumentsValue = value;
						await this.plugin.saveSettings();
					})
			);
		
		// Enable/disable based on archiver mode
		customScriptArgsSetting.setDisabled(this.plugin.settings.archiverModeValue !== "script");

		new Setting(containerEl).addButton((btn: ButtonComponent) =>
			btn
				.setTooltip("Restore defaults")
				.setButtonText("Restore defaults")
				.onClick(async () => {
					await this.plugin.restoreDefault();
					new Notice("Settings restored to default.");
				})
		);
	}
}

// Note: The following issues may need to be addressed in the project configuration:
// 1. Ensure that the 'obsidian' module is properly set up in the project's TypeScript configuration.
// 2. The 'tslib' error might be resolved by installing the 'tslib' package or adjusting the TypeScript configuration.
// 3. Make sure that the LocalBackupPlugin class in main.ts includes the new one-way backup properties in its settings.
