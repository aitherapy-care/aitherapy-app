import { useEffect, useRef } from 'react';
import {
  type GestureResponderEvent,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { fetch as expoFetch } from 'expo/fetch';
import Message from '@components/Message/Message';
import TypingIndicator from '@components/TypingIndicator/TypingIndicator';

import bgImage from '@images/chat-bg.png';
import chatSendIcon from '@images/chat-send-icon.png';
import chatSendIconDisabled from '@images/chat-send-icon-disabled.png';
import type { Message as MessageType } from 'ai/react/dist';
import { useChat } from 'ai/react/dist';

import { useUserStore } from '@/store/userStore';

type ChatProps =
  | {
      userName: string;
      userHistory: string | null;
      isPlayground?: never;
      isSignupRequired?: never;
    }
  | { isPlayground: boolean; isSignupRequired: boolean; userName?: never; userHistory?: never };

export default function Chat({
  userName,
  userHistory,
  isPlayground,
  isSignupRequired,
}: ChatProps) {
  const messagesRef = useRef<ScrollView>(null);
  const isUserScrollingRef = useRef(false); // used to prevent automatical scrolling when the user is scrolling
  const isUserTouchingRef = useRef(false); // used to prevent automatical scrolling when the user is touching and holding
  const lastContentLength = useRef(0);

  const scrollToBottom = (animated: boolean = false) => {
    if (!messagesRef.current) return;

    messagesRef.current.scrollToEnd({ animated });
  };

  const {
    aitPlaygroundMessages,
    userPlaygroundMessages,
    receiveAitMessage,
    receiveAitPlaygroundMessage,
    receiveUserPlaygroundMessage,
  } = useUserStore();

  const body = isPlayground
    ? {
        freeMessageLength: aitPlaygroundMessages.length,
        userPlaygroundMessages,
      }
    : { userName, userHistory };

  const { messages, input, isLoading, handleSubmit, setInput, setMessages } =
    useChat({
      fetch: expoFetch as unknown as typeof globalThis.fetch,
      api: process.env.EXPO_PUBLIC_CHAT_API_URL,
      body,
      onFinish(message, options) {
        if (!message.content.length || options.finishReason !== 'stop') return;

        switch (message.role) {
          case 'user':
            if (isPlayground) {
              receiveUserPlaygroundMessage(message.content);
            }
            break;
          case 'assistant':
            if (isPlayground) {
              receiveAitPlaygroundMessage(message.content);
            } else {
              console.log('receive ait message');
              receiveAitMessage();
            }
            break;
          default:
            break;
        }
      },
    });

  console.log('messages :>> ', messages);

  useEffect(() => {
    console.log('username :>> ', userName);
    handleSubmit({ preventDefault() {} }, { allowEmptySubmit: true });
    console.log('submitted');
  }, [userName]);

  useEffect(() => {
    if (!isPlayground) return;

    setMessages([]);
    setInput('');
  }, [isPlayground]);

  useEffect(() => {
    if (
      !isLoading ||
      !messages.length ||
      !messagesRef.current ||
      isUserScrollingRef.current ||
      isUserTouchingRef.current
    )
      return;

    const lastMessage = messages[messages.length - 1];
    if (lastMessage.role !== 'assistant') return;

    const currentLength = lastMessage.content.length;

    // Only scroll if content is actually growing (streaming)
    if (currentLength > lastContentLength.current) {
      // Smooth scrolling with RAF to match token streaming rate
      requestAnimationFrame(() => {
        scrollToBottom(false);
      });

      lastContentLength.current = currentLength;
    }
  }, [messages]);

  const filteredMessages = messages.filter(
    message =>
      message.role !== 'system' && message.content.length > 0 && !message.data,
  );

  const mapMessagesToUI = (messagesToMap: MessageType[]) =>
    messagesToMap.map(({ content, role, id }) => (
      <Message role={role} content={content} key={id} />
    ));

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;

    // Calculate how far we are from the bottom
    const distanceFromBottom =
      contentSize.height - (contentOffset.y + layoutMeasurement.height);

    // If user scrolled up more than 50px, consider it manual scrolling
    if (distanceFromBottom > 50) {
      isUserScrollingRef.current = true;
    } else {
      // User scrolled back to bottom, resume auto-scrolling
      isUserScrollingRef.current = false;
    }
  };

  const handleContentSizeChange = () => {
    // If we're not in user-controlled scrolling mode, scroll to bottom
    if (!isUserScrollingRef.current && messages.length > 0) {
      scrollToBottom(false);
    }
  };

  const handleMessageSubmit = (event: GestureResponderEvent) => {
    event.preventDefault();

    if (isSendButtonDisabled) return;

    handleSubmit(event);

    setTimeout(() => scrollToBottom(true), 100);
  };

  const isSendButtonDisabled = isLoading || !input.trim().length || isSignupRequired;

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
          onScroll={handleScroll}
          onContentSizeChange={handleContentSizeChange}
          onTouchStart={() => {
            isUserTouchingRef.current = true;
          }}
          onTouchEnd={() => {
            isUserTouchingRef.current = false;

            // Small delay to prevent immediate scroll after touch
            setTimeout(() => {
              if (
                !isUserScrollingRef.current &&
                messages.length > 0 &&
                isLoading
              ) {
                scrollToBottom(false);
              }
            }, 100);
          }}
        >
          {mapMessagesToUI(filteredMessages)}
        </ScrollView>
        {isLoading ? <TypingIndicator /> : null}
        <View className="mx-6 mb-6 flex h-auto flex-row items-center justify-start gap-4">
          <TextInput
            className="h-auto max-h-32 flex-1 rounded-xl border-[1px] border-slate-400 bg-white px-4 py-2 pb-2 text-base focus:border-primary"
            placeholder="Message aitherapy..."
            multiline
            autoFocus
            textAlignVertical="top"
            editable={!isSendButtonDisabled}
            value={input}
            onChange={e => {
              setInput(e.nativeEvent.text);
            }}
          />
          <TouchableOpacity
            className="flex h-12 w-12 items-center justify-center self-end rounded-full bg-white pl-1 shadow-sm shadow-slate-200"
            disabled={isSendButtonDisabled}
            onPress={handleMessageSubmit}
          >
            <Image
              source={
                isSendButtonDisabled ? chatSendIconDisabled : chatSendIcon
              }
              className="h-6 w-6"
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}
