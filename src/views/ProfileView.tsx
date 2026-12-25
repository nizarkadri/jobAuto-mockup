import { useMemo, useState } from 'react';
import {
  Braces,
  FileCode2,
  GitCompare,
  Lock,
  MessageSquareText,
  Plus,
  Save,
  Undo2,
  UserCheck,
  UserCog,
  X,
} from 'lucide-react';
import { ApplyProfileData, ProfilePreferences } from '../types';
import { Button, IconButton, StatusPill, Tooltip } from '../components/ui';

type ProfileTab = 'apply' | 'profile' | 'gt' | 'tex' | 'prompts';

interface ProfileViewProps {
  applyProfile: ApplyProfileData;
  profilePrefs: ProfilePreferences;
  groundTruth: string;
  latexTemplate: string;
  prompts: Record<string, string>;
  readOnly: boolean;
  onSaveAll: (data: {
    applyProfile: ApplyProfileData;
    profilePrefs: ProfilePreferences;
    groundTruth: string;
    latexTemplate: string;
    prompts: Record<string, string>;
  }) => void;
  onToast: (title: string, subtitle?: string, tone?: 'success' | 'warning' | 'error' | 'info') => void;
}

export function ProfileView({
  applyProfile,
  profilePrefs,
  groundTruth,
  latexTemplate,
  prompts,
  readOnly,
  onSaveAll,
  onToast,
}: ProfileViewProps) {
  const [tab, setTab] = useState<ProfileTab>('apply');
  const [draftApply, setDraftApply] = useState<ApplyProfileData>(applyProfile);
  const [draftPrefs, setDraftPrefs] = useState<ProfilePreferences>(profilePrefs);
  const [draftGt, setDraftGt] = useState(groundTruth);
  const [draftTex, setDraftTex] = useState(latexTemplate);
  const [draftPrompts, setDraftPrompts] = useState<Record<string, string>>(prompts);
  const [activePrompt, setActivePrompt] = useState<string>(Object.keys(prompts)[0] ?? 'tailor.md');
  const [gtFilter, setGtFilter] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [showDiff, setShowDiff] = useState(false);

  const isDirty = useMemo(
    () =>
      JSON.stringify(draftApply) !== JSON.stringify(applyProfile) ||
      JSON.stringify(draftPrefs) !== JSON.stringify(profilePrefs) ||
      draftGt !== groundTruth ||
      draftTex !== latexTemplate ||
      JSON.stringify(draftPrompts) !== JSON.stringify(prompts),
    [draftApply, draftPrefs, draftGt, draftTex, draftPrompts, applyProfile, profilePrefs, groundTruth, latexTemplate, prompts]
  );

  const gtValid = useMemo(() => {
    try {
      JSON.parse(draftGt);
      return true;
    } catch {
      return false;
    }
  }, [draftGt]);

  const handleDiscard = () => {
    setDraftApply(applyProfile);
    setDraftPrefs(profilePrefs);
    setDraftGt(groundTruth);
    setDraftTex(latexTemplate);
    setDraftPrompts(prompts);
    onToast('Discarded unsaved changes', undefined, 'info');
  };

  const handleSave = () => {
    if (!gtValid) {
      onToast('Cannot save invalid JSON', 'Fix syntax error in ground_truth.json first', 'error');
      return;
    }
    onSaveAll({
      applyProfile: draftApply,
      profilePrefs: draftPrefs,
      groundTruth: draftGt,
      latexTemplate: draftTex,
      prompts: draftPrompts,
    });
  };

  const gtOutline = [
    { label: 'Roles', count: 4 },
    { label: 'Projects', count: 9 },
    { label: 'Skills', count: 42 },
    { label: 'Education', count: 2 },
    { label: 'Metrics', count: 27 },
  ].filter((item) => item.label.toLowerCase().includes(gtFilter.toLowerCase()));

  const tabs: { key: ProfileTab; label: string; meta: string; icon: React.ReactNode }[] = [
    { key: 'apply', label: 'Apply', meta: 'apply_profile.yaml', icon: <UserCheck className="h-3.5 w-3.5" /> },
    { key: 'profile', label: 'Profile', meta: 'profile.json', icon: <UserCog className="h-3.5 w-3.5" /> },
    { key: 'gt', label: 'GT', meta: 'ground_truth.json · 193 KB', icon: <Braces className="h-3.5 w-3.5" /> },
    { key: 'tex', label: 'TeX', meta: 'template.tex.j2', icon: <FileCode2 className="h-3.5 w-3.5" /> },
    { key: 'prompts', label: 'Prompts', meta: `${Object.keys(draftPrompts).length} files`, icon: <MessageSquareText className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="m-0 text-[24px] font-bold leading-none tracking-[-0.02em] text-[#121212]">
            Profile
          </h1>
          <Tooltip label="Canonical career data, template & prompts" side="bottom">
            <span className="font-mono text-[11.5px] text-[#68665f]">5 files</span>
          </Tooltip>
        </div>
        <div className="flex items-center gap-1.5">
          {isDirty ? (
            <>
              <IconButton
                size="sm"
                label="Preview diff"
                tooltipSide="bottom"
                onClick={() => setShowDiff(true)}
                icon={<GitCompare className="h-3.5 w-3.5" />}
              />
              <IconButton
                variant="ghost"
                size="sm"
                label="Discard changes"
                tooltipSide="bottom"
                onClick={handleDiscard}
                icon={<Undo2 className="h-3.5 w-3.5" />}
              />
            </>
          ) : null}
          <IconButton
            variant="primary"
            size="sm"
            label="Save all (.bak created)"
            tooltipSide="bottom"
            disabled={readOnly || !isDirty}
            onClick={handleSave}
            icon={<Save className="h-3.5 w-3.5" />}
          />
        </div>
      </header>

      {/* Live Dirty-State Bar */}
      {isDirty ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#ead4a5] bg-[#fef8eb] px-4 py-2 text-[12.5px] text-[#704c0f]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#b7791f]" />
            <strong>Unsaved</strong>
            <span className="font-mono text-[11.5px]">.bak on save</span>
          </div>
          <div className="flex items-center gap-1.5">
            <IconButton
              size="xs"
              label="Preview diff"
              tooltipSide="top"
              onClick={() => setShowDiff(true)}
              icon={<GitCompare className="h-3.5 w-3.5" />}
            />
            <IconButton
              variant="ghost"
              size="xs"
              label="Discard changes"
              tooltipSide="top"
              onClick={handleDiscard}
              icon={<Undo2 className="h-3.5 w-3.5" />}
            />
            <IconButton
              variant="primary"
              size="xs"
              label="Save changes"
              tooltipSide="top"
              disabled={readOnly}
              onClick={handleSave}
              icon={<Save className="h-3.5 w-3.5" />}
            />
          </div>
        </div>
      ) : null}

      {/* Real interactive sub-tabs */}
      <div className="flex items-center gap-5 overflow-x-auto border-b border-[#e4e3de] thin-scroll">
        {tabs.map((t) => {
          const active = tab === t.key;
          return (
            <Tooltip key={t.key} label={t.meta} side="top">
              <button
                type="button"
                onClick={() => setTab(t.key)}
                className={`-mb-px inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-b-2 px-0 py-2 text-[13px] transition-colors ${
                  active
                    ? 'border-[#2f5bff] font-semibold text-[#121212]'
                    : 'border-transparent font-medium text-[#52514c] hover:text-[#121212]'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            </Tooltip>
          );
        })}
      </div>

      {/* Tab 1: apply_profile.yaml */}
      {tab === 'apply' ? (
        <div className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="m-0 font-mono text-[14px] font-semibold text-[#121212]">apply_profile.yaml</h3>
            <span className="inline-flex h-[22px] items-center gap-1 rounded-[5px] border border-[#1f8a5b]/25 bg-[#1f8a5b]/10 px-2 font-mono text-[11px] font-medium text-[#14633f]">
              <Lock className="h-3 w-3" /> chmod 0600 preserved
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#68665f]">
                Identity
              </div>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                Full Name
                <input
                  disabled={readOnly}
                  value={draftApply.fullName}
                  onChange={(e) => setDraftApply({ ...draftApply, fullName: e.target.value })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[13px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                Email
                <input
                  disabled={readOnly}
                  value={draftApply.email}
                  onChange={(e) => setDraftApply({ ...draftApply, email: e.target.value })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[13px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                Phone
                <input
                  disabled={readOnly}
                  value={draftApply.phone}
                  onChange={(e) => setDraftApply({ ...draftApply, phone: e.target.value })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12.5px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
            </div>

            <div className="flex flex-col gap-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#68665f]">
                Work Authorization &amp; EEO
              </div>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                Canada / US Authorization
                <select
                  disabled={readOnly}
                  value={draftApply.workAuth}
                  onChange={(e) => setDraftApply({ ...draftApply, workAuth: e.target.value })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2 text-[12.5px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                >
                  <option>Canadian Citizen (TN eligible)</option>
                  <option>US Citizen / Permanent Resident</option>
                  <option>Requires sponsorship</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                Require Sponsorship?
                <select
                  disabled={readOnly}
                  value={draftApply.requireSponsorship}
                  onChange={(e) =>
                    setDraftApply({ ...draftApply, requireSponsorship: e.target.value })
                  }
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2 text-[12.5px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                >
                  <option>No</option>
                  <option>Yes</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                EEO Disclosures
                <select
                  disabled={readOnly}
                  value={draftApply.eeo}
                  onChange={(e) => setDraftApply({ ...draftApply, eeo: e.target.value })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2 text-[12.5px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                >
                  <option>Decline to self-identify</option>
                  <option>Ask every time</option>
                </select>
              </label>
            </div>

            <div className="flex flex-col gap-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#68665f]">
                Links &amp; Compensation
              </div>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                GitHub / LinkedIn
                <input
                  disabled={readOnly}
                  value={draftApply.links}
                  onChange={(e) => setDraftApply({ ...draftApply, links: e.target.value })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                Target Total Comp (USD)
                <input
                  disabled={readOnly}
                  value={draftApply.targetComp}
                  onChange={(e) => setDraftApply({ ...draftApply, targetComp: e.target.value })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                Notice / Start
                <input
                  disabled={readOnly}
                  value={draftApply.noticeStart}
                  onChange={(e) => setDraftApply({ ...draftApply, noticeStart: e.target.value })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[12.5px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
            </div>
          </div>
        </div>
      ) : null}

      {/* Tab 2: profile.json */}
      {tab === 'profile' ? (
        <div className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex items-center justify-between">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">
              Profile <span className="font-mono font-normal text-[#68665f]">profile.json</span>
            </h3>
            <span className="text-[12px] text-[#68665f]">Target discovery &amp; matching preferences</span>
          </div>

          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#52514c]">
            Headline
            <input
              disabled={readOnly}
              value={draftPrefs.headline}
              onChange={(e) => setDraftPrefs({ ...draftPrefs, headline: e.target.value })}
              className="h-[33px] rounded-[6px] border border-[#cfcdc6] bg-white px-3 text-[13px] font-normal text-[#121212]"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <div className="text-[12px] font-medium text-[#52514c]">Target Roles</div>
              <div className="flex flex-wrap gap-1.5">
                {draftPrefs.targetRoles.map((r) => (
                  <span
                    key={r}
                    className="inline-flex h-[24px] items-center gap-1 rounded-[5px] border border-[#e4e3de] bg-[#f9f9f7] px-2 text-[12px] text-[#121212]"
                  >
                    {r}
                    {!readOnly ? (
                      <button
                        type="button"
                        aria-label={`Remove ${r}`}
                        onClick={() =>
                          setDraftPrefs({
                            ...draftPrefs,
                            targetRoles: draftPrefs.targetRoles.filter((x) => x !== r),
                          })
                        }
                        className="cursor-pointer text-[#68665f] hover:text-[#121212]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    ) : null}
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  disabled={readOnly}
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="Add target role…"
                  className="h-[30px] flex-1 rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[12.5px]"
                />
                <IconButton
                  size="sm"
                  label="Add target role"
                  tooltipSide="top"
                  disabled={readOnly || !newRole.trim()}
                  onClick={() => {
                    if (newRole.trim()) {
                      setDraftPrefs({
                        ...draftPrefs,
                        targetRoles: [...draftPrefs.targetRoles, newRole.trim()],
                      });
                      setNewRole('');
                    }
                  }}
                  icon={<Plus className="h-3.5 w-3.5" />}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="text-[12px] font-medium text-[#52514c]">Locations</div>
              <div className="flex flex-wrap gap-1.5">
                {draftPrefs.locations.map((loc) => (
                  <span
                    key={loc}
                    className="inline-flex h-[24px] items-center gap-1 rounded-[5px] border border-[#e4e3de] bg-[#f9f9f7] px-2 text-[12px] text-[#121212]"
                  >
                    {loc}
                    {!readOnly ? (
                      <button
                        type="button"
                        aria-label={`Remove ${loc}`}
                        onClick={() =>
                          setDraftPrefs({
                            ...draftPrefs,
                            locations: draftPrefs.locations.filter((x) => x !== loc),
                          })
                        }
                        className="cursor-pointer text-[#68665f] hover:text-[#121212]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    ) : null}
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  disabled={readOnly}
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="Add location…"
                  className="h-[30px] flex-1 rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[12.5px]"
                />
                <IconButton
                  size="sm"
                  label="Add location"
                  tooltipSide="top"
                  disabled={readOnly || !newLocation.trim()}
                  onClick={() => {
                    if (newLocation.trim()) {
                      setDraftPrefs({
                        ...draftPrefs,
                        locations: [...draftPrefs.locations, newLocation.trim()],
                      });
                      setNewLocation('');
                    }
                  }}
                  icon={<Plus className="h-3.5 w-3.5" />}
                />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Tab 3: ground_truth.json */}
      {tab === 'gt' ? (
        <div className="overflow-hidden rounded-[10px] border border-[#e4e3de] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4e3de] px-5 py-3">
            <div className="flex items-center gap-2">
              <h3 className="m-0 text-[14px] font-semibold text-[#121212]">
                Ground Truth{' '}
                <span className="font-mono font-normal text-[#68665f]">ground_truth.json</span>
              </h3>
              <StatusPill
                status={gtValid ? 'submitted' : 'needs'}
                labelOverride={gtValid ? 'Valid JSON' : 'Syntax error'}
              />
            </div>
            <span className="rounded-[5px] border border-[#b7791f]/25 bg-[#b7791f]/10 px-2 py-0.5 text-[11.5px] font-medium text-[#835310]">
              Editing ground truth may mark derived memories as stale.
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-[220px_1fr]">
            <div className="flex flex-col gap-2 border-b border-[#e4e3de] bg-[#f9f9f7] p-3 md:border-b-0 md:border-r">
              <input
                value={gtFilter}
                onChange={(e) => setGtFilter(e.target.value)}
                placeholder="Filter outline…"
                className="h-[29px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[12px]"
              />
              <div className="flex flex-col gap-0.5">
                {gtOutline.map((item, idx) => (
                  <div
                    key={item.label}
                    className={`flex items-center justify-between rounded-[6px] px-2.5 py-1.5 font-mono text-[12px] ${
                      idx === 0
                        ? 'bg-[#2f5bff]/10 font-semibold text-[#2f5bff]'
                        : 'text-[#52514c]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-[11px] font-normal text-[#68665f]">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-3">
              <textarea
                rows={13}
                disabled={readOnly}
                value={draftGt}
                onChange={(e) => setDraftGt(e.target.value)}
                className="w-full rounded-[6px] border border-[#e4e3de] bg-[#f9f9f7] p-3 font-mono text-[12px] leading-relaxed text-[#121212] focus:border-[#2f5bff] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Tab 4: LaTeX Template */}
      {tab === 'tex' ? (
        <div className="flex flex-col gap-3 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="m-0 font-mono text-[14px] font-semibold text-[#121212]">template.tex.j2</h3>
              <span className="font-mono text-[11px] text-[#68665f]">Jinja2 / LaTeX · Tectonic</span>
            </div>
            <IconButton
              size="sm"
              label="Save template + .bak"
              tooltipSide="top"
              disabled={readOnly || !isDirty}
              onClick={handleSave}
              icon={<Save className="h-3.5 w-3.5" />}
            />
          </div>
          <div className="overflow-hidden rounded-[10px] border border-[#262624] bg-[#141413]">
            <div className="flex items-center justify-between border-b border-[#2c2c29] bg-[#1d1d1b] px-3 py-2 font-mono text-[11px] text-[#a7a6a0]">
              <span>template.tex.j2</span>
              <span>UTF-8 · LF</span>
            </div>
            <textarea
              rows={12}
              disabled={readOnly}
              value={draftTex}
              onChange={(e) => setDraftTex(e.target.value)}
              className="w-full border-0 bg-transparent p-4 font-mono text-[12px] leading-relaxed text-[#e9e8e3] focus:outline-none"
            />
          </div>
        </div>
      ) : null}

      {/* Tab 5: Agent Prompts (all 10 files) */}
      {tab === 'prompts' ? (
        <div className="flex flex-col gap-3 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex items-center justify-between">
            <h3 className="m-0 font-mono text-[14px] font-semibold text-[#121212]">prompts/</h3>
            <IconButton
              size="sm"
              label="Save prompt"
              tooltipSide="top"
              disabled={readOnly || !isDirty}
              onClick={handleSave}
              icon={<Save className="h-3.5 w-3.5" />}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[210px_1fr]">
            <div className="flex flex-col gap-0.5 border-b border-[#e4e3de] pb-3 md:border-b-0 md:border-r md:pb-0 md:pr-3">
              {Object.keys(draftPrompts).map((file) => (
                <button
                  key={file}
                  type="button"
                  onClick={() => setActivePrompt(file)}
                  className={`cursor-pointer rounded-[6px] px-2.5 py-1.5 text-left font-mono text-[12px] transition-colors ${
                    activePrompt === file
                      ? 'bg-[#2f5bff]/10 font-semibold text-[#2f5bff]'
                      : 'text-[#52514c] hover:bg-[#f9f9f7] hover:text-[#121212]'
                  }`}
                >
                  {file}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <div className="font-mono text-[11.5px] text-[#68665f]">{activePrompt}</div>
              <textarea
                rows={11}
                disabled={readOnly}
                value={draftPrompts[activePrompt] ?? ''}
                onChange={(e) =>
                  setDraftPrompts({ ...draftPrompts, [activePrompt]: e.target.value })
                }
                className="w-full rounded-[6px] border border-[#e4e3de] bg-[#f9f9f7] p-3 font-mono text-[12px] leading-relaxed text-[#121212] focus:border-[#2f5bff] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Preview Diff modal */}
      {showDiff ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="animate-fade-in fixed inset-0 bg-black/35" onClick={() => setShowDiff(false)} />
          <div className="animate-scale-in relative z-10 w-full max-w-[560px] overflow-hidden rounded-[14px] border border-[#cfcdc6] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e4e3de] px-5 py-3.5">
              <h3 className="m-0 text-[15px] font-semibold text-[#121212]">Pending File Diff</h3>
              <IconButton
                variant="ghost"
                size="sm"
                label="Close diff"
                tooltipSide="left"
                onClick={() => setShowDiff(false)}
                icon={<X className="h-4 w-4" />}
              />
            </div>
            <div className="px-5 py-4">
              <pre className="m-0 overflow-x-auto rounded-[8px] border border-[#262624] bg-[#141413] p-4 font-mono text-[11.5px] leading-relaxed text-[#e9e8e3]">
                {JSON.stringify(draftApply) !== JSON.stringify(applyProfile)
                  ? `~ apply_profile.yaml\n  - fullName: ${applyProfile.fullName}\n  + fullName: ${draftApply.fullName}\n  + targetComp: ${draftApply.targetComp}\n`
                  : ''}
                {JSON.stringify(draftPrefs) !== JSON.stringify(profilePrefs)
                  ? `~ profile.json\n  + headline: ${draftPrefs.headline}\n`
                  : ''}
                {draftGt !== groundTruth ? '~ ground_truth.json (modified)\n' : ''}
                {draftTex !== latexTemplate ? '~ template.tex.j2 (modified)\n' : ''}
                {JSON.stringify(draftPrompts) !== JSON.stringify(prompts)
                  ? '~ prompts/ (modified)\n'
                  : ''}
              </pre>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#e4e3de] bg-[#f9f9f7] px-5 py-3">
              <Button variant="secondary" size="sm" onClick={() => setShowDiff(false)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={readOnly}
                onClick={() => {
                  setShowDiff(false);
                  handleSave();
                }}
              >
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
