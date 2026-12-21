import '@testing-library/jest-dom';
import { describe, expect, it } from '@rstest/core';
import { render } from '@lynx-js/react/testing-library';
import { App } from '../App';

describe('Mimiko Desktop App', () => {
  it('renders live telemetry badge and persona panel', () => {
    const { getByText } = render(<App />);
    expect(getByText(/Mini-01/)).toBeInTheDocument();
    expect(getByText('吟游诗人·贤者')).toBeInTheDocument();
    expect(getByText('费伦大陆')).toBeInTheDocument();
  });
});
