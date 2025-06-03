// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { Platform } from 'react-native';
import TextEncoder from 'react-native-fast-encoder';

import 'expo-router/entry';

if (Platform.OS !== 'web') {
  const setupPolyfills = async () => {
    const { polyfillGlobal } = await import(
      'react-native/Libraries/Utilities/PolyfillFunctions'
    );
    const { ReadableStream, TransformStream } = await import(
      'web-streams-polyfill/dist/ponyfill'
    );
    const { TextEncoderStream, TextDecoderStream } = await import(
      '@stardazed/streams-text-encoding'
    );
    const { fetch, Headers, Request, Response } = await import(
      'react-native-fetch-api'
    );

    const { Buffer } = await import('buffer');

    polyfillGlobal('TextDecoder', () => TextEncoder);
    polyfillGlobal('ReadableStream', () => ReadableStream);
    polyfillGlobal('TransformStream', () => TransformStream);
    polyfillGlobal('TextEncoderStream', () => TextEncoderStream);
    polyfillGlobal('TextDecoderStream', () => TextDecoderStream);
    polyfillGlobal(
      'fetch',
      () =>
        (...args) =>
          fetch(args[0], { ...args[1], reactNative: { textStreaming: true } }),
    );
    polyfillGlobal('Headers', () => Headers);
    polyfillGlobal('Request', () => Request);
    polyfillGlobal('Response', () => Response);
    polyfillGlobal('Buffer', () => Buffer);
  };
  setupPolyfills();
}
declare global {
  interface RequestInit {
    /**
     * @description Polyfilled to enable text ReadableStream for React Native:
     * @link https://github.com/facebook/react-native/issues/27741#issuecomment-2362901032
     */
    reactNative?: {
      textStreaming: boolean;
    };
  }
}
