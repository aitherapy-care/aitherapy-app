import { Text, View, type ViewProps } from 'react-native';

import { type UIMessage, useSmoothText } from '@convex-dev/agent/dist/react';

type MessageProps = {
  message: UIMessage;
} & ViewProps;

function getInTwoDigits(num?: string) {
  if (!num) return;

  return ('0' + num).slice(-2);
}

export default function Message({ message, ...props }: MessageProps) {
  const [visibleText] = useSmoothText(message.content, {
    startStreaming: message.status === 'streaming',
  });

  return (
    <View
      className={`${message.role === 'user' ? 'self-end bg-white' : 'self-start bg-primary-light'} w-fit rounded-lg px-4 py-3 md:max-w-[70%] ${props.className || ''}`}
    >
      <Text className="break-words font-poppins-medium text-sm sm:text-base">
        {visibleText}
      </Text>
      {message.createdAt ? (
        <Text className="self-end font-poppins text-xs text-gray-600 md:text-sm">
          {getInTwoDigits(message.createdAt.getHours().toString())}:
          {getInTwoDigits(message.createdAt.getMinutes().toString())}
        </Text>
      ) : null}
    </View>
  );
}
