import { useEffect, useRef, useState } from 'react';
import {
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { fetch as expoFetch } from 'expo/fetch';
import Message from '@components/Message/Message';

import bgImage from '@images/chat-bg.png';
import chatSendIcon from '@images/chat-send-icon.png';
import chatSendIconDisabled from '@images/chat-send-icon-disabled.png';
import type { Message as MessageType } from 'ai/react/dist';
import { useChat } from 'ai/react/dist';

import { useUserStore } from '@/store/userStore';

export default function Chat() {
  const [isResponsePending, setIsResponsePending] = useState(true);

  const messagesRef = useRef<ScrollView>(null);

  const {
    aitPlaygroundMessages,
    userPlaygroundMessages,
    receiveAitPlaygroundMessage,
    receiveUserPlaygroundMessage,
  } = useUserStore();

  console.log(
    'aitPlaygroundMessages.length :>> ',
    aitPlaygroundMessages.length,
  );

  const { messages, input, handleSubmit, setInput } = useChat({
    fetch: expoFetch as unknown as typeof globalThis.fetch,
    api: process.env.EXPO_PUBLIC_CHAT_API_URL,
    body: {
      freeMessageLength: aitPlaygroundMessages.length,
      userPlaygroundMessages,
    },
    onFinish(message, options) {
      console.log('message :>> ', message);
      if (!message.content.length || options.finishReason !== 'stop') return;

      switch (message.role) {
        case 'user':
          receiveUserPlaygroundMessage(message.content);
          console.log('received user message');
          break;
        case 'assistant':
          messagesRef.current?.scrollToEnd();
          receiveAitPlaygroundMessage(message.content);
          console.log('received ait message');
          setIsResponsePending(false);
          break;
        default:
          break;
      }
    },
  });

  useEffect(() => {
    handleSubmit({ preventDefault() {} }, { allowEmptySubmit: true });
  }, []);

  console.log('messages :>> ', messages);

  const filteredMessages = messages.filter(
    message =>
      message.role !== 'system' && message.content.length > 0 && !message.data,
  );

  const mapMessagesToUI = (messagesToMap: MessageType[]) =>
    messagesToMap.map(({ content, role, id }) => (
      <Message role={role} content={content} key={id} />
    ));

  return (
      <ImageBackground
        resizeMode="cover"
        className="flex h-full w-screen flex-1 flex-col"
        source={bgImage}
      >
        <KeyboardAvoidingView
          className="flex flex-1 flex-col gap-2"
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={64}
        >
          <ScrollView
            className="flex flex-1 flex-col bg-transparent px-12 py-4"
            contentContainerClassName="flex-col grow-[1] gap-4 justify-end pb-3"
            ref={messagesRef}
          >
            {mapMessagesToUI(filteredMessages)}
          </ScrollView>
          <View className="mx-6 mb-6 flex h-auto flex-row items-center justify-start gap-4">
            <TextInput
              className="h-auto max-h-32 flex-1 rounded-xl border-[1px] border-slate-400 bg-white px-4 py-2 pb-2 text-base focus:border-primary"
              placeholder="Message aitherapy..."
              multiline
              autoFocus
              textAlignVertical="top"
              value={input}
              onChange={e => {
                setInput(e.nativeEvent.text);
              }}
            />
            <TouchableOpacity
              className="flex h-12 w-12 items-center justify-center self-end rounded-full bg-white pl-1 shadow-sm shadow-slate-200"
              onPress={async e => {
                handleSubmit();
                setIsResponsePending(true);
              }}
            >
              <Image
                source={isResponsePending ? chatSendIconDisabled : chatSendIcon}
                className="h-6 w-6"
              />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </ImageBackground>
  );
}
