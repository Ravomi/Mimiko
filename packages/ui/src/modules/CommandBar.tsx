import { useCallback, useRef, useState } from '@lynx-js/react';
import { QUICK_PROMPTS, clampFloat } from '@mimiko/core';

export interface CommandBarProps {
  placeholder?: string;
  quickPromptProgress?: number;
  onSubmitPrompt: (text: string) => void;
}

interface InputEventLike {
  detail?: {
    value?: string;
  };
}

function clearNativeCommandInput(inputId: string): void {
  'background only';
  try {
    if (
      typeof lynx !== 'undefined' &&
      typeof lynx.createSelectorQuery === 'function'
    ) {
      lynx
        .createSelectorQuery()
        .select(`#${inputId}`)
        .invoke({ method: 'setValue', params: { value: '' } })
        .exec();
    }
  } catch {
    // Graceful no-op in non-native test runtimes.
  }
}

export function CommandBar({
  placeholder = '输入指令或语音对话...',
  quickPromptProgress = 0,
  onSubmitPrompt,
}: CommandBarProps) {
  const [draft, setDraft] = useState('');
  const [inputVersion, setInputVersion] = useState(0);
  const promptIdxRef = useRef(0);
  const p = clampFloat(quickPromptProgress, 0, 1);

  const handleInput = useCallback((event: InputEventLike) => {
    setDraft(event?.detail?.value ?? '');
  }, []);

  const submitText = useCallback(
    (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) {
        const fallback =
          QUICK_PROMPTS[promptIdxRef.current % QUICK_PROMPTS.length] ||
          '环顾桌面战况';
        promptIdxRef.current += 1;
        onSubmitPrompt(fallback);
        return;
      }
      onSubmitPrompt(trimmed);
      setDraft('');
      setInputVersion((v) => v + 1);
      clearNativeCommandInput('mmk-cmd-input');
    },
    [onSubmitPrompt]
  );

  const handleConfirm = useCallback(
    (event: InputEventLike) => {
      submitText(event?.detail?.value ?? draft);
    },
    [draft, submitText]
  );

  const handleSubmitTap = useCallback(() => {
    submitText(draft);
  }, [draft, submitText]);

  return (
    <view className="mmk-cmd-wrap">
      <view
        className="mmk-quick-row"
        style={{
          height: `${(28 * p).toFixed(1)}px`,
          marginBottom: `${(6 * p).toFixed(1)}px`,
          opacity: Number(p.toFixed(2)),
          overflow: 'hidden',
          pointerEvents: p < 0.25 ? 'none' : 'auto',
        }}
      >
        {QUICK_PROMPTS.slice(0, 2).map((prompt) => (
          <view
            key={prompt}
            className="mmk-quick-pill"
            bindtap={() => onSubmitPrompt(prompt)}
          >
            <text className="mmk-quick-pill-text">{prompt}</text>
          </view>
        ))}
      </view>

      <view className="mmk-cmd-bar">
        <view className="mmk-cmd-icon" bindtap={handleSubmitTap}>
          <text className="mmk-cmd-icon-text">✦</text>
        </view>
        <input
          key={`cmd-${inputVersion}`}
          id="mmk-cmd-input"
          className="mmk-cmd-input"
          placeholder={placeholder}
          placeholder-color="rgba(232, 222, 200, 0.5)"
          confirm-type="send"
          maxlength={160}
          bindinput={handleInput}
          bindconfirm={handleConfirm}
        />
        <view className="mmk-cmd-send" bindtap={handleSubmitTap}>
          <text className="mmk-cmd-send-text">发送</text>
        </view>
      </view>
    </view>
  );
}
