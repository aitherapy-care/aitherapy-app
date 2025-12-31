import { Text, View, type ViewProps } from 'react-native';
import Markdown from 'react-native-markdown-display';

import { UIMessage, useSmoothText } from '@convex-dev/agent/react';

import WaterRippleAnimation from '../WaterRippleAnimation/WaterRippleAnimation';

type MessageProps = {
  message: UIMessage;
} & ViewProps;

function getInTwoDigits(num?: string) {
  if (!num) return;

  return ('0' + num).slice(-2);
}

export default function Message({ message, ...props }: MessageProps) {
  const [visibleText] = useSmoothText(message.text, {
    startStreaming:
      message.role === 'assistant' && message.status === 'streaming',
    charsPerSec: 64,
  });

  let content = (
    <Markdown
      style={{
        body: { fontFamily: 'Poppins-Medium', fontSize: 14, lineHeight: 22 },
        strong: {
          fontWeight: '600',
          fontFamily: 'Poppins-Bold',
        },
      }}
      mergeStyle
    >
      {visibleText.toString()}
    </Markdown>
  );

  if (message.role === 'assistant' && message.status === 'pending') {
    content = <WaterRippleAnimation />;
  }

  return (
    <View
      className={`${message.role === 'user' ? 'self-end bg-white' : 'self-start bg-primary-light'} w-fit gap-1 rounded-xl px-4 py-3 sm:max-w-[70%] ${props.className || ''}`}
    >
      {content}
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
