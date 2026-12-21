import { useCallback, useState } from '@lynx-js/react';
import { QUICK_PROMPTS } from '@mimiko/core';

export interface CommandBarProps {
  placeholder?: string;
  showQuickPrompts?: boolean;
  onSubmitPrompt: (text: string) => void;
}

interface InputEventLike {
  detail?: {
    value?: string;
  };
}

export function CommandBar({
  placeholder = '输入指令或语音对话...',
  showQuickPrompts = false,
  onSubmitPrompt,
}: CommandBarProps) {
  const [draft, setDraft] = useState('');

  const handleInput = useCallback((event: InputEventLike) => {
    setDraft(event?.detail?.value ?? '');
  }, []);

  const submitCurrent = useCallback(() => {
    const trimmed = draft.trim();
    if (!trimmed) {
      onSubmitPrompt(QUICK_PROMPTS[0] || '环顾桌面战况');
      return;
    }
    onSubmitPrompt(trimmed);
    setDraft('');
  }, [draft, onSubmitPrompt]);

  return (
    <view className="mmk-cmd-wrap">
      {showQuickPrompts ? (
        <view className="mmk-quick-row">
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
      ) : null}

      <view className="mmk-cmd-bar">
        <view className="mmk-cmd-icon" bindtap={submitCurrent}>
          <text className="mmk-cmd-icon-text">✦</text>
        </view>
        <input
          className="mmk-cmd-input"
          placeholder={placeholder}
          placeholder-color="rgba(232, 222, 200, 0.5)"
          confirm-type="send"
          maxlength={160}
          bindinput={handleInput}
          bindconfirm={submitCurrent}
        />
        <view className="mmk-cmd-send" bindtap={submitCurrent}>
          <text className="mmk-cmd-send-text">发送</text>
        </view>
      </view>
    </view>
  );
}
