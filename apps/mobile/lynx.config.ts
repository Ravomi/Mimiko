import { defineConfig } from '@lynx-js/rspeedy';
import { pluginLynxConfig } from '@lynx-js/config-rsbuild-plugin';
import { pluginReactLynx } from '@lynx-js/react-rsbuild-plugin';
import { pluginTypeCheck } from '@rsbuild/plugin-type-check';

export default defineConfig({
  source: {
    entry: {
      main: './src/index.tsx',
    },
    include: [
      /[\\/]packages[\\/](core|ui)[\\/]/,
      /[\\/]@lynx-js[\\/]lynx-runtime[\\/]/,
    ],
  },
  output: {
    filename: '[name].[platform].bundle',
    dataUriLimit: {
      image: 25600,
    },
  },
  plugins: [
    pluginLynxConfig({
      enableCSSInheritance: true,
      enableCSSInlineVariables: true,
    }),
    pluginReactLynx({
      enableCSSInheritance: true,
    }),
    pluginTypeCheck(),
  ],
});
