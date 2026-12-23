import { useCallback, useRef, useState } from '@lynx-js/react';
import { QUICK_PROMPTS } from '@mimiko/core';
import { sfIcons } from '../icons/sfIcons';
import './SidePanels.css';

export interface CommandBarProps {
  placeholder?: string;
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
  placeholder = '输入指令或语音对话... [按回车发送]',
  onSubmitPrompt,
}: CommandBarProps) {
  const [draft, setDraft] = useState('');
  const [inputVersion, setInputVersion] = useState(0);
  const promptIdxRef = useRef(0);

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
      <view className="mmk-cmd-bar">
        <view className="mmk-cmd-icon" bindtap={handleSubmitTap}>
          <image
            className="mmk-sf-icon-sm"
            src={sfIcons.sparkleBrass}
            mode="aspectFit"
          />
        </view>
        <input
          key={`cmd-${inputVersion}`}
          id="mmk-cmd-input"
          className="mmk-cmd-input"
          placeholder={placeholder}
          placeholder-color="rgba(238, 228, 211, 0.78)"
          confirm-type="send"
          maxlength={160}
          bindinput={handleInput}
          bindconfirm={handleConfirm}
        />
        <view
          className="mmk-cmd-enter-hit"
          data-testid="cmd-send"
          bindtap={handleSubmitTap}
        >
          <image
            className="mmk-sf-icon-send"
            src={sfIcons.send}
            mode="aspectFit"
          />
        </view>
      </view>
    </view>
  );
}
