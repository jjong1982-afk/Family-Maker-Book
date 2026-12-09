import { ManagedProject, sanitizeProjectId } from '../data/projects';

export type AccountPlatformKey =
  | 'AI Studio'
  | 'Vercel'
  | 'GitHub'
  | 'Firebase'
  | '기타 Google';

export const ACCOUNT_PLATFORM_OPTIONS: AccountPlatformKey[] = [
  'AI Studio',
  'Vercel',
  'GitHub',
  'Firebase',
  '기타 Google',
];

export interface AccountRecord {
  id: string;
  email: string;
  label: string;
  phoneNumber: string;
  recoveryEmail: string;
  platforms: string[];
  note: string;
  ownerUid?: string;
  createdAt?: unknown;
  syncedAt?: unknown;
}

export interface AccountAppLink {
  project: ManagedProject;
  roles: AccountPlatformKey[];
  resourceIds: string[];
  isPublisher: boolean;
}

export interface AggregatedAccount {
  id: string;
  email: string;
  label: string;
  phoneNumber: string;
  recoveryEmail: string;
  note: string;
  manualPlatforms: string[];
  detectedPlatforms: AccountPlatformKey[];
  allPlatforms: string[];
  hasSavedRecord: boolean;
  savedRecord?: AccountRecord;
  apps: AccountAppLink[];
  publishedApps: AccountAppLink[];
  createdOnlyApps: AccountAppLink[];
  resourceIds: string[];
}

export interface PlatformGroupAccountEntry {
  email: string;
  label: string;
  phoneNumber: string;
  recoveryEmail: string;
  note: string;
  apps: Array<{
    project: ManagedProject;
    isPublisher: boolean;
    resourceId?: string;
  }>;
  publishedCount: number;
  savedRecord?: AccountRecord;
  hasSavedRecord: boolean;
}

export interface PlatformGroup {
  platform: AccountPlatformKey;
  accounts: PlatformGroupAccountEntry[];
  totalAppsCount: number;
}

export interface PublishChannelAppEntry {
  project: ManagedProject;
  publisherAccount: string;
  builderAccounts: Array<{
    platform: AccountPlatformKey;
    email: string;
  }>;
  deployUrl: string;
}

export interface PublishChannelGroup {
  platformLabel: string;
  apps: PublishChannelAppEntry[];
  publishedCount: number;
}

export function sanitizeAccountId(rawEmailOrId: string): string {
  const cleaned = rawEmailOrId
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (cleaned || `acc-${Date.now()}`).slice(0, 128);
}

export function normalizeAccountEmail(raw?: string): string {
  return (raw || '').trim().toLowerCase();
}

export function getPublishResponsiblePlatform(
  publishPlatform: string
): AccountPlatformKey | null {
  const normalized = (publishPlatform || '').trim().toLowerCase();
  if (!normalized) return null;
  if (normalized.includes('ai studio')) return 'AI Studio';
  if (normalized.includes('vercel')) return 'Vercel';
  if (normalized.includes('github')) return 'GitHub';
  if (normalized.includes('firebase')) return 'Firebase';
  if (normalized.includes('netlify') || normalized.includes('bolt')) return '기타 Google';
  return null;
}

function getProjectPlatformPairs(
  project: ManagedProject
): Array<{ platform: AccountPlatformKey; email: string; resourceId?: string }> {
  const entries: Array<{
    platform: AccountPlatformKey;
    email: string;
    resourceId?: string;
  }> = [];

  if (project.aiStudioAccount.trim()) {
    entries.push({
      platform: 'AI Studio',
      email: project.aiStudioAccount.trim(),
    });
  }
  if (project.vercelAccount.trim()) {
    entries.push({
      platform: 'Vercel',
      email: project.vercelAccount.trim(),
      resourceId: project.vercelProject.trim() || undefined,
    });
  }
  if (project.githubAccount.trim()) {
    entries.push({
      platform: 'GitHub',
      email: project.githubAccount.trim(),
      resourceId: project.githubRepo.trim() || undefined,
    });
  }
  if (project.firebaseAccount.trim()) {
    entries.push({
      platform: 'Firebase',
      email: project.firebaseAccount.trim(),
      resourceId: project.firebaseProjectId.trim() || undefined,
    });
  }
  if (project.googleAccount.trim()) {
    entries.push({
      platform: '기타 Google',
      email: project.googleAccount.trim(),
    });
  }

  return entries;
}

function doesRoleMatchPublishChannel(
  project: ManagedProject,
  roles: AccountPlatformKey[]
): boolean {
  const target = getPublishResponsiblePlatform(project.publishPlatform);
  if (!target) return false;
  if (roles.includes(target)) return true;
  // Bolt/Netlify apps may record the publisher under AI Studio or 기타 Google
  if (
    target === '기타 Google' &&
    roles.includes('AI Studio') &&
    !project.googleAccount.trim()
  ) {
    return true;
  }
  return false;
}

export function buildAccountDirectory(
  projects: ManagedProject[],
  savedRecords: AccountRecord[]
): AggregatedAccount[] {
  const savedByEmail = new Map<string, AccountRecord>();
  for (const rec of savedRecords) {
    const key = normalizeAccountEmail(rec.email);
    if (key) {
      savedByEmail.set(key, rec);
    }
  }

  const emailBucket = new Map<
    string,
    {
      displayEmail: string;
      phoneHints: string[];
      projectMap: Map<
        string,
        {
          project: ManagedProject;
          roles: Set<AccountPlatformKey>;
          resourceIds: Set<string>;
        }
      >;
    }
  >();

  const ensureBucket = (rawEmail: string) => {
    const key = normalizeAccountEmail(rawEmail);
    let existing = emailBucket.get(key);
    if (!existing) {
      existing = {
        displayEmail: rawEmail.trim(),
        phoneHints: [],
        projectMap: new Map(),
      };
      emailBucket.set(key, existing);
    }
    return existing;
  };

  for (const rec of savedRecords) {
    if (rec.email.trim()) {
      ensureBucket(rec.email);
    }
  }

  for (const project of projects) {
    const pairs = getProjectPlatformPairs(project);
    const seenEmailsInProject = new Set<string>();
    for (const pair of pairs) {
      const bucket = ensureBucket(pair.email);
      const emailKey = normalizeAccountEmail(pair.email);
      if (project.phoneNumber.trim() && !seenEmailsInProject.has(emailKey)) {
        bucket.phoneHints.push(project.phoneNumber.trim());
        seenEmailsInProject.add(emailKey);
      }

      let link = bucket.projectMap.get(project.id);
      if (!link) {
        link = {
          project,
          roles: new Set(),
          resourceIds: new Set(),
        };
        bucket.projectMap.set(project.id, link);
      }
      link.roles.add(pair.platform);
      if (pair.resourceId) {
        link.resourceIds.add(`${pair.platform}: ${pair.resourceId}`);
      }
    }
  }

  const aggregated: AggregatedAccount[] = [];
  for (const [emailKey, bucket] of emailBucket.entries()) {
    const saved = savedByEmail.get(emailKey);
    const detectedSet = new Set<AccountPlatformKey>();
    const allResourceIds = new Set<string>();
    const apps: AccountAppLink[] = [];

    for (const entry of bucket.projectMap.values()) {
      const roles = Array.from(entry.roles);
      for (const r of roles) detectedSet.add(r);
      const resourceIds = Array.from(entry.resourceIds);
      for (const rid of resourceIds) allResourceIds.add(rid);

      const isPublisher = doesRoleMatchPublishChannel(entry.project, roles);
      apps.push({
        project: entry.project,
        roles,
        resourceIds,
        isPublisher,
      });
    }

    const manualPlatforms = saved?.platforms || [];
    const detectedPlatforms = Array.from(detectedSet);
    const allPlatformsSet = new Set<string>([...detectedPlatforms, ...manualPlatforms]);
    const publishedApps = apps.filter((a) => a.isPublisher);
    const createdOnlyApps = apps.filter((a) => !a.isPublisher);

    aggregated.push({
      id: saved?.id || sanitizeAccountId(emailKey),
      email: saved?.email || bucket.displayEmail,
      label: saved?.label || '',
      phoneNumber: saved?.phoneNumber || bucket.phoneHints[0] || '',
      recoveryEmail: saved?.recoveryEmail || '',
      note: saved?.note || '',
      manualPlatforms,
      detectedPlatforms,
      allPlatforms: Array.from(allPlatformsSet),
      hasSavedRecord: Boolean(saved),
      savedRecord: saved,
      apps,
      publishedApps,
      createdOnlyApps,
      resourceIds: Array.from(allResourceIds),
    });
  }

  return aggregated.sort((a, b) => {
    if (b.publishedApps.length !== a.publishedApps.length) {
      return b.publishedApps.length - a.publishedApps.length;
    }
    if (b.apps.length !== a.apps.length) {
      return b.apps.length - a.apps.length;
    }
    return a.email.localeCompare(b.email, 'en');
  });
}

export function buildPlatformGroups(
  projects: ManagedProject[],
  savedRecords: AccountRecord[]
): PlatformGroup[] {
  const directoryByEmail = new Map<string, AggregatedAccount>();
  for (const acc of buildAccountDirectory(projects, savedRecords)) {
    directoryByEmail.set(normalizeAccountEmail(acc.email), acc);
  }

  return ACCOUNT_PLATFORM_OPTIONS.map((platform) => {
    const accountMap = new Map<string, PlatformGroupAccountEntry>();

    const ensureAccountEntry = (email: string) => {
      const key = normalizeAccountEmail(email);
      let entry = accountMap.get(key);
      if (!entry) {
        const dir = directoryByEmail.get(key);
        entry = {
          email: dir?.email || email.trim(),
          label: dir?.label || '',
          phoneNumber: dir?.phoneNumber || '',
          recoveryEmail: dir?.recoveryEmail || '',
          note: dir?.note || '',
          apps: [],
          publishedCount: 0,
          savedRecord: dir?.savedRecord,
          hasSavedRecord: Boolean(dir?.hasSavedRecord),
        };
        accountMap.set(key, entry);
      }
      return entry;
    };

    for (const rec of savedRecords) {
      if (rec.platforms.includes(platform) && rec.email.trim()) {
        ensureAccountEntry(rec.email);
      }
    }

    for (const project of projects) {
      const pairs = getProjectPlatformPairs(project).filter((p) => p.platform === platform);
      const publishTarget = getPublishResponsiblePlatform(project.publishPlatform);

      for (const pair of pairs) {
        const entry = ensureAccountEntry(pair.email);
        const isPublisher = publishTarget === platform;
        if (!entry.apps.some((a) => a.project.id === project.id)) {
          entry.apps.push({
            project,
            isPublisher,
            resourceId: pair.resourceId,
          });
          if (isPublisher) entry.publishedCount += 1;
        }
      }
    }

    const accounts = Array.from(accountMap.values()).sort((a, b) => {
      if (b.apps.length !== a.apps.length) return b.apps.length - a.apps.length;
      return a.email.localeCompare(b.email, 'en');
    });

    const uniqueAppIds = new Set<string>();
    for (const acc of accounts) {
      for (const app of acc.apps) {
        uniqueAppIds.add(app.project.id);
      }
    }

    return {
      platform,
      accounts,
      totalAppsCount: uniqueAppIds.size,
    };
  });
}

export function buildPublishChannelGroups(
  projects: ManagedProject[]
): PublishChannelGroup[] {
  const groupMap = new Map<string, PublishChannelAppEntry[]>();

  for (const project of projects) {
    const channel = project.publishPlatform.trim() || '미지정';
    const target = getPublishResponsiblePlatform(channel);
    const pairs = getProjectPlatformPairs(project);

    let publisherAccount = '';
    if (target) {
      const match = pairs.find((p) => p.platform === target);
      if (match) {
        publisherAccount = match.email;
      } else if (target === '기타 Google') {
        const aiMatch = pairs.find((p) => p.platform === 'AI Studio');
        if (aiMatch) publisherAccount = aiMatch.email;
      }
    }

    const builderAccounts = pairs
      .filter((p) => p.email !== publisherAccount || p.platform !== target)
      .map((p) => ({ platform: p.platform, email: p.email }));

    const list = groupMap.get(channel) || [];
    list.push({
      project,
      publisherAccount,
      builderAccounts,
      deployUrl: (project.link || project.pendingUrl || '').trim(),
    });
    groupMap.set(channel, list);
  }

  return Array.from(groupMap.entries())
    .map(([platformLabel, apps]) => ({
      platformLabel,
      apps,
      publishedCount: apps.filter((a) => a.project.isPublished !== false).length,
    }))
    .sort((a, b) => b.apps.length - a.apps.length);
}

export function createBlankAccountRecord(initialEmail = ''): AccountRecord {
  const trimmed = initialEmail.trim();
  return {
    id: trimmed ? sanitizeAccountId(trimmed) : `acc-${Date.now()}`,
    email: trimmed,
    label: '',
    phoneNumber: '',
    recoveryEmail: '',
    platforms: [],
    note: '',
  };
}

export function toAccountRecordFromAggregated(acc: AggregatedAccount): AccountRecord {
  return {
    id: sanitizeProjectId(acc.id || sanitizeAccountId(acc.email)),
    email: acc.email,
    label: acc.label,
    phoneNumber: acc.phoneNumber,
    recoveryEmail: acc.recoveryEmail,
    platforms: acc.allPlatforms,
    note: acc.note,
    ownerUid: acc.savedRecord?.ownerUid,
    createdAt: acc.savedRecord?.createdAt,
    syncedAt: acc.savedRecord?.syncedAt,
  };
}
