import { useState, useEffect, useCallback } from 'react';
import { Shield, Activity, Sliders, Users, Loader2, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import RolesAdmin from './RolesAdmin';
import AuditAdmin from './AuditAdmin';
import UsersAdmin from './UsersAdmin';
import { getCachedSeason, settingsAPI, syncSeasonCache } from '../../api/settings';

const SEASON_OPTIONS = [
  { key: 'bahor', label: 'Bahor', description: 'Gullar va barglar tushishi effekti' },
  { key: 'yoz', label: 'Yoz', description: 'Tinch yozgi rejim (zarrachalarsiz)' },
  { key: 'kuz', label: 'Kuz', description: 'Xazonrezgi barglar va yomg\'ir effekti' },
  { key: 'qish', label: 'Qish', description: 'Kristall qor parchalari yog\'ishi effekti' },
];

const formatUpdatedAt = (isoString) => {
  if (!isoString) return null;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return String(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function Settings({ activeSubTab }) {
  const [currentTab, setCurrentTab] = useState(activeSubTab || 'users');
  const [prevActiveSubTab, setPrevActiveSubTab] = useState(activeSubTab);

  if (activeSubTab && activeSubTab !== prevActiveSubTab) {
    setPrevActiveSubTab(activeSubTab);
    setCurrentTab(activeSubTab);
  }

  const [activeSeason, setActiveSeason] = useState(() => getCachedSeason());
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loadingSeason, setLoadingSeason] = useState(false);
  const [savingSeason, setSavingSeason] = useState(false);
  const [notice, setNotice] = useState(null); // { type: 'success' | 'error', text: string }

  const showNotice = useCallback((type, text) => {
    setNotice({ type, text });
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const fetchSeasonSetting = useCallback(async () => {
    setLoadingSeason(true);
    try {
      const result = await settingsAPI.getSeason();
      setActiveSeason(result.season);
      setUpdatedAt(result.updatedAt);
      syncSeasonCache(result.season);
    } catch (err) {
      showNotice('error', err?.message || 'Fasl sozlamasini serverdan yuklashda xatolik yuz berdi');
    } finally {
      setLoadingSeason(false);
    }
  }, [showNotice]);

  useEffect(() => {
    if (currentTab !== 'fasllar') return;
    let cancelled = false;

    settingsAPI
      .getSeason()
      .then((result) => {
        if (cancelled) return;
        setActiveSeason(result.season);
        setUpdatedAt(result.updatedAt);
        syncSeasonCache(result.season);
      })
      .catch((err) => {
        if (cancelled) return;
        showNotice('error', err?.message || 'Fasl sozlamasini serverdan yuklashda xatolik yuz berdi');
      });

    return () => {
      cancelled = true;
    };
  }, [currentTab, showNotice]);

  const handleToggle = async (seasonKey) => {
    if (savingSeason) return;

    const previousSeason = activeSeason;
    const nextSeason = previousSeason === seasonKey ? null : seasonKey;

    setActiveSeason(nextSeason);
    setSavingSeason(true);
    setNotice(null);

    try {
      const result = await settingsAPI.updateSeason(nextSeason);
      setActiveSeason(result.season);
      setUpdatedAt(result.updatedAt);
      syncSeasonCache(result.season);
      showNotice(
        'success',
        result.message ||
          (result.season ? 'Fasl sozlamasi barcha foydalanuvchilar uchun yangilandi' : 'Fasl effekti o\'chirildi')
      );
    } catch (err) {
      setActiveSeason(previousSeason);
      showNotice('error', err?.message || 'Fasl sozlamasini saqlashda xatolik yuz berdi');
    } finally {
      setSavingSeason(false);
    }
  };

  const activeSeasonOption = SEASON_OPTIONS.find((item) => item.key === activeSeason);
  const formattedUpdatedAt = formatUpdatedAt(updatedAt);

  const ToggleButton = ({ label, description, checked, disabled, onChange }) => (
    <div className="flex items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <div>
        <span className="block text-base font-medium text-slate-700 dark:text-slate-200">{label}</span>
        {description && (
          <span className="block text-xs text-slate-400 dark:text-slate-500 mt-0.5">{description}</span>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-[#0eb99c]' : 'bg-slate-200 dark:bg-slate-700'
        } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
        onClick={onChange}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 m-0">Sozlamalar va Tizim Boshqaruvi</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 m-0">
          Foydalanuvchilar va login/parollar, tizim fasllari, rollar, ruxsatnomalar hamda audit loglarini boshqarish
        </p>
      </div>

      {/* Tabs Menu */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setCurrentTab('users')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-colors ${
            currentTab === 'users'
              ? 'bg-[#0eb99c] text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          Foydalanuvchilar
        </button>

        <button
          onClick={() => setCurrentTab('fasllar')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-colors ${
            currentTab === 'fasllar'
              ? 'bg-[#0eb99c] text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Sliders className="w-4 h-4" />
          Tizim Fasllari
        </button>

        <button
          onClick={() => setCurrentTab('roles')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-colors ${
            currentTab === 'roles'
              ? 'bg-[#0eb99c] text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Shield className="w-4 h-4" />
          Rollar va Ruxsatlar
        </button>

        <button
          onClick={() => setCurrentTab('audit')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-colors ${
            currentTab === 'audit'
              ? 'bg-[#0eb99c] text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          Audit Loglar
        </button>
      </div>

      {/* Tab Content */}
      <div className="pt-2">
        {currentTab === 'users' && (
          <UsersAdmin />
        )}

        {currentTab === 'fasllar' && (
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Sayt Fasllari Effekti</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 m-0">
                  Tanlangan fasl effekti serverda saqlanadi va saytga kirgan barcha foydalanuvchilarga ko'rinadi
                </p>
              </div>
              <button
                type="button"
                onClick={fetchSeasonSetting}
                disabled={loadingSeason || savingSeason}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingSeason ? 'animate-spin' : ''}`} />
                Yangilash
              </button>
            </div>

            {/* Active global status summary */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-sm">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                {(loadingSeason || savingSeason) && (
                  <Loader2 className="w-4 h-4 animate-spin text-[#0eb99c]" />
                )}
                <span>
                  Joriy global holat:{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {activeSeasonOption ? activeSeasonOption.label : 'O\'chirilgan'}
                  </strong>
                </span>
              </div>
              {formattedUpdatedAt && (
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  Oxirgi yangilanish: {formattedUpdatedAt}
                </span>
              )}
            </div>

            {/* Feedback banner */}
            {notice && (
              <div
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm border ${
                  notice.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60'
                }`}
              >
                {notice.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{notice.text}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              {SEASON_OPTIONS.map((item) => (
                <ToggleButton
                  key={item.key}
                  label={item.label}
                  description={item.description}
                  checked={activeSeason === item.key}
                  disabled={loadingSeason || savingSeason}
                  onChange={() => handleToggle(item.key)}
                />
              ))}
            </div>
          </div>
        )}

        {currentTab === 'roles' && (
          <RolesAdmin />
        )}

        {currentTab === 'audit' && (
          <AuditAdmin />
        )}
      </div>
    </div>
  );
}
