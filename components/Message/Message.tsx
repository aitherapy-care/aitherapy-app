import { Text, View } from 'react-native';

type MessageProps = {
  content: string;
  role: 'user' | 'assistant' | 'system' | 'data';
};

export default function Message({ content, role }: MessageProps) {
  return (
    <View
      className={`${role === 'user' ? 'self-end bg-white' : 'self-start bg-primary-light'} w-fit max-w-[85%] rounded-lg px-4 py-3 md:max-w-[70%]`}
    >
      <Text className="break-words text-sm md:text-base">{content}</Text>
    </View>
  );
}
