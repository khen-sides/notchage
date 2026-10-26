# Finds the terminal window that hosts one Claude Code session and brings it to the front.
# Run by electron/focus.js, fed on stdin. Inputs come from environment variables, so nothing is spliced into the script:
#   NOTCH_PID    the claude.exe process id from the session file
#   NOTCH_TITLE  the session's title as recorded in its transcript ("Building a Windows app"), may be empty
#   NOTCH_FOLDER the last folder of the session's working directory, may be empty
#   NOTCH_DRY    "1" = only report which window would be used, do not touch any window
# Prints one JSON line: { ok, how, reason, host, title }.
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
Add-Type -TypeDefinition @"
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public static class NotchWin {
  delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc p, IntPtr l);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowTextW(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr h, uint cmd);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int cmd);
  [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] static extern bool BringWindowToTop(IntPtr h);
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern bool AttachThreadInput(uint a, uint b, bool attach);
  [DllImport("kernel32.dll")] static extern uint GetCurrentThreadId();

  public static string Title(IntPtr h) { var s = new StringBuilder(512); GetWindowTextW(h, s, 512); return s.ToString(); }

  // Top-level, visible, un-owned windows with a title: the ones a person sees on the taskbar.
  public static List<IntPtr> Windows(uint pid) {
    var list = new List<IntPtr>();
    EnumWindows((h, l) => {
      uint p; GetWindowThreadProcessId(h, out p);
      if (p == pid && IsWindowVisible(h) && GetWindow(h, 4) == IntPtr.Zero && Title(h).Length > 0) list.Add(h);
      return true;
    }, IntPtr.Zero);
    return list;
  }

  // Windows refuses focus changes from background processes, so borrow the foreground thread's input state first.
  public static void Raise(IntPtr h) {
    if (IsIconic(h)) ShowWindow(h, 9);
    uint ignored; uint fgThread = GetWindowThreadProcessId(GetForegroundWindow(), out ignored); uint me = GetCurrentThreadId();
    AttachThreadInput(me, fgThread, true);
    BringWindowToTop(h); ShowWindow(h, 5); SetForegroundWindow(h);
    AttachThreadInput(me, fgThread, false);
  }
}
"@

function Result($ok, $how, $reason, $hostName, $title) {
  [pscustomobject]@{ ok = $ok; how = $how; reason = $reason; host = $hostName; title = $title } | ConvertTo-Json -Compress
}

# Tab titles start with a status glyph that changes while the agent works, so compare without it.
function Normalize($text) { ([regex]::Replace([string]$text, '^[^\p{L}\p{N}]+', '')).Trim().ToLowerInvariant() }

$targetPid = [int]$env:NOTCH_PID
$wantTitle = Normalize $env:NOTCH_TITLE
$wantFolder = ([string]$env:NOTCH_FOLDER).Trim().ToLowerInvariant()
$dry = $env:NOTCH_DRY -eq '1'

$procs = @{}
Get-CimInstance Win32_Process -Property ProcessId, ParentProcessId, Name | ForEach-Object { $procs[[int]$_.ProcessId] = $_ }

# Climb from claude.exe through its shell to the first ancestor that owns a visible window: the terminal app.
$hostPid = 0
$windows = @()
$cursor = $targetPid
for ($i = 0; $i -lt 12 -and $cursor -and $procs.ContainsKey($cursor); $i++) {
  if ($cursor -ne $targetPid) {
    $found = [NotchWin]::Windows([uint32]$cursor)
    if ($found.Count -gt 0) { $hostPid = $cursor; $windows = @($found); break }
  }
  $cursor = [int]$procs[$cursor].ParentProcessId
}

# Decide which window (and which tab) to use. Nothing is touched until the decision is made.
$hwnd = $null
$how = $null
$tabToSelect = $null
$hostName = $null
if ($hostPid) {
  $hostName = $procs[$hostPid].Name

  # 1. a window whose title is the session's title (the active tab of a Windows Terminal window)
  if ($wantTitle) {
    foreach ($w in $windows) {
      if (-not $hwnd -and (Normalize ([NotchWin]::Title($w))).Contains($wantTitle)) { $hwnd = $w; $how = 'title' }
    }
  }
  # 2. a window whose title names the working folder (editors such as VS Code put the folder in the title)
  if (-not $hwnd -and $wantFolder) {
    foreach ($w in $windows) {
      if (-not $hwnd -and ([NotchWin]::Title($w)).ToLowerInvariant().Contains($wantFolder)) { $hwnd = $w; $how = 'folder' }
    }
  }
  # 3. a tab with that title in any of the host's windows
  if (-not $hwnd -and $wantTitle) {
    $tabType = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::TabItem)
    foreach ($w in $windows) {
      $root = [System.Windows.Automation.AutomationElement]::FromHandle($w)
      foreach ($tab in $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, $tabType)) {
        if (-not $hwnd -and (Normalize $tab.Current.Name).Contains($wantTitle)) { $hwnd = $w; $how = 'tab'; $tabToSelect = $tab }
      }
    }
  }
  # 4. only one window: raise it, but say the tab could not be picked. Several windows and no match: do not guess.
  if (-not $hwnd -and $windows.Count -eq 1) { $hwnd = $windows[0]; $how = 'window' }
}

if (-not $hostPid) {
  Result $false $null 'no-window' $null $null
} elseif (-not $hwnd) {
  Result $false $null 'ambiguous' $hostName $null
} else {
  if (-not $dry) {
    if ($tabToSelect) { $tabToSelect.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern).Select() }
    [NotchWin]::Raise($hwnd)
  }
  Result $true $how $null $hostName ([NotchWin]::Title($hwnd))
}
