import { Text, View, type ViewProps } from 'react-native';
import Markdown from 'react-native-markdown-display';

import { UIMessage, useSmoothText } from '@convex-dev/agent/react';

type MessageProps = {
  message: UIMessage;
} & ViewProps;

function getInTwoDigits(num?: string) {
  if (!num) return;

  return ('0' + num).slice(-2);
}

export default function Message({ message, ...props }: MessageProps) {
  const [visibleText] = useSmoothText(message.text, {
    startStreaming: message.status === 'streaming',
    charsPerSec: 64,
  });

  return (
    <View
      className={`${message.role === 'user' ? 'self-end bg-white' : 'self-start bg-primary-light'} ${message.role === 'assistant' && message.status === 'pending' ? 'animate-pulse' : ''} w-fit gap-1 rounded-lg px-4 py-3 sm:max-w-[70%] ${props.className || ''}`}
    >
      <Markdown
        style={{
          body: {
            fontFamily: 'Poppins-Medium',
            fontSize: 14,
            lineHeight: 22,
          },
          strong: {
            fontWeight: '600',
            fontFamily: 'Poppins-Bold',
          },
          em: {
            fontFamily: 'Poppins-Bold',
            fontWeight: '600',
          },
        }}
        mergeStyle={false}
      >
        {visibleText.toString()}
      </Markdown>
      {message._creationTime ? (
        <Text className="self-end font-poppins text-sm text-gray-600 sm:text-base">
          {getInTwoDigits(
            new Date(message._creationTime).getHours().toString(),
          )}
          :
          {getInTwoDigits(
            new Date(message._creationTime).getMinutes().toString(),
          )}
        </Text>
      ) : null}
    </View>
  );
}
