/**
 * Update check: compare the running app version with the latest published
 * GitHub release and offer the right installer for this OS.
 *
 * Two paths, one button: on desktop the Tauri updater plugin verifies a
 * signed bundle against latest.json, installs it, and relaunches the app
 * (`installInAppUpdate`) - no manual installer step. Where the plugin is
 * absent (browser mode, build predating the plugin), fall back to opening
 * the release installer through the allowlisted Rust command
 * (`open_update_download` in src-tauri/src/main.rs).
 */
const REPO = "saiphanindra1010/muster";
/** Browser-mode fallback; desktop reads the real version from Tauri. Keep in sync with src-tauri/tauri.conf.json. */
const FALLBACK_VERSION = "0.3.0";
const DOWNLOAD_PREFIX = `https://github.com/${REPO}/releases/download/`;

export interface UpdateInfo {
  /** Latest release version, without the leading "v". */
  latest: string;
  /** Release page URL. */
  url: string;
  /** Installer file name for this OS, when the release has one. */
  assetName?: string;
  /** Direct download URL for this OS's installer, when known. */
  assetUrl?: string;
  /** True when the desktop updater plugin can install in-app (no manual installer step). */
  inApp?: boolean;
}

/** Numeric three-part compare; a prerelease counts as older than its release. */
export function compareVersions(a: string, b: string): number {
  const parse = (v: string) => {
    const [core, pre] = v.trim().replace(/^v/, "").split("-", 2);
    const parts = core.split(".").map((n) => Number.parseInt(n, 10) || 0);
    return { parts, pre: pre ?? "" };
  };
  const pa = parse(a);
  const pb = parse(b);
  for (let i = 0; i < 3; i++) {
    const d = (pa.parts[i] ?? 0) - (pb.parts[i] ?? 0);
    if (d) return d;
  }
  if (pa.pre === pb.pre) return 0;
  if (!pa.pre) return 1;
  if (!pb.pre) return -1;
  return pa.pre < pb.pre ? -1 : 1;
}

export async function currentVersion(): Promise<string> {
  try {
    const { getVersion } = await import("@tauri-apps/api/app");
    return await getVersion();
  } catch {
    return FALLBACK_VERSION;
  }
}

function pickAsset(assets: Array<{ name: string; browser_download_url: string }>): { name: string; url: string } | undefined {
  const ua = (
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
    navigator.platform ??
    navigator.userAgent ??
    ""
  ).toLowerCase();
  const byExt = (exts: string[]) => {
    const hit = assets.find((a) => exts.some((e) => a.name.toLowerCase().endsWith(e)));
    return hit ? { name: hit.name, url: hit.browser_download_url } : undefined;
  };
  if (ua.includes("win")) return byExt([".exe"]);
  if (ua.includes("mac")) return byExt([".dmg"]);
  return byExt([".deb"]) ?? byExt([".appimage"]);
}

/** GitHub-releases fallback (browser mode, or when the updater endpoint is unreachable). */
async function checkViaGithubApi(): Promise<UpdateInfo | null> {
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!res.ok) throw new Error(`Update check failed (${res.status})`);
  const data = (await res.json()) as {
    tag_name?: string;
    html_url?: string;
    assets?: Array<{ name: string; browser_download_url: string }>;
  };
  const latest = (data.tag_name ?? "").replace(/^v/, "");
  if (!latest) throw new Error("Update check returned no version");
  if (compareVersions(latest, await currentVersion()) <= 0) return null;
  const asset = pickAsset(data.assets ?? []);
  return {
    latest,
    url: data.html_url ?? `https://github.com/${REPO}/releases/latest`,
    assetName: asset?.name,
    assetUrl: asset?.url,
  };
}

/**
 * Check for an update. Desktop prefers the Tauri updater plugin (signed
 * `latest.json` from the release assets), which can install in-app; a null
 * from the plugin means "up to date". Any plugin failure (browser mode,
 * older app build without the plugin, endpoint not published yet) falls
 * back to the GitHub releases API download flow. Throws only when both fail.
 */
export async function checkForUpdate(): Promise<UpdateInfo | null> {
  try {
    const { check } = await import("@tauri-apps/plugin-updater");
    const upd = await check();
    if (!upd) return null;
    return {
      latest: upd.version,
      url: `https://github.com/${REPO}/releases/tag/v${upd.version}`,
      inApp: true,
    };
  } catch {
    return checkViaGithubApi();
  }
}

/**
 * Download, install, and relaunch with the update. Desktop only (updater +
 * process plugins); resolves false when no update is pending.
 */
export async function installInAppUpdate(onProgress?: (pct: number) => void): Promise<boolean> {
  const { check } = await import("@tauri-apps/plugin-updater");
  const upd = await check();
  if (!upd) return false;
  let total = 0;
  let done = 0;
  await upd.downloadAndInstall((ev) => {
    if (ev.event === "Started" && ev.data.contentLength) total = ev.data.contentLength;
    if (ev.event === "Progress") {
      done += ev.data.chunkLength;
      if (total > 0) onProgress?.(Math.min(100, Math.round((done / total) * 100)));
    }
  });
  const { relaunch } = await import("@tauri-apps/plugin-process");
  await relaunch();
  return true;
}

/** Open an installer download. Desktop goes through the allowlisted Rust command; browsers get a new tab. */
export async function openUpdateDownload(url: string): Promise<void> {
  if (!url.startsWith(DOWNLOAD_PREFIX)) throw new Error("Refusing to open an unexpected download link.");
  try {
    const { invoke } = await import("@tauri-apps/api/core");
    await invoke("open_update_download", { url });
    return;
  } catch {}
  window.open(url, "_blank", "noopener,noreferrer");
}
