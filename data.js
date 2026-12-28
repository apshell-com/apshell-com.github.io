/* AP Shell site content. This is the only file you need to edit to add things.

   Each entry has a name, a short "does" line, and either:
     url:  "https://..."                 a full link, or
     repo: "PowerShell_Scripts"          a GitHub repo under OWNER, with an
     path: "Folder/Name"                 optional folder or file inside it.
*/
const OWNER = "amolsp777";

const SCRIPTS = [
  // VMware
  { group: "VMware", name: "Schedule_Snapshots", does: "Schedule VM snapshots, then list or remove the scheduled tasks.", repo: "PowerShell_Scripts", path: "VMWare-Related/Schedule_Snapshot" },
  { group: "VMware", name: "Get-Datastore_Dashboard", does: "Build an HTML dashboard of datastore count and utilization.", repo: "Get-Datastore-Utilization" },
  { group: "VMware", name: "Get-DatastoreFolderSize", does: "Show how much space each VM folder uses in a datastore.", repo: "PowerShell_Scripts", path: "VMWare-Related/Get-DatastoreFolderSize" },
  { group: "VMware", name: "Get_Set_VM_DiskExpansion", does: "Expand a VM's OS disk and extend the Windows C: drive to match.", repo: "PowerShell_Scripts", path: "VMWare-Related/Get_Set_OSDisk_Expand" },
  { group: "VMware", name: "Get-ClusterHostVMInfo", does: "Count clusters, hosts and VMs, with VM totals for each host.", repo: "VMWare_scripts", path: "Get Cluster, Host & VM info and count" },
  { group: "VMware", name: "PowerCLI one-liners", does: "Short commands for everyday vCenter work.", repo: "PowerShell_Scripts", path: "VMWare-Related/OneLiner" },
  // Active Directory
  { group: "Active Directory", name: "Get-ADGroupMember_count", does: "Count direct members of AD groups in an interactive HTML dashboard.", repo: "PowerShell_Scripts", path: "Active Directory Related/Get-ADGroupMember_count" },
  { group: "Active Directory", name: "Get-DCDiag_Report", does: "Report DCDiag results, replication, services and ports for every domain controller.", repo: "PowerShell_Scripts", path: "Active Directory Related/Get-DC_Health_Report" },
  { group: "Active Directory", name: "Check_ADobject_Status", does: "Check that a user, group or computer exists on all domain controllers.", repo: "PowerShell_Scripts", path: "Active Directory Related/Check_ADobject_Status" },
  { group: "Active Directory", name: "Get-ADObjectCounts", does: "Count users, computers and groups in the domain.", repo: "PowerShell_Scripts", path: "Active Directory Related/Get ALL AD Obejcts Count" },
  // Windows Server
  { group: "Windows Server", name: "Server-Status-Report", does: "Collect status information from remote Windows servers.", repo: "PowerShell_Scripts", path: "Windows-Related/Server Status Report" },
  { group: "Windows Server", name: "MS_PatchTuesday_review", does: "Filter Patch Tuesday updates by product in a searchable table.", repo: "PowerShell_Scripts", path: "Windows-Related/MS_PatchTusday_review" },
  { group: "Windows Server", name: "Get-disk_and_format", does: "Find new or offline disks, then initialize and format them.", repo: "PowerShell_Scripts", path: "Windows-Related/Get-disk_and_formate" },
  { group: "Windows Server", name: "Get-Server_C_drive_details", does: "Check C: drive details across a list of servers.", repo: "PowerShell_Scripts", path: "Windows-Related/Get-Server_C_drive_details" },
  { group: "Windows Server", name: "check_registry", does: "Read one registry value from many remote servers.", repo: "PowerShell_Scripts", path: "Windows-Related/Check Registry Value on Multiple Remote Windows Servers" },
  { group: "Windows Server", name: "Cert_Expiry_Check", does: "Report website certificates that have expired or will soon.", repo: "PowerShell_Scripts", path: "Certificate PKI/Cert Check html report" },
  // Azure
  { group: "Azure", name: "Get-AzureBackupStatus", does: "List backup-enabled resources with last backup time and retention.", repo: "PowerShell_Scripts", path: "Azure/Get-AzureBackupStatus" },
  { group: "Azure", name: "Get-AzKeyVaultSecrets", does: "Export Key Vault secrets, including their values, from every subscription.", repo: "PowerShell_Scripts", path: "Azure/Get-AzureSecrets" },
  { group: "Azure", name: "LinuxVM (Terraform)", does: "Create an Ubuntu VM in Azure and join it to an AD domain.", repo: "Terraform", path: "Azure/LinuxVM" },
  // SQL and hardware
  { group: "SQL and Dell", name: "Get-SQLServerEdition_Cores", does: "Collect SQL Server instance, edition, core and database counts.", repo: "PowerShell_Scripts", path: "SQL_Related/Get-SQLServerDetails" },
  { group: "SQL and Dell", name: "Database_Size_growth", does: "Show how database backups grew over the last three months.", repo: "PowerShell_Scripts", path: "SQL_Related/SQL Query_Database Historical Size" },
  { group: "SQL and Dell", name: "Dell_deviceFirmware", does: "Build a firmware report from Dell OpenManage Enterprise.", repo: "PowerShell_Scripts", path: "DELL OpenManage/Get- DeviceFirmwareStatus" },
  // Helpers
  { group: "Helpers", name: "Add-WriteHost", does: "Write messages to the screen and a log file together.", repo: "PowerShell_Scripts", path: "_Common_Misc/Add-WriteHost (Create Log)" },
  { group: "Helpers", name: "Generate-SecurePassword", does: "Create a random password with mixed character types.", repo: "PowerShell_Scripts", path: "_Common_Misc/Generate-SecurePassword" },
  { group: "Helpers", name: "Delete_Older_files", does: "Clear CSV, HTML and TXT reports older than 60 days.", repo: "PowerShell_Scripts", path: "_Common_Misc/Delete Older files from folder (HTML & CSV from report)" },
  { group: "Helpers", name: "Send-emailMessage", does: "Send email from a script.", repo: "PowerShell_Scripts", path: "_Common_Misc/Send-Emails" },
];

// "site" is optional: add it when the project has its own web page.
const PROJECTS = [
  { group: "Automation", name: "PowerShell_Scripts", does: "The main collection: admin scripts for VMware, Active Directory, Windows, Azure, SQL and Dell.", repo: "PowerShell_Scripts" },
  { group: "Automation", name: "Get-Datastore-Utilization", does: "VMware datastore utilization and summary report, version 2.", repo: "Get-Datastore-Utilization" },
  { group: "Automation", name: "Server-Inventory", does: "Automated Windows server inventory collection.", repo: "Server-Inventory" },
  { group: "Automation", name: "VMWare_scripts", does: "PowerCLI scripts and quick code for vSphere.", repo: "VMWare_scripts" },
  { group: "Automation", name: "Active-Directory", does: "Active Directory notes and commands.", repo: "Active-Directory" },
  { group: "Cloud and DevOps", name: "Terraform", does: "Terraform setup notes and Azure VM code.", repo: "Terraform" },
  { group: "Cloud and DevOps", name: "AzureDevOps_What-you-need", does: "Azure DevOps pipeline examples for self-hosted pools.", repo: "AzureDevOps_What-you-need" },
  { group: "Homelab and making", name: "3D Printing Cheat Sheet", does: "Nine printable pages, from a first print to strength and tuning. Works with any FDM printer.", repo: "3D-Printing-Cheat-Sheet", site: "https://amolsp777.github.io/3D-Printing-Cheat-Sheet/" },
  { group: "Homelab and making", name: "ProxmoxPVE", does: "Proxmox VE setup and VM management notes.", repo: "ProxmoxPVE" },
];

const NOTES = [
  { group: "Guides", name: "Check Active Directory replication", does: "The repadmin commands for a quick health check.", repo: "Active-Directory", path: "Replication" },
  { group: "Guides", name: "Daily checks for system administrators", does: "Everyday commands for Windows and Linux.", repo: "PowerShell_Scripts", path: "_System Admin Daily Use" },
  { group: "Guides", name: "Group-Object with multiple properties", does: "How to group and total data by more than one column.", repo: "PowerShell_Scripts", path: "_Common_Misc/Explanation of Group-Object for Multiple Properties" },
  { group: "Guides", name: "Emoji for PowerShell output", does: "Symbols that make script messages easier to scan.", repo: "PowerShell_Scripts", path: "_Common_Misc/Emoji Cheat Sheet for PowerShell Scripts" },
  { group: "Guides", name: "Check ESXi secure boot", does: "Find which hosts boot with BIOS or UEFI.", repo: "VMWare_scripts", path: "Check ESXi Secure boot" },
  { group: "Homelab", name: "Get started with Proxmox VE", does: "Requirements, installation and first setup.", repo: "ProxmoxPVE", path: "docs/getting-started.md" },
  { group: "Homelab", name: "Manage VMs in Proxmox VE", does: "Create and look after virtual machines.", repo: "ProxmoxPVE", path: "docs/vm-management.md" },
  { group: "Homelab", name: "Install Docker on Ubuntu", does: "Step by step on a fresh system.", repo: "ProxmoxPVE", path: "Setup Notes/Install Docker on Ubuntu.md" },
  { group: "Homelab", name: "Enable SSH in an Ubuntu LXC container", does: "Turn on root login when SSH refuses it.", repo: "ProxmoxPVE", path: "Setup Notes/ubuntu-lxc-enable-ssh.md" },
  { group: "Blog", name: "Datastore utilization and summary report v2", does: "February 2020", url: "https://apshell.wordpress.com/2020/02/12/get-datastore-utilization-summary-report-v2-powercli/" },
  { group: "Blog", name: "VMware VM inventory report", does: "January 2017", url: "https://apshell.wordpress.com/2017/01/10/vmware-vm-inventory-report-with-multiple-details/" },
  { group: "Blog", name: "Installed software inventory from a remote machine", does: "December 2016", url: "https://apshell.wordpress.com/2016/12/26/installed-software-inventory-from-remote-machine-output-in-csv-excel-format/" },
];

// Shown under the prompt on the home page before anyone types. Use exact names.
const PICKS = ["Get-ADGroupMember_count", "Get-AzureBackupStatus", "Schedule_Snapshots", "MS_PatchTuesday_review", "3D Printing Cheat Sheet"];
