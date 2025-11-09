import { Text, View, type ViewProps } from 'react-native';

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
  });

  return (
    <View
      className={`${message.role === 'user' ? 'self-end bg-white' : 'self-start bg-primary-light'} w-fit gap-1 rounded-lg px-4 py-3 sm:max-w-[70%] ${props.className || ''}`}
    >
      <Text className="break-words font-poppins-medium text-base sm:text-lg">
        {visibleText.trim()}
      </Text>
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
