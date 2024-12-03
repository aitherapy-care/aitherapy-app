import {
  ImageBackground,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useChat } from 'ai/react/dist';
import type { Message as MessageType } from 'ai/react/dist';

import { API_ROUTES } from '@config';

import bgImage from '@images/chat-bg.png';
import chatSendIcon from '@images/chat-send-icon.png';
import chatSendIconDisabled from '@images/chat-send-icon-disabled.png';
import Message from '../Message/Message';
import { useUserStore } from '@/store/userStore';
import { ChangeEvent, useEffect, useState } from 'react';
import { getPlaygroundInitialMessages } from '@/lib/utils';

export default function Chat() {
  const [aitMessage, setAitMessage] = useState('');

  const [userInput, setUserInput] = useState('');

  const {
    aitPlaygroundMessages,
    userPlaygroundMessages,
    receiveAitPlaygroundMessage,
    receiveUserPlaygroundMessage,
  } = useUserStore();

  const { messages, input, handleSubmit, setInput } = useChat({
    api: API_ROUTES.CHAT,
    initialMessages: getPlaygroundInitialMessages(userPlaygroundMessages),
    body: { freeMessageLength: aitPlaygroundMessages.length },
  });

  console.log('messages :>> ', messages);

  // const onNewMessage = (message: MessageType) => {
  //   if (message.content.length === 0) return;

  //   switch (message.role) {
  //     case 'user':
  //       receiveUserPlaygroundMessage(message.content);
  //       break;
  //     case 'assistant':
  //       receiveAitPlaygroundMessage(message.content);
  //       break;
  //     default:
  //       break;
  //   }
  // };

  const handleSubmitMessagePress = async () => {
    handleSubmit();
    setInput("");
  }

  useEffect(() => { handleSubmit({}, { allowEmptySubmit: true }) }, []);

  const filteredMessages = messages.filter(
    message => message.role !== 'system' && message.content.length > 0,
  );

  const mapMessagesToUI = (messagesToMap: MessageType[]) =>
    messagesToMap.map(({ content, role, id }) => (
      <Message role={role} content={content} key={id} />
    ));

  return (
    <SafeAreaView className="h-full flex-col">
      <ImageBackground
        resizeMode="cover"
        className="flex h-screen w-screen flex-1 flex-col"
        source={bgImage}
      >
        <ScrollView
          className="flex flex-1 flex-col bg-transparent px-12 py-4"
          contentContainerClassName="flex-col grow-[1] gap-4 justify-end pb-3"
        >
          {/* <Message role="assistant" content={aitMessage} /> */}
          {mapMessagesToUI(filteredMessages)}
        </ScrollView>
        <View className="mx-12 mb-12 flex h-auto flex-row items-center justify-start gap-2 rounded-xl border-[1px] border-primary bg-white px-4 py-2">
          <TextInput
            className="h-auto max-h-32 flex-1 text-base"
            placeholder="Message aitherapy..."
            multiline
            autoFocus
            textAlignVertical="top"
            value={input}
            onChange={e => {
              setInput(e.nativeEvent.text);
            }}
          />
          <TouchableOpacity className="mt-1 self-start" onPress={async (e) => {
            console.log('input :>> ', input);
            handleSubmit();
          }}>
            <Image source={chatSendIcon} className="h-6 w-6" />
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}
