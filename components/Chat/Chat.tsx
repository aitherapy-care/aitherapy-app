import { useContext, useEffect, useRef, useState } from 'react';
import {
  type GestureResponderEvent,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetch as expoFetch } from 'expo/fetch';
import * as Crypto from 'expo-crypto';

import bgImage from '@images/chat-bg.png';
import chatSendIcon from '@images/chat-send-icon.png';
import chatSendIconDisabled from '@images/chat-send-icon-disabled.png';
import { fetchWithCookies } from '@utils';
import { type Message as MessageType, useChat } from 'ai/react/dist';
import { AuthContext } from 'context/authContext';

import { useNotificationStore } from '@store/notificationStore';
import { useUserStore } from '@store/userStore';

import useNotifications from '@hooks/useNotifications';

import Message from '@components/Message/Message';
import TypingIndicator from '@components/TypingIndicator/TypingIndicator';

type ChatProps =
  | {
      userName: string;
      userHistory: string | null;
      isPlayground?: never;
      isSignupRequired?: never;
      isSubscriptionRequired?: boolean;
    }
  | {
      isPlayground: boolean;
      isSignupRequired: boolean;
      userName?: never;
      userHistory?: never;
      isSubscriptionRequired?: never;
    };

type CreateMessageProps = Pick<MessageType, 'role' | 'data' | 'content'>;

export const createMessage = ({
  role,
  content,
  data,
}: CreateMessageProps): MessageType => ({
  role,
  content,
  data,
  id: Crypto.randomUUID(),
});

export default function Chat({
  userName,
  userHistory,
  isPlayground,
  isSignupRequired,
  isSubscriptionRequired,
}: ChatProps) {
  const [isAitMessageLoading, setIsAitMessageLoading] = useState(true);

  const messagesRef = useRef<ScrollView>(null);
  const isUserScrollingRef = useRef(false); // used to prevent automatical scrolling when the user is scrolling
  const isUserTouchingRef = useRef(false); // used to prevent automatical scrolling when the user is touching and holding
  const lastContentLength = useRef(0);

  const {
    aitPlaygroundMessages,
    userPlaygroundMessages,
    receiveAitMessage,
    receiveAitPlaygroundMessage,
    receiveUserPlaygroundMessage,
  } = useUserStore();

  const { setNotificationsDismissedCount, notificationsDismissedCount } =
    useNotificationStore();

  const { isInitializing, setShowSubscribe, user, userIdToken } =
    useContext(AuthContext);

  const { scheduleInactivityNotification, cancelAllScheduledNotifications } =
    useNotifications();

  const scrollToBottom = (animated: boolean = false) => {
    if (!messagesRef.current) return;

    messagesRef.current.scrollToEnd({ animated });
  };

  const handleSetNewHistory = async (message: MessageType) => {
    if (!user) return;

    const setHistoryEndpoint = `${process.env.EXPO_PUBLIC_API_URL}/user/${user.uid}/set-history`;
    await fetchWithCookies(setHistoryEndpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userIdToken}` },
      body: JSON.stringify({
        message,
      }),
    });
  };

  const handleSetHistoryFromPlayground = async (messages: MessageType[]) => {
    if (!user) return;

    const setHistoryEndpoint = `${process.env.EXPO_PUBLIC_API_URL}/user/${user.uid}/set-history`;
    await fetchWithCookies(setHistoryEndpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userIdToken}` },
      body: JSON.stringify({
        messages,
      }),
    });
  };

  const updateUserStats = async () => {
    if (!user) return;

    const updateStatsEndpoint = `${process.env.EXPO_PUBLIC_API_URL}/user/${user.uid}/update-stats`;
    await fetchWithCookies(updateStatsEndpoint, {
      headers: { Authorization: `Bearer ${userIdToken}` },
      method: 'POST',
    });
  };

  const onFinish = (
    message: MessageType,
    options: { finishReason: string },
  ) => {
    if (!message.content.length || options.finishReason !== 'stop') return;

    if (!isPlayground && message.role === 'assistant') {
      receiveAitMessage();
      updateUserStats();

      return;
    }

    switch (message.role) {
      case 'user':
        receiveUserPlaygroundMessage(message.content);
        break;
      case 'assistant':
        receiveAitPlaygroundMessage(message.content);
        break;
      default:
        break;
    }
  };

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
      onFinish,
      onError: error => console.error(error, 'ERROR'),
    });

  useEffect(() => {
    if (userPlaygroundMessages.length || aitPlaygroundMessages.length) {
      scrollToBottom(false);
      handleSetHistoryFromPlayground(
        userPlaygroundMessages.map(message =>
          createMessage({ role: 'user', content: message }),
        ),
      );
    }
  }, []);

  useEffect(() => {
    setIsAitMessageLoading(isLoading);

    if (isLoading && messages.length === 0) {
      scrollToBottom(false);
    }
  }, [isLoading]);

  useEffect(() => {
    if (isInitializing || isSignupRequired || isSubscriptionRequired) return;

    handleSubmit({ preventDefault() {} }, { allowEmptySubmit: true });
    scrollToBottom();
  }, [isInitializing, isSignupRequired, isSubscriptionRequired]);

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

    cancelAllScheduledNotifications();
    setNotificationsDismissedCount(0);

    handleSubmit(event);
    handleSetNewHistory(createMessage({ content: input, role: 'user' }));

    if (notificationsDismissedCount < 3) {
      scheduleInactivityNotification(
        3,
        "Remember, I'm always here when you need to talk.",
      );
      scheduleInactivityNotification(
        5,
        "Haven't checked in for a while. Let's chat whenever you're ready.",
      );
      scheduleInactivityNotification(
        15,
        "It's been a while. If you ever need to talk, I'm just one tap away.",
      );
    }

    setTimeout(() => scrollToBottom(true), 100);
  };

  const isSendButtonDisabled =
    isLoading || !input.trim().length || isSignupRequired;

  return (
    <SafeAreaView className="flex w-full flex-1 items-center py-2">
      <KeyboardAvoidingView
        className="h-full w-full flex-1 items-center"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 64}
      >
        <ImageBackground
          resizeMode="cover"
          className="flex w-full flex-1 flex-col"
          source={bgImage}
        >
          <ScrollView
            className="bg-transparent px-6 py-8"
            contentContainerClassName="flex-col gap-4 min-h-full py-8 justify-end"
            ref={messagesRef}
            onScroll={handleScroll}
            keyboardShouldPersistTaps="handled"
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
            {isAitMessageLoading ? <TypingIndicator /> : null}
          </ScrollView>
          <View
            className={`mx-6 my-1 flex h-auto flex-row items-center ${isSubscriptionRequired ? 'justify-center' : 'justify-start'} gap-4`}
          >
            {!isSubscriptionRequired ? (
              <>
                <TextInput
                  className="h-auto max-h-32 flex-1 rounded-xl border-[1px] border-slate-400 bg-white px-4 py-2 pb-2 text-base focus:border-primary sm:text-lg"
                  placeholder="Message aitherapy..."
                  placeholderTextColor="#706E81"
                  multiline
                  disableFullscreenUI
                  textAlignVertical="top"
                  editable={
                    !isLoading && !isSignupRequired && !isSubscriptionRequired
                  }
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
              </>
            ) : (
              <TouchableOpacity
                onPress={() => setShowSubscribe(true)}
                className="rounded-lg bg-primary px-4 py-2"
              >
                <Text className="font-poppins-semibold text-base text-white sm:text-lg">
                  Get Unlimited Messaging!
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </ImageBackground>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
