import { Text, View } from 'react-native';

type MessageProps = {
  content: string;
  role: 'user' | 'assistant' | 'system' | 'data';
};

export default function Message({ content, role }: MessageProps) {
  return (
    <View
      className={`${role === 'user' ? 'self-end bg-white' : 'self-start bg-primary-light'} w-fit rounded-lg px-4 py-3 md:max-w-[70%]`}
    >
      <Text className="break-words font-poppins-medium text-sm sm:text-base">
        {content}
      </Text>
    </View>
  );
}
