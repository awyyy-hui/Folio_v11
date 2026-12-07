import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  ExternalLink,
  KeyRound,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { AiSettings } from '../types/ai';
import {
  DEEPSEEK_MODEL_LABEL,
  DEFAULT_DEEPSEEK_BASE_URL,
  DEFAULT_DEEPSEEK_MODEL,
  formatActiveAiLabel,
  sanitizeAiSettings,
} from '../utils/aiStorage';

interface AiEngineSettingsSectionProps {
  aiSettings: AiSettings;
  onUpdateAiSettings: (next: AiSettings) => void;
  highlighted?: boolean;
}

export const AiEngineSettingsSection: React.FC<AiEngineSettingsSectionProps> = ({
  aiSettings,
  onUpdateAiSettings,
  highlighted = false,
}) => {
  const [draft, setDraft] = useState<AiSettings>(aiSettings);
  const [showKey, setShowKey] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    setDraft(aiSettings);
  }, [aiSettings]);

  useEffect(() => {
    if (!savedFlash) return;
    const timer = window.setTimeout(() => setSavedFlash(false), 1800);
    return () => window.clearTimeout(timer);
  }, [savedFlash]);

  const dirty = useMemo(
    () => JSON.stringify(sanitizeAiSettings(draft)) !== JSON.stringify(sanitizeAiSettings(aiSettings)),
    [draft, aiSettings],
  );
  const hasDraftKey = draft.deepseek.apiKey.trim().length > 0;

  const updateDeepSeek = (patch: Partial<AiSettings['deepseek']>) => {
    setDraft((prev) => ({
      deepseek: {
        ...prev.deepseek,
        ...patch,
      },
    }));
  };

  const handleSave = () => {
    const next = sanitizeAiSettings(draft);
    onUpdateAiSettings(next);
    setDraft(next);
    setSavedFlash(true);
  };

  return (
    <section
      id="settings-ai-engine"
      aria-labelledby="settings-ai-heading"
      data-highlighted={highlighted ? 'true' : undefined}
      className={`folio-card rounded-2xl p-4 space-y-4 transition-shadow ${
        highlighted
          ? 'ring-2 ring-[#41546E]/25 dark:ring-[#8FA1B8]/30 shadow-[0_10px_30px_-18px_rgba(73, 25, 18, 0.35)]'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-[#41546E] dark:bg-[#41546E] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-[17px] h-[17px]" strokeWidth={2.1} />
          </span>
          <div className="min-w-0">
            <h2
              id="settings-ai-heading"
              className="text-[14px] font-semibold text-[#14171A] dark:text-[#ECEFEA]"
            >
              AI 引擎
            </h2>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#6E6564] dark:text-[#988F8E]">
              考研精讲与短文教练由 DeepSeek 提供，仅需配置一个 API Key。
            </p>
          </div>
        </div>
        <span
          className={`shrink-0 mt-1 text-[11px] font-semibold tracking-[0.02em] ${
            hasDraftKey
              ? 'text-[#41546E] dark:text-[#93A5BB]'
              : 'text-[#B87D2F] dark:text-[#E6B971]'
          }`}
        >
          {hasDraftKey ? '已配置' : '待配置'}
        </span>
      </div>

      <div className="rounded-xl bg-[#F4F1E9] dark:bg-[#111714] border border-black/[0.05] dark:border-white/[0.06] px-3 py-2.5 flex items-center justify-between gap-2">
        <span className="text-[11.5px] text-[#635B5A] dark:text-[#A29998]">当前引擎</span>
        <span className="text-[11.5px] font-semibold text-[#41546E] dark:text-[#8FA1B8] font-num truncate">
          {formatActiveAiLabel(draft)}
        </span>
      </div>

      {/* API Key */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="deepseek-api-key"
            className="text-xs font-medium text-[#5C646C] dark:text-[#A29998] flex items-center gap-1.5"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>DeepSeek API Key</span>
          </label>
          <a
            href="https://platform.deepseek.com/api_keys"
            target="_blank"
            rel="noreferrer"
            className="text-[11px] font-medium text-[#41546E] dark:text-[#8FA1B8] inline-flex items-center gap-0.5 hover:underline"
          >
            获取 Key
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
        <div className="relative">
          <input
            id="deepseek-api-key"
            type={showKey ? 'text' : 'password'}
            value={draft.deepseek.apiKey}
            onChange={(event) => updateDeepSeek({ apiKey: event.target.value })}
            placeholder="sk-..."
            autoComplete="off"
            spellCheck={false}
            className="w-full min-h-[44px] rounded-xl bg-black/[0.035] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.07] px-3 pr-11 text-[13px] font-num text-[#14171A] dark:text-[#ECEFEA] placeholder:text-[#A0A8A4] dark:placeholder:text-[#736A69] focus:outline-none focus:ring-2 focus:ring-[#41546E]/30 dark:focus:ring-[#8FA1B8]/30"
          />
          <button
            type="button"
            onClick={() => setShowKey((prev) => !prev)}
            aria-label={showKey ? '隐藏 API Key' : '显示 API Key'}
            className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-lg flex items-center justify-center text-[#726968] dark:text-[#988F8E] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
          >
            {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Model — fixed, not a choice: the whole app is tuned for V4.1 Flash. */}
      <div className="space-y-2 pt-3 border-t border-black/[0.05] dark:border-white/[0.06]">
        <span className="block text-xs font-medium text-[#5C646C] dark:text-[#A29998]">
          模型
        </span>
        <div className="rounded-xl folio-card px-3 py-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[12.5px] font-semibold text-[#14171A] dark:text-[#F2F5F3]">
              {DEEPSEEK_MODEL_LABEL}
            </div>
            <div className="mt-0.5 text-[10.5px] text-[#828A86] dark:text-[#988F8E] font-num">
              {DEFAULT_DEEPSEEK_MODEL}
            </div>
          </div>
          <span className="text-[11px] text-[#41546E] dark:text-[#93A5BB] font-medium shrink-0">
            内置默认
          </span>
        </div>
        <p className="text-[10.5px] leading-relaxed text-[#9AA29E] dark:text-[#766C6B]">
          短文生成、逐句批改与词汇精讲统一使用这一个模型，不再需要选择。
        </p>
      </div>

      {/* Advanced endpoint */}
      <div className="pt-3 border-t border-black/[0.05] dark:border-white/[0.06]">
        <button
          type="button"
          onClick={() => setShowAdvanced((prev) => !prev)}
          aria-expanded={showAdvanced}
          className="w-full min-h-[44px] flex items-center justify-between gap-2 text-left text-[11.5px] font-medium text-[#6E767E] dark:text-[#A29998] hover:text-[#14171A] dark:hover:text-[#ECEFEA] transition-colors"
        >
          <span>接口地址（兼容 OpenAI 格式，一般无需修改）</span>
          <ChevronDown
            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
              showAdvanced ? 'rotate-180' : ''
            }`}
          />
        </button>
        {showAdvanced && (
          <div className="pt-2 space-y-1.5">
            <input
              type="url"
              value={draft.deepseek.baseUrl}
              onChange={(event) => updateDeepSeek({ baseUrl: event.target.value })}
              placeholder={DEFAULT_DEEPSEEK_BASE_URL}
              autoComplete="off"
              spellCheck={false}
              className="w-full min-h-[44px] rounded-xl bg-black/[0.035] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.07] px-3 text-[12px] font-num text-[#14171A] dark:text-[#ECEFEA] placeholder:text-[#A0A8A4] dark:placeholder:text-[#736A69] focus:outline-none focus:ring-2 focus:ring-[#41546E]/30 dark:focus:ring-[#8FA1B8]/30"
            />
            <p className="text-[10.5px] leading-relaxed text-[#828A86] dark:text-[#877E7D]">
              默认 {DEFAULT_DEEPSEEK_BASE_URL} · 如需使用中转服务，填写其 /v1 地址即可。
            </p>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-black/[0.05] dark:border-white/[0.06] space-y-2.5">
        <div className="flex items-start gap-2 text-[10.5px] leading-relaxed text-[#6E6564] dark:text-[#9A908E]">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#41546E] dark:text-[#8FA1B8]" />
          <span>
            Key 仅保存在本机浏览器，不会写入学习备份；生成请求只发送给你配置的 DeepSeek 接口。
          </span>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={!dirty && !savedFlash}
          className={`w-full min-h-[44px] rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            savedFlash
              ? 'bg-[#E9EBEF] dark:bg-[#232A33] text-[#41546E] dark:text-[#93A5BB]'
              : dirty
                ? 'folio-cta-primary active:scale-[0.99]'
                : 'bg-black/[0.045] dark:bg-white/[0.06] text-[#9AA29E] dark:text-[#766C6B] cursor-not-allowed'
          }`}
        >
          {savedFlash ? (
            <>
              <Check className="w-4 h-4" strokeWidth={2.6} />
              <span>已保存并启用</span>
            </>
          ) : (
            <span>保存 AI 设置</span>
          )}
        </button>
        {!dirty && (
          <p className="text-center text-[10.5px] text-[#9AA29E] dark:text-[#766C6B]">
            生成请求经由本地服务转发到 DeepSeek，Key 不会写进构建产物。
          </p>
        )}
      </div>
    </section>
  );
};
